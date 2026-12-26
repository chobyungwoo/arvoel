// 이어하기 코드(낱말 1개 + 숫자 4개). 이메일·비밀번호 없이 다른 기기에서 기록을 이어 씁니다.
// 코드는 그대로 저장하지 않고 HMAC 값만 열쇠로 씁니다. 180일 동안 쓰지 않으면 저절로 지워집니다.
import { createHmac, randomInt } from 'node:crypto';
import { redis } from './stats.js';

const WORDS = 100, KEEP = 180 * 86400, MAX = 400000;
const mac = v => createHmac('sha256', process.env.SHARE_SECRET).update('code:' + v).digest('hex').slice(0, 40);
const keyOf = (w, n) => 'arvoel:code:' + mac(w + '-' + n);
const str = (v, n) => String(v ?? '').replace(/[<>"`\u0000-\u001f]/g, '').slice(0, n);
const TYPES = ['math', 'news', 'mission', 'rest', 'typing', 'music', 'art', 'hangul', 'read'];
const arr = v => Array.isArray(v) ? v : [];
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};

// 기기에서 온 기록은 모양을 확인해 필요한 것만 남깁니다.
export function tidy(d) {
  const p = obj(d?.p);
  if (!/^[a-z0-9]{1,20}$/.test(p.id) || !Number.isInteger(p.face) || p.face < 0 || p.face > 31 || !Number.isInteger(p.age) || p.age < 1 || p.age > 10) return null;
  return {
    p: { id: p.id, face: p.face, age: p.age, nick: str(p.nick, 20), country: str(p.country, 2), ok: p.ok ? 1 : 0, at: Number.isSafeInteger(p.at) && p.at > 0 ? Math.min(p.at, Date.now()) : 0 },
    uid: /^[0-9a-f]{16}$/.test(d.uid) ? d.uid : '',
    st: arr(d.st).filter(x => x && /^[\w-]{1,60}$/.test(x.id)).slice(0, 6000).map(x => ({ id: x.id, type: TYPES.includes(x.type) ? x.type : 'read', ...(x.title ? { title: str(x.title, 80) } : {}), date: str(x.date, 10) })),
    done: arr(d.done).filter(x => typeof x === 'string' && x.length <= 80 && !/[<>"`]/.test(x)).slice(0, 3000),
    rec: Object.fromEntries(Object.entries(obj(d.rec)).filter(([k, r]) => /^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(r) && r.length === 4 && r.every(n => Number.isFinite(n) && n >= 0)).sort().slice(-30)),
    wear: outfit(d.wear),
    deco: Array.isArray(d.deco) ? d.deco.filter(x => typeof x === 'string' && /^[\w-]{1,30}$/.test(x)).slice(0, 60) : null,
  };
}
// 공주 옷차림: 종류마다 0~5, 벗은 것은 -1. 나중에 고친 쪽을 씁니다.
function outfit(v) {
  if (!v || typeof v !== 'object') return null;
  const out = {};
  for (const k of ['hair', 'dress', 'shoes', 'crown', 'prop', 'friend']) if (Number.isInteger(v[k]) && v[k] >= -1 && v[k] <= 5) out[k] = v[k];
  out.seen = Number.isInteger(v.seen) && v.seen >= 0 && v.seen <= 6 ? v.seen : 0;
  out.at = Number.isSafeInteger(v.at) && v.at > 0 ? Math.min(v.at, Date.now()) : 0;
  return out;
}
// 두 기기에서 함께 써도 도장과 진행도는 줄지 않습니다. 프로필은 나중에 고친 쪽을 씁니다.
export function merge(a, b) {
  const st = new Map(a.st.map(x => [x.id, x]));
  b.st.forEach(x => { if (!st.has(x.id)) st.set(x.id, x); });
  const rec = { ...a.rec };
  for (const [k, r] of Object.entries(b.rec)) if (!rec[k] || r[0] >= rec[k][0]) rec[k] = r;
  return tidy({ p: b.p.at >= a.p.at ? b.p : a.p, uid: a.uid || b.uid, st: [...st.values()].sort((x, y) => x.date < y.date ? -1 : x.date > y.date ? 1 : 0), done: [...new Set([...a.done, ...b.done])], rec, wear: (b.wear?.at ?? -1) >= (a.wear?.at ?? -1) ? b.wear : a.wear, deco: b.deco ?? a.deco });
}

export async function code(b, req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (s, error) => res.status(s).json({ error });
  if (!process.env.SHARE_SECRET) return fail(503, 'store');
  // 코드를 마구 맞혀 보지 못하게 같은 접속에서 틀린 횟수를 셉니다. IP는 알아볼 수 없는 값으로 바꿔 하루만 둡니다.
  const day = new Date().toISOString().slice(0, 10), ip = mac('ip:' + day + '|' + String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim()).slice(0, 16);
  const short = 'arvoel:codefail:' + ip, long = 'arvoel:codefailday:' + ip, all = 'arvoel:codefailall:' + day;
  const bump = async (k, s) => { const n = await redis(['INCR', k]); if (n === 1) await redis(['EXPIRE', k, s]); return n; };
  try {
    if (b.op === 'new') {
      const data = tidy(b.data);
      if (!data || JSON.stringify(data).length > MAX) return fail(400, 'input');
      if (await bump('arvoel:codenew:' + ip, 86400) > 20 || await bump('arvoel:codenewall:' + day, 172800) > 300) return fail(429, 'limit');
      for (let i = 0; i < 5; i++) {
        const w = randomInt(WORDS), n = String(randomInt(10000)).padStart(4, '0');
        if (await redis(['SET', keyOf(w, n), JSON.stringify(data), 'EX', KEEP, 'NX'])) return res.status(200).json({ w, n });
      }
      return fail(503, 'store');
    }
    if (!['load', 'sync', 'del'].includes(b.op) || !Number.isInteger(b.w) || b.w < 0 || b.w >= WORDS || !/^\d{4}$/.test(b.n)) return fail(400, 'input');
    const key = keyOf(b.w, b.n), [f1, f2, f3, raw] = await redis(['MGET', short, long, all, key]);
    if (f1 >= 5 || f2 >= 30 || f3 >= 1000) return fail(429, 'limit');
    if (!raw) { await bump(short, 600); await bump(long, 86400); await bump(all, 172800); return fail(404, 'none'); }
    const old = tidy(JSON.parse(raw));
    if (b.op === 'load') return res.status(200).json({ data: old });
    // 저장과 삭제는 같은 프로필일 때만 합니다.
    if (b.op === 'del') { if (b.id !== old.p.id) return fail(400, 'input'); await redis(['DEL', key]); return res.status(200).json({ ok: 1 }); }
    const mine = tidy(b.data);
    if (!mine || mine.p.id !== old.p.id) return fail(400, 'input');
    const data = merge(old, mine), text = JSON.stringify(data);
    if (text.length > MAX) return fail(413, 'size');
    await redis(['SET', key, text, 'EX', KEEP]);
    return res.status(200).json({ data });
  } catch { return fail(503, 'store'); }
}

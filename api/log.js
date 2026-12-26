// 접속 기록 저장. IP 주소는 저장하지 않습니다.
import { randomBytes } from 'node:crypto';
import { redis } from './stats.js';

export const LOG_KEY = 'arvoel:logs';
export const KEEP = 30 * 86400000;

// 키즈 유저 기록: 프로필마다 만든 무작위 번호로 구분합니다. 아이가 입력한 별명을 함께 저장하고 IP 주소는 받지 않습니다. 180일 동안 오지 않으면 지웁니다.
export const USERS = 'arvoel:users';
export const USER_KEEP = 180 * 86400000;
const MENUS = ['home', 'hangul', 'news', 'stories', 'read', 'typing', 'math', 'music', 'art', 'rest', 'words', 'stamps'];
export async function readUsers() {
  const flat = await redis(['HGETALL', USERS]) ?? [], list = [], old = [];
  for (let i = 0; i < flat.length; i += 2) {
    let x; try { x = JSON.parse(flat[i + 1]); } catch { x = null; }
    if (x && Date.now() - x.t < USER_KEEP) list.push({ u: flat[i], ...x }); else old.push(flat[i]);
  }
  if (old.length) await redis(['HDEL', USERS, ...old]);
  return list;
}
// 오늘의 순위(한국 시간 0시부터). 저장소 사용을 줄이려고 아이 순위는 유저 기록에서 바로 만들고, 결과를 10분(게임 5분) 동안 다시 씁니다.
const kst = t => new Date(t + 9 * 3600000).toISOString().slice(0, 10);
// 게임 순위는 날짜와 상관없이 게임마다 10위까지만 남깁니다.
export const gameKey = () => 'arvoel:game:top';
const GAMES = ['poop', 'meteor', 'tower'];
const cleanNick = v => typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20) : '';
// 욕설이나 긴 숫자(전화번호)가 든 별명은 순위표에 보여주지 않습니다.
const shown = n => /시발|씨발|ㅅㅂ|병신|ㅂㅅ|개새|좆|존나|섹스|자지|보지|fuck|shit|bitch|sex|porn/i.test(n.replace(/[\s._-]/g, '')) || n.replace(/\D/g, '').length > 5 ? '' : n;
const memo = {};
async function board(type) {
  const day = type === 'kids' ? kst(Date.now()) : 'all', life = type === 'kids' ? 600000 : 300000;
  if (memo[type]?.day === day && Date.now() - memo[type].at < life) return memo[type].data;
  let data;
  if (type === 'kids') {
    const all = (await readUsers()).filter(x => x.rd === day && x.r > 0 && !x.q).sort((a, b) => b.r - a.r || a.rt - b.rt), count = {};
    all.forEach(x => { count[x.r] = (count[x.r] || 0) + 1; });
    data = { day, count, list: all.slice(0, 10).map(x => ({ k: x.u.slice(0, 6), n: shown(x.n || ''), f: x.f, s: x.r, c: x.nt || x.c || '' })) };
  } else {
    const flat = await redis(['HGETALL', gameKey()]) ?? [];
    data = { poop: [], meteor: [], tower: [] };
    for (let i = 0; i < flat.length; i += 2) {
      const [g, id] = flat[i].split(':');
      try { const x = JSON.parse(flat[i + 1]); data[g].push({ k: id.slice(0, 6), n: shown(x.n), s: x.s, t: x.t, c: x.c || '' }); } catch {}
    }
    for (const g of GAMES) data[g] = data[g].sort((a, b) => b.s - a.s || a.t - b.t).slice(0, 10).map(({ t, ...x }) => x);
  }
  memo[type] = { day, at: Date.now(), data };
  return data;
}
async function game(b, req, res) {
  if (!GAMES.includes(b.g) || !/^[0-9a-f]{16}$/.test(b.id) || !int(b.s, 30000) || !b.s) return res.status(400).json({ error: 'input' });
  try {
    const day = 'arvoel:gamecount:' + kst(Date.now()), n = await redis(['INCR', day]);
    if (n > 1000) return res.status(429).json({ error: 'limit' });
    if (n === 1) await redis(['EXPIRE', day, 172800]);
    const field = `${b.g}:${b.id}`, raw = await redis(['HGET', gameKey(), field]);
    if (!raw || JSON.parse(raw).s < b.s) {
      await redis(['HSET', gameKey(), field, JSON.stringify({ s: b.s, n: cleanNick(b.nick), c: nationOf(b, req), t: Date.now() })]);
      // 10위 밖으로 밀려난 기록은 지웁니다.
      const flat = await redis(['HGETALL', gameKey()]) ?? [], same = [];
      for (let i = 0; i < flat.length; i += 2) if (flat[i].startsWith(b.g + ':')) { try { same.push({ f: flat[i], ...JSON.parse(flat[i + 1]) }); } catch { same.push({ f: flat[i], s: 0, t: 0 }); } }
      const out = same.sort((a, z) => z.s - a.s || a.t - z.t).slice(10).map(x => x.f);
      if (out.length) await redis(['HDEL', gameKey(), ...out]);
      delete memo.game;
    }
    res.status(204).end();
  } catch { res.status(503).json({ error: 'store' }); }
}
// 순위에 보이는 국적: 프로필에서 고른 나라가 있으면 그것, 없으면 접속 국가 코드.
const nationOf = (b, req) => (['kr', 'us', 'ca', 'cn', 'jp'].includes(b.nation) ? b.nation.toUpperCase() : String(req.headers['x-vercel-ip-country'] ?? '').slice(0, 2));
const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
async function user(b, req, res) {
  if (!/^[0-9a-f]{16}$/.test(b.u)) return res.status(400).json({ error: 'input' });
  const now = Date.now(), day = 'arvoel:usecount:' + new Date(now).toISOString().slice(0, 10);
  if (b.x !== 1 && !(int(b.face, 31) && int(b.age, 10) && b.age >= 1 && int(b.d, 3600) && int(b.total, 100000) && int(b.have, b.total))) return res.status(400).json({ error: 'input' });
  try {
    // 무료 한도를 지키려고 하루 3,000건까지만 받습니다. 하루 첫 기록 때 오래된 유저를 지웁니다.
    const n = await redis(['INCR', day]);
    if (n > 3000) return res.status(429).json({ error: 'limit' });
    if (n === 1) { await redis(['EXPIRE', day, 172800]); await readUsers(); }
    if (b.x === 1) { await redis(['HDEL', USERS, b.u]); await redis(['HDEL', gameKey(), ...GAMES.map(g => `${g}:${b.u}`)]); delete memo.game; return res.status(204).end(); }
    const raw = await redis(['HGET', USERS, b.u]), old = raw ? JSON.parse(raw) : null;
    if (!old && await redis(['HLEN', USERS]) >= 5000) return res.status(429).json({ error: 'full' });
    const x = old ?? { t0: now, v: 0, d: 0, m: {} };
    x.v += b.first === true || !old ? 1 : 0;
    x.d += b.d;
    for (const k of MENUS) if (int(b.m?.[k], 99) && b.m[k]) x.m[k] = (x.m[k] || 0) + b.m[k];
    x.n = cleanNick(b.nick);
    // 오늘 도장 개수가 바뀐 때를 적어 두어, 동점이면 먼저 모은 사람이 위로 갑니다.
    if (int(b.td, 200) && b.td <= b.total && (x.rd !== kst(now) || x.r !== b.td)) Object.assign(x, { rd: kst(now), r: b.td, rt: now });
    Object.assign(x, { t: now, f: b.face, a: b.age, h: b.have, s: b.total, k: b.k === 1 ? 1 : 0, c: String(req.headers['x-vercel-ip-country'] ?? '').slice(0, 2), nt: nationOf(b, req) });
    await redis(['HSET', USERS, b.u, JSON.stringify(x)]);
    res.status(204).end();
  } catch { res.status(503).json({ error: 'store' }); }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET' && ['kids', 'game'].includes(req.query?.rank)) {
    try {
      const data = await board(req.query.rank);
      res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${req.query.rank === 'kids' ? 600 : 300}`);
      return res.status(200).json(data);
    } catch { return res.status(503).json({ error: 'store' }); }
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const { kind, face, age, nick } = req.body ?? {};
  if (kind === 'user') return user(req.body, req, res);
  if (kind === 'game') return game(req.body, req, res);
  const kid = kind === 'kid';
  if (!(kid || kind === 'adult') || !Number.isInteger(face) || face < 0 || face >= (req.body.p === 1 ? 32 : 16) || (kid && !(Number.isInteger(age) && age >= 1 && age <= 10)))
    return res.status(400).json({ error: 'input' });
  const now = Date.now();
  const entry = { i: randomBytes(5).toString('hex'), t: now, k: kind, f: face, c: String(req.headers['x-vercel-ip-country'] ?? '').slice(0, 2) };
  if (kid) entry.a = age;
  else if (req.body.p === 1) entry.p = 1; // 부모님용 화면이 키즈 프로필의 캐릭터를 그대로 쓴 경우(별명은 남기지 않음)
  else if (typeof nick === 'string') entry.n = nick.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12);
  try {
    // 누군가 기록을 마구 보내 무료 한도를 다 쓰지 않도록 하루 2,000건까지만 받습니다.
    const day = 'arvoel:logcount:' + new Date(now).toISOString().slice(0, 10);
    if (await redis(['INCR', day]) > 2000) return res.status(429).json({ error: 'limit' });
    await redis(['EXPIRE', day, 172800]);
    await redis(['ZADD', LOG_KEY, now, JSON.stringify(entry)]);
    await redis(['ZREMRANGEBYSCORE', LOG_KEY, 0, now - KEEP]);
    await redis(['ZREMRANGEBYRANK', LOG_KEY, 0, -5001]);
    await redis(['EXPIRE', LOG_KEY, KEEP / 1000]);
    res.status(204).end();
  } catch {
    res.status(503).json({ error: 'store' });
  }
}

// 접속 기록 저장. IP 주소는 저장하지 않습니다.
import { randomBytes } from 'node:crypto';
import { redis } from './stats.js';

export const LOG_KEY = 'arvoel:logs';
export const KEEP = 30 * 86400000;

// 키즈 유저 기록: 프로필마다 만든 무작위 번호로 구분합니다. 아이가 입력한 별명을 함께 저장하고 IP 주소는 받지 않습니다. 180일 동안 오지 않으면 지웁니다.
export const USERS = 'arvoel:users';
export const USER_KEEP = 180 * 86400000;
const MENUS = ['home', 'news', 'stories', 'read', 'typing', 'math', 'music', 'art', 'rest', 'words', 'stamps'];
export async function readUsers() {
  const flat = await redis(['HGETALL', USERS]) ?? [], list = [], old = [];
  for (let i = 0; i < flat.length; i += 2) {
    let x; try { x = JSON.parse(flat[i + 1]); } catch { x = null; }
    if (x && Date.now() - x.t < USER_KEEP) list.push({ u: flat[i], ...x }); else old.push(flat[i]);
  }
  if (old.length) await redis(['HDEL', USERS, ...old]);
  return list;
}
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
    if (b.x === 1) { await redis(['HDEL', USERS, b.u]); return res.status(204).end(); }
    const raw = await redis(['HGET', USERS, b.u]), old = raw ? JSON.parse(raw) : null;
    if (!old && await redis(['HLEN', USERS]) >= 5000) return res.status(429).json({ error: 'full' });
    const x = old ?? { t0: now, v: 0, d: 0, m: {} };
    x.v += b.first === true || !old ? 1 : 0;
    x.d += b.d;
    for (const k of MENUS) if (int(b.m?.[k], 99) && b.m[k]) x.m[k] = (x.m[k] || 0) + b.m[k];
    x.n = typeof b.nick === 'string' ? b.nick.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 8) : '';
    Object.assign(x, { t: now, f: b.face, a: b.age, h: b.have, s: b.total, c: String(req.headers['x-vercel-ip-country'] ?? '').slice(0, 2) });
    await redis(['HSET', USERS, b.u, JSON.stringify(x)]);
    res.status(204).end();
  } catch { res.status(503).json({ error: 'store' }); }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const { kind, face, age, nick } = req.body ?? {};
  if (kind === 'user') return user(req.body, req, res);
  const kid = kind === 'kid';
  if (!(kid || kind === 'adult') || !Number.isInteger(face) || face < 0 || face >= 16 || (kid && !(Number.isInteger(age) && age >= 1 && age <= 10)))
    return res.status(400).json({ error: 'input' });
  const now = Date.now();
  const entry = { i: randomBytes(5).toString('hex'), t: now, k: kind, f: face, c: String(req.headers['x-vercel-ip-country'] ?? '').slice(0, 2) };
  if (kid) entry.a = age;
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

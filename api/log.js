// 접속 기록 저장. IP 주소와 아이의 별명은 저장하지 않습니다.
import { randomBytes } from 'node:crypto';
import { redis } from './stats.js';

export const LOG_KEY = 'arvoel:logs';
export const KEEP = 30 * 86400000;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const { kind, face, age, nick } = req.body ?? {};
  const kid = kind === 'kid';
  if (!(kid || kind === 'adult') || !Number.isInteger(face) || face < 0 || face >= (kid ? 8 : 16) || (kid && !(Number.isInteger(age) && age >= 1 && age <= 10)))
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

// 게시 중인 공지 목록(누구나 읽기)과 공지 만족도 조사 응답 받기
import { createHash, randomBytes } from 'node:crypto';
import { redis } from './stats.js';

export const KEY = 'arvoel:posts';
export const surveyKey = id => 'arvoel:survey:' + id;
export const SURVEY_KEEP = 180 * 86400000;
export async function readPosts() {
  return JSON.parse((await redis(['GET', KEY])) || '[]');
}
const day = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
export const isOpen = s => !!s && !s.closed && (!s.start || day() >= s.start) && (!s.end || day() <= s.end);

async function answer(req, res) {
  const { id, rating, comment } = req.body ?? {};
  if (!/^[0-9a-f]{12}$/.test(id) || !Number.isInteger(rating) || rating < 1 || rating > 5 || (comment != null && typeof comment !== 'string') || String(comment ?? '').length > 500)
    return res.status(400).json({ error: 'input' });
  if (!isOpen((await readPosts()).find(p => p.id === id)?.survey)) return res.status(410).json({ error: 'closed' });
  // 도배 방지: 같은 접속에서 하루 5번까지. IP는 알아볼 수 없는 값으로 바꿔 하루만 둡니다.
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
  const limit = 'arvoel:svlimit:' + createHash('sha256').update(`${day()}|${id}|${ip}|${process.env.SHARE_SECRET ?? ''}`).digest('hex').slice(0, 16);
  if (await redis(['INCR', limit]) > 5) return res.status(429).json({ error: 'limit' });
  await redis(['EXPIRE', limit, 86400]);
  const key = surveyKey(id);
  if (await redis(['ZCARD', key]) >= 5000) return res.status(429).json({ error: 'full' });
  const now = Date.now();
  const text = String(comment ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim();
  await redis(['ZADD', key, now, JSON.stringify({ i: randomBytes(5).toString('hex'), t: now, r: rating, c: text })]);
  await redis(['EXPIRE', key, SURVEY_KEEP / 1000]);
  res.status(204).end();
}

export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      res.setHeader('Cache-Control', 'no-store');
      return await answer(req, res);
    }
    const posts = await readPosts();
    res.setHeader('Cache-Control', 's-maxage=20');
    res.status(200).json({ posts });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ posts: [] });
  }
}

import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { packNotice } from './_notice.js';
import { redis } from './stats.js';

const hash = s => createHash('sha256').update(String(s)).digest();

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== 'POST') return fail(405, '잘못된 요청입니다.');

  // 비밀번호를 계속 대입하지 못하게 10분에 5번까지만 틀릴 수 있습니다(저장소 연결 시).
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
  const key = 'arvoel:fail:' + hash(ip).toString('hex').slice(0, 16);
  try { if (Number(await redis(['GET', key])) >= 5) return fail(429, '여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요.'); } catch {}

  const { password, message } = req.body ?? {};
  if (!process.env.ADMIN_PASSWORD) return fail(503, 'Vercel에 ADMIN_PASSWORD를 먼저 등록해 주세요.');
  if (!timingSafeEqual(hash(password), hash(process.env.ADMIN_PASSWORD))) {
    try { await redis(['INCR', key]); await redis(['EXPIRE', key, 600]); } catch {}
    return fail(401, '비밀번호가 맞지 않습니다.');
  }
  if (message === undefined) return res.status(200).json({ ok: true });

  const text = String(message).trim();
  if (!text || text.length > 300) return fail(400, '공지는 1~300자로 입력해 주세요.');
  if (!process.env.SHARE_SECRET) return fail(503, 'Vercel에 SHARE_SECRET을 먼저 등록해 주세요.');

  const token = packNotice(text);
  let path = '/notice?d=' + token;
  try {
    const id = randomBytes(8).toString('hex');
    await redis(['SET', 'arvoel:n:' + id, token, 'EX', 7776000]); // 90일
    path = '/notice?id=' + id;
  } catch {}
  res.status(200).json({ url: 'https://www.arvoel.com' + path });
}

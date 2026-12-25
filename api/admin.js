import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { redis } from './stats.js';
import { KEY, readPosts, surveyKey, SURVEY_KEEP } from './notice.js';
import { LOG_KEY, KEEP } from './log.js';

const hash = s => createHash('sha256').update(String(s)).digest();

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== 'POST') return fail(405, '잘못된 요청입니다.');
  if (!process.env.ADMIN_PASSWORD) return fail(503, 'Vercel에 ADMIN_PASSWORD를 먼저 등록해 주세요.');

  // 비밀번호는 10분에 5번까지만 틀릴 수 있습니다.
  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
  const failKey = 'arvoel:fail:' + hash(ip).toString('hex').slice(0, 16);
  try { if (Number(await redis(['GET', failKey])) >= 5) return fail(429, '여러 번 틀렸습니다. 10분 뒤에 다시 시도해 주세요.'); } catch {}

  const { password, action, text, textEn, id, entry, survey } = req.body ?? {};
  if (!timingSafeEqual(hash(password), hash(process.env.ADMIN_PASSWORD))) {
    try { await redis(['INCR', failKey]); await redis(['EXPIRE', failKey, 600]); } catch {}
    return fail(401, '비밀번호가 맞지 않습니다.');
  }

  try {
    if (action === 'logs' || action === 'logdel') {
      await redis(['ZREMRANGEBYSCORE', LOG_KEY, 0, Date.now() - KEEP]);
      if (action === 'logdel') await redis(['ZREM', LOG_KEY, String(entry)]);
      return res.status(200).json({ logs: await redis(['ZREVRANGE', LOG_KEY, 0, 999]) });
    }
    if (action === 'survey' || action === 'surveydel') {
      if (!/^[0-9a-f]{12}$/.test(id)) return fail(400, '공지를 다시 선택해 주세요.');
      await redis(['ZREMRANGEBYSCORE', surveyKey(id), 0, Date.now() - SURVEY_KEEP]);
      if (action === 'surveydel') await redis(['ZREM', surveyKey(id), String(entry)]);
      return res.status(200).json({ survey: id, results: await redis(['ZREVRANGE', surveyKey(id), 0, 4999]) });
    }
    let posts = await readPosts();
    if (action === 'close') {
      posts = posts.map(p => p.id === id && p.survey ? { ...p, survey: { ...p.survey, closed: true } } : p);
      await redis(['SET', KEY, JSON.stringify(posts)]);
    } else if (action === 'add') {
      const ko = String(text ?? '').trim(), en = String(textEn ?? '').trim();
      if (!ko || ko.length > 500 || en.length > 500) return fail(400, '공지는 1~500자로 입력해 주세요.');
      if (posts.length >= 5) return fail(400, '공지는 5개까지입니다. 지난 공지를 삭제해 주세요.');
      let poll;
      if (survey) {
        const q = String(survey.q ?? '').trim(), qEn = String(survey.qEn ?? '').trim();
        const start = String(survey.start ?? ''), end = String(survey.end ?? '');
        if (!q || q.length > 200 || qEn.length > 200) return fail(400, '설문 문구는 1~200자로 입력해 주세요.');
        if ([start, end].some(d => d && !/^\d{4}-\d\d-\d\d$/.test(d)) || (start && end && start > end)) return fail(400, '설문 기간을 확인해 주세요.');
        poll = { q, qEn, start, end };
      }
      posts = [{ id: randomBytes(6).toString('hex'), text: ko, textEn: en, time: Date.now(), ...(poll && { survey: poll }) }, ...posts];
      await redis(['SET', KEY, JSON.stringify(posts)]);
    } else if (action === 'delete') {
      posts = posts.filter(p => p.id !== id);
      await redis(['SET', KEY, JSON.stringify(posts)]);
      if (/^[0-9a-f]{12}$/.test(id)) await redis(['DEL', surveyKey(id)]);
    }
    res.status(200).json({ posts });
  } catch {
    fail(503, '저장소(Upstash)에 연결할 수 없습니다.');
  }
}

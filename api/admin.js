import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { redis } from './stats.js';
import { KEY, readPosts, surveyKey, SURVEY_KEEP } from './notice.js';
import { LOG_KEY, KEEP, USERS, gameKey, readUsers } from './log.js';
import { readNews, writeNews, clean, problems, photoProblems } from './_kidnews.js';
import { cleanPhoto, okPhotoUrl, findPhotos, photoData, autoPhoto } from './_photos.js';
import { candidates } from './_sources.js';
import { DRAFTS as FIRST } from './_drafts.js';
import { DRAFTS31 } from './_drafts31.js';
const DRAFTS = [...FIRST, ...DRAFTS31];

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
    if (String(action).startsWith('news')) return await kidNews(req.body, res, fail);
    if (action === 'logs' || action === 'logdel') {
      await redis(['ZREMRANGEBYSCORE', LOG_KEY, 0, Date.now() - KEEP]);
      if (action === 'logdel') await redis(['ZREM', LOG_KEY, String(entry)]);
      return res.status(200).json({ logs: await redis(['ZREVRANGE', LOG_KEY, 0, 999]) });
    }
    if (action === 'rankhide') {
      const raw = /^[0-9a-f]{16}$/.test(id) && await redis(['HGET', USERS, id]);
      if (!raw) return fail(400, '유저를 다시 선택해 주세요.');
      const x = JSON.parse(raw); x.q = x.q ? 0 : 1;
      await redis(['HSET', USERS, id, JSON.stringify(x)]);
      return res.status(200).json({ users: await readUsers() });
    }
    if (action === 'games' || action === 'gamedel') {
      if (action === 'gamedel') { if (!/^(poop|meteor|tower):[0-9a-f]{16}$/.test(id)) return fail(400, '기록을 다시 선택해 주세요.'); await redis(['HDEL', gameKey(), id]); }
      const flat = await redis(['HGETALL', gameKey()]) ?? [], games = [];
      for (let i = 0; i < flat.length; i += 2) try { games.push({ id: flat[i], ...JSON.parse(flat[i + 1]) }); } catch {}
      return res.status(200).json({ games: games.sort((a, b) => b.s - a.s).slice(0, 100) });
    }
    if (action === 'users' || action === 'userdel') {
      if (action === 'userdel') { if (!/^[0-9a-f]{16}$/.test(id)) return fail(400, '유저를 다시 선택해 주세요.'); await redis(['HDEL', USERS, id]); }
      return res.status(200).json({ users: await readUsers() });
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

// 키즈 뉴스 검수: 저장(초안) → 확인 → 게시(지금 또는 예약) → 취소·삭제. 여러 글을 한 번에 처리할 수도 있습니다.
async function kidNews({ action, id, ids, item, items, photo, url, query, publishAt, perDay, checked }, res, fail) {
  if (action === 'newsCandidates') return res.status(200).json({ candidates: await candidates(process.env.DATA_GO_KR_KEY) });
  if (action === 'newsPhotos') return res.status(200).json({ photos: await findPhotos({ url, query }) });
  let list = await readNews();
  const found = list.find(n => n.id === id);
  if (action === 'newsPhotoData') {
    // 인스타 카드에 사진을 넣기 위해 저장된 사진을 대신 받아 줍니다.
    try { return res.status(200).json({ image: await photoData(found?.photo?.url) }); }
    catch { return fail(502, '사진을 받아오지 못했습니다.'); }
  }
  // 화면에는 게시할 수 없는 이유를 함께 보냅니다(저장하지는 않습니다).
  const reply = extra => res.status(200).json({ news: list.map(n => ({ ...n, problems: problems(n) })), ...extra });
  const picked = Array.isArray(ids) ? ids.slice(0, 100).map(String) : [];
  const at = publishAt ? Number(publishAt) : Date.now();
  if (action === 'newsList') {
    // 날짜가 없는 예전 초안은 초안 목록의 원문 날짜를 채웁니다.
    const dates = new Map(DRAFTS.map(d => [d.url, d.date]));
    let filled = false;
    list = list.map(n => !n.date && dates.has(n.url) ? (filled = true, { ...n, date: dates.get(n.url) }) : n);
    if (filled) await writeNews(list);
    return reply();
  }
  if (action === 'newsSeed') {
    const have = new Set(list.map(n => n.url));
    const fresh = DRAFTS.filter(d => !have.has(d.url)).map(d => ({ ...clean(d), id: randomBytes(6).toString('hex'), status: 'draft', publishAt: 0, created: Date.now() }));
    if (list.length + fresh.length > 100) return fail(400, `글은 100개까지입니다. 초안 ${fresh.length}개를 넣으려면 지난 글을 먼저 정리해 주세요.`);
    list = [...fresh, ...list];
  } else if (action === "newsSaveMany") {
    // 외부에서 만든 글 여러 편을 초안으로만 저장합니다. 이미 있는 원문은 건너뜁니다.
    const have = new Set(list.map(n => n.url)), fresh = [];
    for (const x of (Array.isArray(items) ? items : []).slice(0, 40)) {
      const n = clean({ ...x, photo: null, photoNote: "" });
      if (n.url && have.has(n.url)) continue;
      have.add(n.url);
      fresh.push({ ...n, id: randomBytes(6).toString("hex"), status: "draft", publishAt: 0, created: Date.now() });
    }
    if (list.length + fresh.length > 100) return fail(400, `글은 100개까지입니다. 지금 ${list.length}개라 ${100 - list.length}개만 더 넣을 수 있습니다.`);
    list = [...fresh, ...list];
    await writeNews(list);
    return reply({ added: fresh.length });
  } else if (action === "newsMove") {
    // 예약한 글의 날짜만 바꿉니다. 이미 나간 글은 바꾸지 않습니다.
    if (!found || found.status !== "published" || found.publishAt <= Date.now()) return fail(400, "예약 중인 글만 날짜를 바꿀 수 있습니다.");
    if (!publishAt || !Number.isFinite(at) || at <= Date.now()) return fail(400, "지금보다 뒤의 날짜를 골라 주세요.");
    list = list.map(n => n.id === id ? { ...n, publishAt: at } : n);
  } else if (action === 'newsSave') {
    if (id && !found) return fail(404, '글을 다시 선택해 주세요.');
    if (!id && list.length >= 100) return fail(400, '글은 100개까지입니다. 지난 글을 삭제해 주세요.');
    // 고친 글은 다시 승인해야 게시됩니다. 사진은 따로 고르므로 그대로 둡니다.
    const saved = { ...clean({ ...item, photo: item?.photo === undefined ? found?.photo : item.photo, photoNote: item?.photoNote ?? found?.photoNote }), id: id || randomBytes(6).toString('hex'), status: 'draft', publishAt: 0, created: found?.created || Date.now() };
    list = found ? list.map(n => n.id === id ? saved : n) : [saved, ...list];
    await writeNews(list);
    return reply({ saved: saved.id, problems: problems(saved) });
  } else if (action === 'newsPhoto') {
    if (!found) return fail(404, '글을 다시 선택해 주세요.');
    const next = cleanPhoto(photo);
    if (next && !okPhotoUrl(next.url)) return fail(400, '사진은 NASA·NOAA·국립공원(NPS)·USFWS 또는 korea.kr 주소만 됩니다.');
    // 저작자·이용 조건·출처 페이지·설명과 이용 허락 확인이 모두 있어야 저장합니다.
    if (next) {
      const why = [...photoProblems(next), ...(next.license ? [] : ["사진의 이용 조건을 적어 주세요."]), ...(/^https:\/\//.test(next.page) ? [] : ["사진이 있던 페이지 주소를 적어 주세요."]), ...(checked === true ? [] : ["이용 허락 확인에 표시해 주세요."])];
      if (why.length) return fail(400, why[0]);
    }
    list = list.map(n => n.id === id ? { ...n, photo: next, photoNote: next ? '' : '사진을 뺐어요. 아이 화면에는 그림이 나옵니다.' } : n);
  } else if (action === 'newsAutofill') {
    if (!found) return fail(404, '글을 다시 선택해 주세요.');
    // 게시한 글과 이미 사진이 있는 글은 바꾸지 않습니다.
    if (found.status === 'published' || found.photo) return reply();
    let got;
    try { got = await autoPhoto(found.url); }
    catch (e) { got = { photo: null, note: `원문 페이지를 열지 못했어요. (${String(e.message).slice(0, 60)})`, date: '' }; }
    const p = got.photo && cleanPhoto({ ...got.photo, altKo: `${found.ko.title} 관련 사진`, altEn: got.photo.title || `Photo for ${found.en.title}` });
    // 원문을 읽는 동안 다른 변경이 있었을 수 있어 다시 읽고 이 글만 바꿉니다.
    list = (await readNews()).map(n => n.id === id && !n.photo ? { ...n, photo: p || null, photoNote: got.note, date: n.date || got.date } : n);
  } else if (action === 'newsUnpublishMany') list = list.map(n => picked.includes(n.id) ? { ...n, status: 'draft', publishAt: 0 } : n);
  else if (action === 'newsPublish' || action === 'newsPublishMany') {
    const many = action === 'newsPublishMany';
    if (!many && !found) return fail(404, '글을 다시 선택해 주세요.');
    if (checked !== true) return fail(400, '원문 대조와 이용 조건 확인에 표시해 주세요.');
    if (!Number.isFinite(at)) return fail(400, '예약 시각을 확인해 주세요.');
    if (!many) {
      const why = problems(found);
      if (why.length) return fail(400, why[0]);
      list = list.map(n => n.id === id ? { ...n, status: 'published', publishAt: at } : n);
    } else {
      // 하루에 perDay개씩 나눠 예약합니다. 0이면 모두 같은 시각입니다.
      const each = Math.max(0, Math.floor(Number(perDay) || 0)), when = new Map(), failed = [];
      for (const key of new Set(picked)) {
        const n = list.find(x => x.id === key);
        if (!n) continue;
        const why = n.status === 'published' ? '이미 게시했거나 예약한 글입니다.' : problems(n)[0];
        if (why) failed.push({ id: key, title: n.ko.title || n.original.title, why });
        else when.set(key, at + (each ? Math.floor(when.size / each) * 86400e3 : 0));
      }
      list = list.map(n => when.has(n.id) ? { ...n, status: 'published', publishAt: when.get(n.id) } : n);
      await writeNews(list);
      return reply({ done: [...when.keys()], failed });
    }
  } else if (action === 'newsUnpublish') list = list.map(n => n.id === id ? { ...n, status: 'draft', publishAt: 0 } : n);
  else if (action === 'newsDelete') list = list.filter(n => n.id !== id);
  else if (action === 'newsDeleteMany') list = list.filter(n => !picked.includes(n.id));
  else return fail(400, '잘못된 요청입니다.');
  await writeNews(list);
  reply();
}

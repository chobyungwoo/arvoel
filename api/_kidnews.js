// 키즈 뉴스 저장과 검사. 게시(approve)하기 전에는 아이 화면에 나가지 않습니다.
import { redis } from './stats.js';
import { BLOCK } from './_sources.js';
import { cleanPhoto, okPhotoUrl, agencyCredit } from './_photos.js';

const SOURCE_HOST = /(^|\.)(korea\.kr|nasa\.gov|noaa\.gov|nps\.gov|fws\.gov)$/;
export const NEWS_KEY = 'arvoel:kidnews';
export const TOPIC_LIST = ['우주', '과학', '동물·자연', '발명', '문화', '스포츠'];
const SENTENCES = { B: [3, 4], C: [6, 8] };
export const readNews = async () => JSON.parse((await redis(['GET', NEWS_KEY])) || '[]');
export const writeNews = list => redis(['SET', NEWS_KEY, JSON.stringify(list.slice(0, 100))]);

const text = (v, max) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, max);
const level = l => ({
  s: (Array.isArray(l?.s) ? l.s : []).map(x => text(x, 200)).filter(Boolean).slice(0, 10),
  w: (Array.isArray(l?.w) ? l.w : []).slice(0, 3).map(w => [text(w?.[0], 30), text(w?.[1], 80)]),
  q: (Array.isArray(l?.q) ? l.q : []).slice(0, 2).map(q => ({ q: text(q?.q, 150), o: (Array.isArray(q?.o) ? q.o : []).slice(0, 3).map(o => text(o, 60)), a: Number(q?.a) }))
});

// 들어온 값에서 필요한 것만 골라 길이를 제한합니다.
export const clean = d => ({
  topic: text(d?.topic, 10), source: text(d?.source, 60), license: text(d?.license, 80), url: text(d?.url, 500),
  date: /^\d{4}-\d\d-\d\d$/.test(d?.date) ? d.date : '', photo: cleanPhoto(d?.photo), photoNote: text(d?.photoNote, 400),
  original: { title: text(d?.original?.title, 300), body: String(d?.original?.body ?? '').slice(0, 4000) },
  ko: { title: text(d?.ko?.title, 60), B: level(d?.ko?.B), C: level(d?.ko?.C) },
  en: { title: text(d?.en?.title, 90), B: level(d?.en?.B), C: level(d?.en?.C) }
});

export function photoProblems(p) {
  const out = [];
  if (!okPhotoUrl(p.url)) out.push('사진은 NASA·NOAA·국립공원(NPS)·USFWS 또는 korea.kr 주소만 됩니다.');
  if (!p.credit) out.push('사진의 저작자 표시를 적어 주세요.');
  else if (!agencyCredit(p)) out.push(`사진 저작자가 해당 기관이 아닙니다. (${p.credit}) 사진을 빼거나 바꿔 주세요.`);
  if (!p.altKo || !p.altEn) out.push('사진 설명(한글·English)을 적어 주세요.');
  return out;
}

// 게시할 수 없는 이유를 돌려줍니다. 빈 배열이면 게시할 수 있습니다.
export function problems(n) {
  const out = [];
  if (!TOPIC_LIST.includes(n.topic)) out.push('허용 주제를 골라 주세요.');
  let host = '';
  try { const u = new URL(n.url); if (u.protocol === 'https:' || u.protocol === 'http:') host = u.hostname; } catch {}
  if (!SOURCE_HOST.test(host)) out.push('원문 주소는 korea.kr, nasa.gov, noaa.gov, nps.gov, fws.gov 만 됩니다.');
  if (!n.source || !n.license) out.push('출처와 이용 조건을 적어 주세요.');
  if (!n.date) out.push('원문 기사 날짜를 적어 주세요.');
  if (n.photo) out.push(...photoProblems(n.photo));
  for (const lang of ['ko', 'en']) {
    const name = lang === 'ko' ? '한글' : 'English';
    if (!n[lang].title) out.push(`${name} 제목이 없습니다.`);
    for (const band of ['B', 'C']) {
      const l = n[lang][band], [min, max] = SENTENCES[band], at = `${name} ${band === 'B' ? '5~7살' : '8~10살'}`;
      if (l.s.length < min || l.s.length > max) out.push(`${at}: 문장은 ${min}~${max}개입니다. (지금 ${l.s.length}개)`);
      if (l.w.length !== 3 || l.w.some(w => !w[0] || !w[1])) out.push(`${at}: 낱말 3개와 뜻이 필요합니다.`);
      if (l.q.length !== 2 || l.q.some(q => !q.q || q.o.length !== 3 || q.o.some(o => !o) || ![0, 1, 2].includes(q.a))) out.push(`${at}: 퀴즈 2개(보기 3개, 정답 1~3)가 필요합니다.`);
    }
    const all = [n[lang].title, ...['B', 'C'].flatMap(b => [...n[lang][b].s, ...n[lang][b].q.flatMap(q => [q.q, ...q.o])])].join(' ');
    const bad = all.match(BLOCK[lang]);
    if (bad) out.push(`${name}: 아이 화면에 맞지 않는 낱말이 있습니다. (${bad[0]})`);
  }
  return out;
}

export const isLive = (n, now = Date.now()) => n.status === 'published' && n.publishAt <= now;

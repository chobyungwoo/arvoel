// 어린이 뉴스 개별 페이지(/kids-news, /kids-news/글번호)와 뉴스 사이트맵. 게시 승인된 글만 받아서 그립니다.
import { agencyCredit } from './_photos.js';

const SITE = 'https://www.arvoel.com';
const PATH = '/kids-news';
const APP_LIMIT = 30; // 키즈 화면(/api/learn)이 보여주는 글 수. 이보다 오래된 글은 도장 버튼을 넣지 않습니다.
// 주제 그림은 kids/news.js 의 TOPIC_ART 와 같습니다. 한쪽을 고치면 다른 쪽도 고치세요.
const TOPIC_ART = {
  '우주': ['#2f3a7a', '<circle cx="60" cy="40" r="22" fill="#ffb35c"/><ellipse cx="60" cy="42" rx="38" ry="9" fill="none" stroke="#ffe39a" stroke-width="5"/><circle cx="18" cy="16" r="3" fill="#fff"/><circle cx="100" cy="24" r="2" fill="#fff"/><circle cx="96" cy="66" r="3" fill="#fff"/>'],
  '과학': ['#d8f3ff', '<path d="M50 14h20v20l18 34q3 8-6 8H38q-9 0-6-8l18-34z" fill="#fff" stroke="#1d2150" stroke-width="3"/><path d="M42 56h36l8 14q2 4-4 4H38q-6 0-4-4z" fill="#4fca82"/><circle cx="56" cy="48" r="4" fill="#4fca82"/><circle cx="66" cy="38" r="3" fill="#4fca82"/>'],
  '동물·자연': ['#dcf5d3', '<path d="M24 62Q24 18 96 16Q98 70 42 66z" fill="#4fb36a"/><path d="M30 68Q52 46 80 30" fill="none" stroke="#e9ffe0" stroke-width="4" stroke-linecap="round"/>'],
  '발명': ['#fff0c2', '<circle cx="60" cy="34" r="22" fill="#ffd23f" stroke="#1d2150" stroke-width="3"/><rect x="50" y="56" width="20" height="16" rx="5" fill="#9aa6c8" stroke="#1d2150" stroke-width="3"/><path d="M28 34h-10M102 34h-10M36 12l-7-6M84 12l7-6" stroke="#f0a80c" stroke-width="4" stroke-linecap="round"/>'],
  '문화': ['#ffe1ee', '<path d="M60 12c28 0 46 16 40 34-5 14-24 4-28 14s4 18-14 18c-24 0-42-14-42-32s18-34 44-34z" fill="#fff" stroke="#1d2150" stroke-width="3"/><circle cx="40" cy="38" r="6" fill="#ff6b6b"/><circle cx="58" cy="27" r="6" fill="#ffc400"/><circle cx="79" cy="31" r="6" fill="#4aa3ff"/><circle cx="42" cy="58" r="6" fill="#4fca82"/>'],
  '스포츠': ['#e6e9ff', '<path d="M42 6l18 30 18-30z" fill="#4f8ff0"/><circle cx="60" cy="52" r="24" fill="#ffd23f" stroke="#1d2150" stroke-width="3"/><path d="M60 40l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff"/>']
};

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const kst = t => new Date(t + 9 * 3600e3).toISOString();
const korean = d => { const [y, m, day] = String(d).split('-').map(Number); return day ? `${y}년 ${m}월 ${day}일` : ''; };
const LEVELS = [['B', '5~7세', 'Ages 5–7'], ['C', '8~10세', 'Ages 8–10']];

const art = topic => { const [bg, body] = TOPIC_ART[topic] || TOPIC_ART['과학']; return `<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:${bg}">${body}</svg>`; };
// 저작자가 해당 기관 하나로 확인되는 사진만 싣습니다. 아니거나 열리지 않으면 주제 그림이 보입니다.
const usable = n => !!n.photo?.url && agencyCredit(n.photo);
const pic = (n, lazy) => `<span class="pic">${art(n.topic)}${usable(n) ? `<img src="${esc(n.photo.url)}" alt="${lazy ? '' : esc(n.photo.altKo || n.ko.title)}"${lazy ? ' loading="lazy"' : ''} referrerpolicy="no-referrer" decoding="async" onerror="this.closest('figure')?.querySelector('figcaption')?.remove();this.remove()">` : ''}</span>`;

const quiz = (l, label) => l.q.map((q, i) => `<div class="quiz"><p><b>${i + 1}. ${esc(q.q)}</b></p><ul>${q.o.map(o => `<li>${esc(o)}</li>`).join('')}</ul><details><summary>${label}</summary>${esc(q.o[q.a])}</details></div>`).join('');
const level = (l, name, label) => `<section><h2><span class="lv">${name}</span></h2>${l.s.map(s => `<p>${esc(s)}</p>`).join('')}<ul class="words">${l.w.map(([w, m]) => `<li><b>${esc(w)}</b> ${esc(m)}</li>`).join('')}</ul>${quiz(l, label)}</section>`;
const card = n => `<a href="${PATH}/${n.id}">${pic(n, true)}<span><span class="badge">${esc(n.topic)}</span><b>${esc(n.ko.title)}</b><small>${korean(n.date)}</small></span></a>`;

function shell({ title, desc, path, crumbs, body, ld = [], index = true }) {
  const trail = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) };
  return `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
${index ? `<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="article"><meta property="og:site_name" content="아르볼 키즈">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/og-kids.png">
${[trail, ...ld].map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}` : '<meta name="robots" content="noindex">'}
<link rel="icon" href="/favicon-kids.png">
<link rel="stylesheet" href="/common/seo.css"><link rel="stylesheet" href="/common/kids-news.css">
</head><body>
<header><a href="/"><img src="/logo-arv.png" alt="아르볼 키즈홈" width="403" height="120"></a><a class="btn" href="/">🏠 키즈홈</a></header>
<main>
${body}
</main>
<footer><a href="${PATH}">어린이 뉴스</a><a href="/stories/">동화 모음</a><a href="/guide/math/">수학</a><a href="/guide/typing/">타자</a><a href="/about">소개</a><a href="/privacy.html">개인정보 안내</a></footer>
</body></html>
`;
}
const nav = crumbs => `<nav class="crumbs" aria-label="현재 위치">${crumbs.slice(0, -1).map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join(' › ')}</nav>`;

// items: 게시 중인 글 전체(최신순)
export function newsPage(n, items) {
  const path = `${PATH}/${n.id}`, crumbs = [['아르볼 키즈', '/'], ['어린이 뉴스', PATH], [n.ko.title, path]];
  const others = items.filter(x => x.id !== n.id).slice(0, 4), date = korean(n.date);
  const desc = `${n.ko.B.s.slice(0, 2).join(' ')} 5~10세 아이가 읽는 쉬운 ${n.topic} 뉴스. 낱말과 퀴즈, 영어 글도 있어요.`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'Article', headline: n.ko.title, datePublished: kst(n.publishAt).slice(0, 19) + '+09:00', inLanguage: 'ko', mainEntityOfPage: SITE + path, author: { '@type': 'Organization', name: '아르볼', url: SITE } }];
  return shell({ title: `${n.ko.title} | 어린이 뉴스 · 아르볼 키즈`, desc, path, crumbs, ld, body: `${nav(crumbs)}
<div class="top"><figure class="hero">${pic(n)}${usable(n) ? `<figcaption>사진: ${esc(n.photo.credit)}</figcaption>` : ''}</figure>
<div><span class="badge">${esc(n.topic)}</span><h1>${esc(n.ko.title)}</h1><p class="meta">${date ? `원문 날짜 ${date} · ` : ''}출처 ${esc(n.source)}</p>
${items.indexOf(n) < APP_LIMIT ? `<p class="listen"><a class="btn on" href="/#today/${n.id}">소리로 듣고 도장 받기</a></p>` : ''}</div></div>
<div class="levels">${LEVELS.map(([b, ko]) => level(n.ko[b], ko, '정답 보기')).join('')}</div>
<details class="en" lang="en"><summary>English: ${esc(n.en.title)}</summary><div class="levels">${LEVELS.map(([b, , en]) => level(n.en[b], en, 'Show answer')).join('')}</div></details>
<p class="fine">원문을 바탕으로 아르볼이 쉽게 다시 썼어요.</p>
${/^https?:\/\//.test(n.url) ? `<p class="origin"><button type="button" class="btn" data-origin="${esc(n.url)}">🔒 원문 보기 (보호자 확인)</button></p><script src="/common/kids-news.js" defer></script>` : ''}
${others.length ? `<h2>다른 어린이 뉴스</h2><div class="news">${others.map(card).join('')}</div>` : ''}` });
}

export function listPage(items) {
  const crumbs = [['아르볼 키즈', '/'], ['어린이 뉴스', PATH]];
  return shell({ title: '어린이 뉴스 | 5~10세가 읽는 쉬운 과학·우주·동물 소식', path: PATH, crumbs,
    desc: '우주, 과학, 동물 소식을 5~7세와 8~10세에 맞는 쉬운 글로 읽어요. 낱말 풀이와 퀴즈, 영어 글이 함께 있어요. 무료, 광고 없음.',
    body: `${nav(crumbs)}<h1>어린이 뉴스</h1><p>우주, 과학, 동물 소식을 나이에 맞는 쉬운 글로 읽어요. 나이마다 낱말 3개와 퀴즈 2개가 있어요.</p>
${items.length ? `<div class="news">${items.map(card).join('')}</div>` : '<p>아직 새 뉴스가 없어요.</p>'}` });
}

export const messagePage = text => shell({ title: '어린이 뉴스 | 아르볼 키즈', path: PATH, crumbs: [], index: false,
  body: `<h1>${esc(text)}</h1><p><a class="btn on" href="${PATH}">다른 뉴스 보기</a></p>` });

export const newsSitemap = items => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[`  <url><loc>${SITE}${PATH}</loc></url>`, ...items.map(n => `  <url><loc>${SITE}${PATH}/${n.id}</loc><lastmod>${kst(n.publishAt).slice(0, 10)}</lastmod></url>`)].join('\n')}
</urlset>
`;

// 검색용 정적 페이지를 만듭니다. 동화를 고치면 `node tools/build-seo.mjs` 를 다시 실행하세요.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = p => fs.readFileSync(root + p, 'utf8').replace(/\r\n/g, '\n');
const write = (p, s) => { fs.mkdirSync(root + p.replace(/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(root + p, s); };
const SITE = 'https://www.arvoel.com';
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const AGE = { A: '1~4세', B: '5~7세', C: '8~10세', D: '11~13세' };

const win = {};
new Function('window', read('kids/stories.js'))(win);
const stories = [];
for (let i = 0; i < win.STORIES.length; i += 2) {
  const [ko, en] = win.STORIES.slice(i, i + 2);
  stories.push({ key: ko.id.slice(3, -3), band: ko.band, pic: ko.pic, ko, en });
}

function page({ path, title, desc, crumbs, body }) {
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) };
  write(path.slice(1) + 'index.html', `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="icon" href="/favicon-kids.png">
<meta property="og:type" content="article"><meta property="og:site_name" content="아르볼 키즈">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/og-kids.png">
<link rel="stylesheet" href="/common/seo.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head><body>
<header><a href="/"><img src="/logo-arv.png" alt="아르볼 키즈홈" width="403" height="120"></a><a class="btn" href="/">🏠 키즈홈</a></header>
<main>
<nav class="crumbs" aria-label="현재 위치">${crumbs.slice(0, -1).map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join(' › ')}</nav>
${body}
</main>
<footer><a href="/kids-news">어린이 뉴스</a><a href="/stories/">동화 모음</a><a href="/guide/math/">수학</a><a href="/guide/typing/">타자</a><a href="/about">소개</a><a href="/privacy.html">개인정보 안내</a></footer>
</body></html>
`);
}

const link = s => `<a href="/stories/${s.key}/"><span aria-hidden="true">${s.pic}</span><b>${esc(s.ko.title)}</b><small lang="en">${esc(s.en.title)}</small></a>`;
const lines = l => l.levels.easy.map(x => `<p>${esc(x)}</p>`).join('');
const quiz = (l, label) => l.quiz.map((q, i) => `<div class="quiz"><p><b>${i + 1}. ${esc(q.q)}</b></p><ul>${q.options.map(o => `<li>${esc(o)}</li>`).join('')}</ul><details><summary>${label}</summary>${esc(q.options[q.answer])}</details></div>`).join('');

for (const s of stories) {
  const same = stories.filter(x => x.band === s.band);
  const at = same.indexOf(s);
  const more = [1, 2, 3, 4].map(d => same[(at + d) % same.length]);
  page({
    path: `/stories/${s.key}/`,
    title: `${s.ko.title} (${s.en.title}) | ${AGE[s.band]} 한글·영어 동화`,
    desc: `${AGE[s.band]} 아이가 읽는 쉬운 동화 '${s.ko.title}'. ${s.ko.levels.easy.slice(0, 2).join(' ')} 영어 원문과 퀴즈도 함께 볼 수 있어요.`,
    crumbs: [['아르볼 키즈', '/'], ['동화 모음', '/stories/'], [s.ko.title, `/stories/${s.key}/`]],
    body: `<h1><span aria-hidden="true">${s.pic}</span> ${esc(s.ko.title)}</h1>
<p class="age">${AGE[s.band]} 동화 · 한글과 영어</p>
<section>${lines(s.ko)}</section>
<section lang="en"><h2>${esc(s.en.title)}</h2>${lines(s.en)}</section>
<section><h2>읽고 풀어 보기</h2>${quiz(s.ko, '정답 보기')}</section>
<section lang="en"><h2>Quiz</h2>${quiz(s.en, 'Show answer')}</section>
<p class="cta"><a class="btn on" href="/#stories">소리로 듣고 도장 받기</a></p>
<h2>같은 나이 동화</h2><div class="grid">${more.map(link).join('')}</div>`
  });
}

page({
  path: '/stories/',
  title: '한글·영어 동화 30편 | 1~10세 나이별 쉬운 동화와 퀴즈',
  desc: '옛이야기와 우화를 쉬운 문장으로 새로 쓴 동화 30편. 1~4세, 5~7세, 8~10세로 나누어 한글과 영어로 읽고 퀴즈를 풀어요.',
  crumbs: [['아르볼 키즈', '/'], ['동화 모음', '/stories/']],
  body: `<h1>나이별 한글·영어 동화 30편</h1>
<p>옛이야기와 우화를 쉬운 문장으로 새로 썼어요. 한 편마다 영어 글과 퀴즈 두 개가 함께 있어요.</p>
${Object.entries(AGE).map(([b, label]) => `<h2>${label}</h2><div class="grid">${stories.filter(s => s.band === b).map(link).join('')}</div>`).join('')}`
});

page({
  path: '/guide/math/',
  title: '어린이 수학 문제 | 1~10세 나이별 1,000문제, 듣기와 힌트',
  desc: '1살부터 10살까지 나이마다 100문제씩. 개수 세기부터 곱셈·나눗셈까지, 문제를 소리로 듣고 힌트를 보며 풀어요. 무료, 광고 없음.',
  crumbs: [['아르볼 키즈', '/'], ['수학', '/guide/math/']],
  body: `<h1>나이에 맞는 어린이 수학 문제</h1>
<p>1살부터 10살까지 나이마다 100문제씩 준비했어요. 그림 찾기와 개수 세기에서 시작해 덧셈·뺄셈·곱셈·나눗셈으로 이어집니다.</p>
<section><h2>수학 놀이</h2><ul><li>패턴 잇기(3~6세): 색·모양·그림의 다음 것을 골라요.</li><li>길이·무게 비교(4~8세): 자와 저울을 보고 비교해요.</li><li>시계 읽기(6~9세): 시각을 고르고 바늘을 돌려 맞춰요.</li><li>그래프 읽기(7~10세): 그림그래프와 막대그래프를 보고 답해요.</li></ul><p>한 번에 5문제씩 풀고, 놀이마다 하루에 한 번 도장을 받아요.</p></section>
<section><h2>이렇게 풀어요</h2><ul><li>문제를 소리로 들을 수 있어요.</li><li>보기 세 개 중 하나를 골라요.</li><li>틀리면 힌트를 알려 주고 다시 골라요.</li></ul></section>
<p class="cta"><a class="btn on" href="/#math">수학 풀러 가기</a></p>`
});

page({
  path: '/guide/typing/',
  title: '어린이 타자 연습 | 한글·영어 낱말, 짧은 문장, 동화 장문',
  desc: '아이를 위한 쉬운 타자 연습. 한글과 영어 낱말, 짧은 문장, 동화 장문을 따라 쓰고 분당 타수와 정확도를 30일 그래프로 봐요. 무료, 광고 없음.',
  crumbs: [['아르볼 키즈', '/'], ['타자', '/guide/typing/']],
  body: `<h1>어린이 한글·영어 타자 연습</h1>
<p>쉬운 낱말과 짧은 문장을 따라 쓰며 타자를 익혀요. 로봇 보가 함께해요.</p>
<section><h2>연습할 수 있는 것</h2><ul><li>한글 낱말: 공룡, 바다, 학교, 친구</li><li>영어 낱말: dino, sea, school, friend</li><li>짧은 문장: "나는 책을 좋아해요.", "The sky is blue."</li><li>동화 장문: 나이에 맞는 한글·영어 동화를 한 줄씩 따라 쓰고, 끝까지 쓰면 도장을 받아요.</li><li>맞힌 개수, 분당 타수, 정확도를 보여줘요.</li><li>물의 도시 지키기: 내려오는 글자와 낱말을 쳐서 물 위 도시를 지키는 게임이에요. 1~4살은 자음·모음과 알파벳 한 글자로 해요.</li><li>내 기록: 최근 30일의 분당 타수와 정확도를 그래프로 봐요. 기록은 이 기기에만 저장해요.</li></ul></section>
<p class="cta"><a class="btn on" href="/#typing">타자 연습하러 가기</a></p>`
});

// 소개 페이지: 스크립트를 실행하지 않는 검색 로봇도 읽을 수 있게 한글 내용을 미리 넣습니다.
let about = read('about.html');
const TEXT = new Function('return ' + about.match(/const TEXT = (\{[\s\S]*?\n\});/)[1])();
const t = TEXT.ko;
const prefill = `<h1>${t.title}</h1><p>${t.lead}</p>${t.cards.map(([h, l]) => `<section><h2>${h}</h2><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></section>`).join('')}`;
write('about.html', about.replace(/<main id="page">[\s\S]*?<\/main>/, () => `<main id="page">${prefill}</main>`));

const urls = ['/', '/stories/', ...stories.map(s => `/stories/${s.key}/`), '/guide/math/', '/guide/typing/', '/about'];
let map = read('sitemap.xml').split('<!-- seo -->')[0].replace(/\s*<\/urlset>\s*$/, '').trimEnd();
map = map.replace(/\s*<url><loc>https:\/\/www\.arvoel\.com\/about<\/loc>[\s\S]*?<\/url>/, '');
write('sitemap.xml', `${map}\n<!-- seo -->\n${urls.slice(1).map(u => `  <url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(stories.length, 'stories,', urls.length - 1, 'urls added');

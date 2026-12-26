// 키즈 뉴스: 쉬운 글 → 듣기 → 낱말 3개 → 퀴즈 2개 → 도장. 관리자가 승인한 글만 보여줍니다.
const TOPIC_ART = {
  '우주': ['#2f3a7a', '<circle cx="60" cy="40" r="22" fill="#ffb35c"/><ellipse cx="60" cy="42" rx="38" ry="9" fill="none" stroke="#ffe39a" stroke-width="5"/><circle cx="18" cy="16" r="3" fill="#fff"/><circle cx="100" cy="24" r="2" fill="#fff"/><circle cx="96" cy="66" r="3" fill="#fff"/>'],
  '과학': ['#d8f3ff', '<path d="M50 14h20v20l18 34q3 8-6 8H38q-9 0-6-8l18-34z" fill="#fff" stroke="#1d2150" stroke-width="3"/><path d="M42 56h36l8 14q2 4-4 4H38q-6 0-4-4z" fill="#4fca82"/><circle cx="56" cy="48" r="4" fill="#4fca82"/><circle cx="66" cy="38" r="3" fill="#4fca82"/>'],
  '동물·자연': ['#dcf5d3', '<path d="M24 62Q24 18 96 16Q98 70 42 66z" fill="#4fb36a"/><path d="M30 68Q52 46 80 30" fill="none" stroke="#e9ffe0" stroke-width="4" stroke-linecap="round"/>'],
  '발명': ['#fff0c2', '<circle cx="60" cy="34" r="22" fill="#ffd23f" stroke="#1d2150" stroke-width="3"/><rect x="50" y="56" width="20" height="16" rx="5" fill="#9aa6c8" stroke="#1d2150" stroke-width="3"/><path d="M28 34h-10M102 34h-10M36 12l-7-6M84 12l7-6" stroke="#f0a80c" stroke-width="4" stroke-linecap="round"/>'],
  '문화': ['#ffe1ee', '<path d="M60 12c28 0 46 16 40 34-5 14-24 4-28 14s4 18-14 18c-24 0-42-14-42-32s18-34 44-34z" fill="#fff" stroke="#1d2150" stroke-width="3"/><circle cx="40" cy="38" r="6" fill="#ff6b6b"/><circle cx="58" cy="27" r="6" fill="#ffc400"/><circle cx="79" cy="31" r="6" fill="#4aa3ff"/><circle cx="42" cy="58" r="6" fill="#4fca82"/>'],
  '스포츠': ['#e6e9ff', '<path d="M42 6l18 30 18-30z" fill="#4f8ff0"/><circle cx="60" cy="52" r="24" fill="#ffd23f" stroke="#1d2150" stroke-width="3"/><path d="M60 40l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff"/>']
};
const topicArt = t => { const [bg, body] = TOPIC_ART[t] || TOPIC_ART['과학']; return `<svg class="topic" viewBox="0 0 120 80" role="img" aria-label="${esc(T(t, TOPIC_EN[t] || 'News'))}" style="background:${bg}">${body}</svg>`; };
const TOPIC_EN = { '우주': 'Space', '과학': 'Science', '동물·자연': 'Nature', '발명': 'Inventions', '문화': 'Culture', '스포츠': 'Sports' };

let newsCache = null;
async function fetchNews() {
  if (newsCache) return newsCache;
  const r = await fetch('/api/learn', { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('load');
  newsCache = (await r.json()).items;
  return newsCache;
}
const kst = t => new Date(t + 9 * 3600e3).toISOString().slice(0, 10);
// 뉴스 글은 쉬운 글(B)과 긴 글(C) 두 가지입니다. 아기·어린이는 B, 초등학생은 C를 먼저 보여줍니다.
const textLevel = band => band === 'A' || band === 'B' ? 'B' : 'C';
const newsDone = id => myStamps().some(x => x.id === 'news-' + id);
// 사진이 없거나 열리지 않으면 직접 만든 주제 그림을 보여줍니다.
const photoAlt = (n, lang) => (lang === 'en' ? n.photo.altEn : n.photo.altKo) || n[lang].title;
// 목록에는 작은 크기를 받습니다. 작은 것이 없으면 원래 주소로 다시 시도합니다.
const smallPhoto = u => /nasa\.gov\/wp-content\//.test(u) ? u.split('?')[0] + '?w=320' : u.replace(/~(medium|large)\./, '~small.');
// 사진이 오기 전이나 열리지 않을 때는 직접 만든 주제 그림이 보입니다.
const newsPic = (n, lang, small) => {
  if (!n.photo?.url) return topicArt(n.topic);
  const src = small ? smallPhoto(n.photo.url) : n.photo.url;
  return `<span class="pic-box">${topicArt(n.topic)}<img class="news-photo" src="${esc(src)}" ${src !== n.photo.url ? `data-full="${esc(n.photo.url)}"` : ''} alt="${esc(photoAlt(n, lang))}" ${small ? 'loading="lazy"' : ''} referrerpolicy="no-referrer" decoding="async"></span>`;
};
document.addEventListener('load', e => { if (e.target.matches?.('img.news-photo')) e.target.classList.add('loaded'); }, true);
document.addEventListener('error', e => {
  const img = e.target;
  if (!img.matches?.('img.news-photo')) return;
  if (img.dataset.full) { img.src = img.dataset.full; delete img.dataset.full; return; }
  img.closest('figure, a')?.querySelector('.credit')?.remove();
  img.remove();
}, true);

// 틀렸을 때 다시 읽어 볼 문장: 질문과 정답에 겹치는 글자가 가장 많은 문장을 고릅니다.
const pairs = s => { const t = String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); return new Set(Array.from({ length: Math.max(0, t.length - 1) }, (_, i) => t.slice(i, i + 2))); };
function hintFor(sentences, question, answer) {
  const q = pairs(question), a = pairs(answer);
  const score = s => [...pairs(s)].reduce((sum, p) => sum + (a.has(p) ? 3 : 0) + (q.has(p) ? 1 : 0), 0);
  return sentences.reduce((best, s) => score(s) > score(best) ? s : best, sentences[0]);
}
const hintBox = s => `<span class="clue">${T('힌트! 이 문장을 다시 들어 봐요', 'Hint! Listen to this again')}<br><b>${esc(s)}</b></span>`;
const listen = (attrs, label) => `<button type="button" class="listen" ${attrs} aria-label="${label}">${ARV.ICON.speaker}</button>`;
const optionCard = (o, i, attrs) => `<button type="button" class="option" ${attrs}><i aria-hidden="true">${i + 1}</i><span>${esc(o)}</span></button>`;
const newsDate = (d, lang) => d ? new Date(d + 'T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-US' : 'ko-KR', { year: 'numeric', month: lang === 'en' ? 'short' : 'long', day: 'numeric', timeZone: 'UTC' }) : '';
const credit = n => n.photo?.url ? `<span class="credit">${T('사진', 'Photo')}: ${esc(n.photo.credit)}</span>` : '';

// 원문 링크는 보호자가 곱셈 문제를 풀어야 열립니다. 누를 때마다 새로 묻습니다.
function askParent(url) {
  if (!/^https?:\/\//.test(url)) return;
  let a, b;
  const d = popup(`<h1>${T('보호자 확인', 'Grown-ups only')}</h1><p>${T('원문은 어른과 함께 봐요. 답을 입력해 주세요.', 'Ask a grown-up. Type the answer.')}</p>
    <form><output class="ask"></output><input inputmode="numeric" autocomplete="off" aria-label="${T('답', 'Answer')}" required><button class="on">${T('확인', 'Check')}</button></form>
    <p role="status"></p><button type="button" class="shut">${T('닫기', 'Close')}</button>`, T('보호자 확인', 'Grown-ups only'));
  const q = s => d.querySelector(s);
  const ask = () => { a = 12 + Math.floor(Math.random() * 8); b = 6 + Math.floor(Math.random() * 4); q('output').textContent = `${a} × ${b} = ?`; q('input').value = ''; };
  ask();
  q('input').focus();
  q('.shut').onclick = () => d.close();
  q('form').onsubmit = e => {
    e.preventDefault();
    if (Number(q('input').value) !== a * b) { q('[role=status]').textContent = T('답이 달라요. 새 문제를 풀어 주세요.', 'Not quite. Try this one.'); ask(); return; }
    q('form').outerHTML = `<a class="btn on go" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${T('원문 열기', 'Open the article')} ↗</a>`;
    q('[role=status]').textContent = T('새 창에서 열려요.', 'It opens in a new window.');
    q('.go').focus();
  };
}

// 관리자 화면은 보호자 확인 뒤에 엽니다. 비밀번호 로그인은 관리자 화면에서 합니다.
document.getElementById('adminLink')?.addEventListener('click', e => {
  e.preventDefault();
  const a = 12 + Math.floor(Math.random() * 8), b = 6 + Math.floor(Math.random() * 4);
  const d = popup(`<h1>${T('보호자 확인', 'Grown-ups only')}</h1><form><output class="ask">${a} × ${b} = ?</output><input inputmode="numeric" autocomplete="off" aria-label="${T('답', 'Answer')}" required><button class="on">${T('확인', 'Check')}</button></form><p role="status"></p><button type="button" class="shut">${T('닫기', 'Close')}</button>`, T('보호자 확인', 'Grown-ups only'));
  d.querySelector('.shut').onclick = () => d.close();
  d.querySelector('form').onsubmit = ev => {
    ev.preventDefault();
    if (Number(d.querySelector('input').value) !== a * b) { d.querySelector('[role=status]').textContent = T('답이 달라요.', 'Not quite.'); return; }
    location.href = '/admin';
  };
});

const newsCard = n => `<a class="news-card ${newsDone(n.id) ? 'is-done' : ''}" href="#today/${esc(n.id)}">${newsPic(n, who, true)}<span><span class="badge">${T(n.topic, TOPIC_EN[n.topic] || n.topic)}</span><b>${esc(n[who].title)}</b><small>${newsDone(n.id) ? STAMP('mini') + T(' 도장 받음', 'Stamp earned') : T('듣고 도장 받기', 'Listen and win a stamp')}</small>${credit(n)}</span></a>`;

// 첫 화면에는 내 단계의 옛날 동화를 날마다 바꿔 세 편 보여줍니다.
function tales(n) {
  const all = window.STORIES.filter(l => l.lang === who && l.band === myBand()), day = Math.floor((Date.now() + 9 * 3600e3) / 86400e3);
  return Array.from({ length: Math.min(n, all.length) }, (_, i) => card(all[(day * n + i) % all.length], myStamps())).join('');
}
const taleBlock = () => `<h2>📚 ${T('옛날 동화', 'Old tales')}</h2>${tales(3)}<div class="row end"><a class="btn" href="#stories">${T('동화 더 보기', 'More stories')}</a></div>`;
async function newsSection(box, limit) {
  // 첫 화면은 뉴스와 동화를 좌우로 놓습니다.
  const wrap = news => limit >= 30 ? news + taleBlock() : `<div class="two-col"><section>${news}</section><section>${taleBlock()}</section></div>`;
  const head = t => `<h2>📰 ${t}</h2>`;
  box.innerHTML = wrap(`${head(T('중요한 뉴스', 'Top news'))}<div class="state" role="status"><span class="spinner" aria-hidden="true"></span>${T('뉴스를 가져오는 중이에요', 'Loading news')}</div>`);
  let items;
  try { items = await fetchNews(); } catch {
    if (!box.isConnected) return;
    box.innerHTML = wrap(`${head(T('중요한 뉴스', 'Top news'))}<div class="state" role="alert">${T('뉴스를 불러오지 못했어요.', 'Could not load the news.')}<button type="button" class="retry">${T('다시 시도', 'Try again')}</button></div>`);
    box.querySelector('.retry').onclick = () => newsSection(box, limit);
    return;
  }
  if (!box.isConnected) return;
  // 뉴스 목록(#news)은 지난 글까지 모두 보여주고 주제로 고릅니다. 하루 한 편이라 오늘 글만 두면 한 장뿐입니다.
  if (limit >= 30 && items.length) {
    const topics = Object.keys(TOPIC_EN).filter(t => items.some(n => n.topic === t));
    const show = pick => {
      box.innerHTML = `${head(T('뉴스 모음', 'All news'))}<div class="row topics" role="group" aria-label="${T('주제 고르기', 'Choose a topic')}">${['', ...topics].map(t => `<button type="button" class="btn${t === pick ? ' on' : ''}" aria-pressed="${t === pick}" data-t="${esc(t)}">${t ? T(t, TOPIC_EN[t]) : T('전체', 'All')}</button>`).join('')}</div>${items.filter(n => !pick || n.topic === pick).slice(0, limit).map(newsCard).join('')}${taleBlock()}`;
      box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { show(b.dataset.t); box.querySelector('.topics .on').focus(); });
    };
    show('');
    return;
  }
  const news = !items.length ? `${head(T('중요한 뉴스', 'Top news'))}<p class="state">${T('아직 새 뉴스가 없어요.', 'No news yet.')}</p>`
    : `${head(T('중요한 뉴스', 'Top news'))}${items.slice(0, limit).map(newsCard).join('')}${limit < items.length ? `<div class="row end"><a class="btn" href="#news">${T('뉴스 더 보기', 'More news')}</a></div>` : ''}`;
  box.innerHTML = wrap(news);
}
function newsList() {
  app.innerHTML = `<h1>${T('뉴스', 'News')}</h1><div id="box"></div>`;
  newsSection(document.getElementById('box'), 30);
}

function todayPage(id) {
  app.innerHTML = `<div class="state" role="status"><span class="spinner" aria-hidden="true"></span>${T('불러오는 중이에요', 'Loading')}</div>`;
  const ticket = location.hash;
  fetchNews().then(items => {
    if (location.hash !== ticket) return;
    const n = items.find(x => x.id === id);
    if (!n) { app.innerHTML = `<div class="state">${T('이 뉴스는 지금 볼 수 없어요.', 'This story is not available.')}<a class="btn" href="#news">${T('다른 뉴스 보기', 'Other news')}</a></div>`; return; }
    newsReader(n, who, myBand(), false);
  }).catch(() => {
    if (location.hash !== ticket) return;
    app.innerHTML = `<div class="state" role="alert">${T('뉴스를 불러오지 못했어요.', 'Could not load the news.')}<button type="button" class="retry">${T('다시 시도', 'Try again')}</button></div>`;
    app.querySelector('.retry').onclick = () => todayPage(id);
  });
}
// 관리자 화면의 미리보기. 도장과 기록은 남기지 않습니다.
function previewPage() {
  const p = store.get('preview', null);
  if (!p) { app.innerHTML = `<div class="state">${T('미리볼 글이 없어요.', 'Nothing to preview.')}</div>`; return; }
  who = p.lang;
  newsReader(p.item, p.lang, bandOf(p.age), true);
}

function newsReader(n, lang, band, preview) {
  let l = n[lang][textLevel(band)];
  const steps = [T('읽기', 'Read'), T('낱말', 'Words'), T('퀴즈', 'Quiz'), T('도장', 'Stamp')];
  let step = 0, quiz = 0, rate = 0.92, playing = false;
  const $ = i => document.getElementById(i);
  const bar = () => `<ol class="steps">${steps.map((s, i) => `<li ${i === step ? 'aria-current="step"' : ''} class="${i < step ? 'done' : ''}"><i>${i < step ? '✓' : i + 1}</i>${s}</li>`).join('')}</ol>`;
  const playLabel = on => on ? `${ARV.ICON.stop} ${T('멈춤', 'Stop')}` : `${ARV.ICON.play} ${T('듣기', 'Listen')}`;
  const stop = () => { playing = false; hush(); if ($('play')) $('play').innerHTML = playLabel(false); app.querySelectorAll('.now').forEach(s => s.classList.remove('now')); };
  const go = i => { stop(); step = i; draw(); scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true }); };
  const speak = i => {
    const spans = app.querySelectorAll('.sentence');
    spans.forEach((s, k) => s.classList.toggle('now', k === i));
    if (!playing || i >= spans.length) return stop();
    say(l.s[i], lang, rate, () => playing && speak(i + 1));
  };
  // 이전·다음은 화면 아래 같은 자리에 둡니다.
  const nav = (next, label) => `<div class="pager">${step ? `<button type="button" id="prev" class="step">${ARV.ICON.left} ${T('이전', 'Back')}</button>` : '<span></span>'}${next === null ? '<span></span>' : `<button type="button" class="step next" id="nextStep">${label} ${ARV.ICON.right}</button>`}</div>`;
  const draw = () => {
    let body = '';
    if (step === 0) body = `${bandTabs(band)}${band === 'A' || band === 'D' ? `<p class="fine">${band === 'A' ? T('아기 단계는 쉬운 글을 어른과 함께 들어요.', 'Listen to the easy text with a grown-up.') : T('고학년 단계는 긴 글을 읽어요.', 'Seniors read the long text.')}</p>` : ''}<div class="news-read"><figure class="hero">${newsPic(n, lang)}${credit(n)}</figure><div><h1 tabindex="-1">${esc(n[lang].title)}</h1>
      <div class="row"><button type="button" id="play" class="play">${playLabel(false)}</button><button type="button" id="slow" aria-pressed="${rate < 0.9}" class="${rate < 0.9 ? 'on' : ''}">${ARV.ICON.turtle} ${T('천천히', 'Slow')}</button></div>
      <div class="card">${l.s.map(s => `<span class="sentence">${esc(s)}</span> `).join('')}</div>
      <p class="fine">${T('출처', 'Source')}: ${esc(n.source)}${n.date ? ` · ${newsDate(n.date, lang)}` : ''}<br>${T('원문을 바탕으로 아르볼이 쉽게 다시 썼어요.', 'Rewritten in easy words by Arvoel.')}</p>${n.url ? `<div class="row" style="justify-content:center"><button type="button" id="origin">${ARV.ICON.lock} ${T('원문 보기', 'Original article')}</button></div>` : ''}</div></div>${nav(1, T('낱말 보기', 'Words'))}`;
    else if (step === 1) body = `<h1 tabindex="-1">${T('오늘의 낱말 3개', 'Three new words')}</h1>${l.w.map(([w, m], i) => `<div class="card word-card"><b>${esc(w)}</b><span>${esc(m)}</span><div class="row">${listen(`data-say="${i}"`, T('듣기', 'Listen'))}<button type="button" data-keep="${i}">${ARV.ICON.plus} ${T('담기', 'Save')}</button></div></div>`).join('')}${nav(2, T('퀴즈 풀기', 'Quiz'))}`;
    else if (step === 2) {
      const q = l.q[quiz];
      body = `<h1 tabindex="-1">${T('퀴즈', 'Quiz')} ${quiz + 1} / ${l.q.length}</h1><div class="card"><div class="askline">${listen('id="hearQ"', T('들려줘', 'Read it to me'))}<div class="ask">${esc(q.q)}</div></div>${q.o.map((o, i) => optionCard(o, i, `data-n="${i}"`)).join('')}</div><p id="result" role="status"></p>${nav(null)}`;
    } else body = `<div class="card done-card"><div class="big-star" aria-hidden="true">${STAMP('big')}</div><h1 tabindex="-1">${T('다 읽었어요!', 'You did it!')}</h1><p id="got" role="status"></p><div class="row" style="justify-content:center"><a class="btn on" href="#news">${T('다른 뉴스', 'More news')}</a><a class="btn" href="#home">${T('키즈홈', 'Kids home')}</a></div></div>`;
    app.innerHTML = bar() + body;
    if ($('prev')) $('prev').onclick = () => go(step - 1);
    if ($('nextStep')) $('nextStep').onclick = () => go(step + 1);
    if (step === 0) {
      app.querySelector('.bands').onclick = e => { const b = e.target.closest('[data-band]'); if (b) { stop(); band = b.dataset.band; l = n[lang][textLevel(band)]; quiz = 0; draw(); } };
      $('play').onclick = () => {
        if (playing) return stop();
        if (!window.speechSynthesis) return;
        playing = true; $('play').innerHTML = playLabel(true); speak(0);
      };
      if ($('origin')) $('origin').onclick = () => { stop(); askParent(n.url); };
      $('slow').onclick = () => { rate = rate === 0.92 ? 0.65 : 0.92; $('slow').classList.toggle('on', rate < 0.9); $('slow').setAttribute('aria-pressed', rate < 0.9); stop(); };
    }
    if (step === 1) {
      app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(l.w[b.dataset.say][0], lang));
      app.querySelectorAll('[data-keep]').forEach(b => b.onclick = () => {
        const i = b.dataset.keep, word = l.w[i][0], list = store.get('words', []);
        if (!preview && !list.some(x => x.word === word)) store.set('words', [...list, { word, meaning: n.ko[textLevel(band)].w[i]?.[1] || l.w[i][1], meaningEn: n.en[textLevel(band)].w[i]?.[1] || l.w[i][1], lang }]);
        b.innerHTML = `📒 ${T('담았어요', 'Saved')}`;
      });
    }
    if (step === 2) {
      const q = l.q[quiz];
      $('hearQ').onclick = () => say(`${q.q} ${q.o.join(', ')}`, lang, 0.85);
      app.querySelectorAll('.option').forEach(b => b.onclick = () => {
        const right = Number(b.dataset.n) === q.a;
        b.classList.add(right ? 'right' : 'wrong');
        effect(right ? 'good' : 'bad');
        if (!right) {
          b.disabled = true;
          const clue = hintFor(l.s, q.q, q.o[q.a]);
          $('result').innerHTML = `✗ ${T('다시 골라 볼까요?', 'Try another one.')}${hintBox(clue)}`;
          say(clue, lang, 0.85);
          $('result').querySelector('.clue').scrollIntoView({ block: 'nearest' });
          return;
        }
        app.querySelectorAll('.option').forEach(x => x.disabled = true);
        $('result').textContent = T('○ 정답이에요!', '○ Correct!');
        timer = setTimeout(() => { if (++quiz < l.q.length) draw(); else go(3); }, 900);
      });
    }
    if (step === 3) {
      const fresh = !preview && addStamp('news-' + n.id, 'news', n[lang].title);
      $('got').textContent = preview ? T('미리보기라 도장은 남기지 않아요.', 'Preview: no stamp is saved.') : fresh ? T('도장을 받았어요.', 'You got a stamp.') : T('이 뉴스의 도장은 이미 있어요.', 'You already have this stamp.');
    }
  };
  draw();
}

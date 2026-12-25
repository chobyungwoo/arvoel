const C = window.CONTENT;
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('kids-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kids-' + k, JSON.stringify(v)); } catch {} }
};
let timer;

// 첫 화면에서 고르는 아이: 'ko' 한국 아이(기본), 'en' 영어권 아이
const child = (hair, shirt, style) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 64Q12 46 32 46T54 64Z" fill="${shirt}"/>${style === 'b' ? `<circle cx="17" cy="24" r="10" fill="${hair}"/><circle cx="47" cy="24" r="10" fill="${hair}"/><circle cx="32" cy="14" r="12" fill="${hair}"/>` : `<circle cx="32" cy="26" r="22" fill="${hair}"/>`}<circle cx="32" cy="30" r="17" fill="#ffd9b8"/><path d="M15 26Q22 10 36 14Q46 18 49 26Q40 24 34 19Q27 26 15 26Z" fill="${hair}"/><circle cx="26" cy="31" r="2.6" fill="#1d2150"/><circle cx="39" cy="31" r="2.6" fill="#1d2150"/><path d="M26 38Q32 44 39 38" stroke="#1d2150" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const art = body => `<svg viewBox="0 0 80 80" aria-hidden="true" stroke="#1d2150" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const paper = letter => art(`<rect x="10" y="14" width="56" height="54" rx="6" fill="#fff"/><text x="28" y="44" font-size="26" font-weight="700" stroke="none" fill="#1d2150" text-anchor="middle">${letter}</text><path d="M46 26h12M46 36h12M18 52h40M18 60h28" fill="none"/><path d="M56 56l18-6v14l-18-6z" fill="#ffd23f"/>`);
const ICONS = {
  ko: paper('가'), en: paper('A'),
  typing: art(`<rect x="6" y="24" width="68" height="40" rx="8" fill="#fff"/><path d="M16 35h2M28 35h2M40 35h2M52 35h2M63 35h2M22 45h2M34 45h2M46 45h2M58 45h2M24 55h32" stroke-width="5" fill="none"/><path d="M40 24q0-12 14-14" fill="none"/>`),
  books: art(`<path d="M40 22Q26 12 8 16v46q18-4 32 6z" fill="#fff"/><path d="M40 22q14-10 32-6v46q-18-4-32 6z" fill="#fff3a8"/><path d="M16 28q9-1 16 3M16 40q9-1 16 3M48 31q7-4 16-3" fill="none"/>`),
  words: art(`<rect x="16" y="10" width="48" height="60" rx="8" fill="#fff"/><path d="M26 10v60" fill="none"/><path d="M45 24l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#ff9f68"/>`),
  quiz: art(`<circle cx="40" cy="40" r="32" fill="#fff"/><path d="M29 31q1-12 12-11t10 10q-1 7-8 10-3 2-3 8" fill="none" stroke-width="7"/><circle cx="40" cy="60" r="3" fill="#1d2150"/>`)
};
// 영문 뉴스에서 넘어오면(?who=en) 영어권 아이로 시작합니다.
if (new URLSearchParams(location.search).get('who') === 'en') store.set('who', 'en');
let who = new URLSearchParams(location.search).get('who') === 'en' ? 'en' : store.get('who', 'ko');
// 주소의 표시는 한 번만 쓰고 지웁니다. 그래야 새로고침해도 직접 고른 선택이 유지됩니다.
if (location.search) history.replaceState(null, '', location.pathname + location.hash);
const T = (ko, en) => who === 'en' ? en : ko;

function chrome() {
  const news = document.getElementById('newsHome');
  news.href = T('/?lang=ko', '/en/');
  news.textContent = T('📰 뉴스홈', '📰 News');
  document.documentElement.lang = who;
  document.querySelectorAll('nav a').forEach(a => { a.dataset.ko ||= a.textContent; a.textContent = who === 'en' ? a.dataset.en : a.dataset.ko; });
}

// 읽어주기
// 멈춘 뒤에 늦게 오는 '읽기 끝' 신호는 번호를 비교해 무시합니다.
let speech = 0;
function hush() {
  speech++;
  window.speechSynthesis?.cancel();
}
function say(text, lang, rate, onend) {
  if (!window.speechSynthesis) return false;
  hush();
  const id = speech;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
  u.rate = rate || 0.95;
  if (onend) u.onend = () => id === speech && onend();
  speechSynthesis.speak(u);
  return true;
}

function stamps() {
  document.getElementById('stamp').textContent = T(`★ 도장 ${store.get('stamps', []).length}개`, `★ Stamps ${store.get('stamps', []).length}`);
}

// 홈: 친구들이 차례로 기능을 알려줍니다.
const GUIDE = [
  { go: '#news', x: '15%', ko: ['나는 공룡이야! 뉴스 글을 듣고 읽어 봐. 모르는 낱말은 콕 눌러!', '뉴스 읽으러 가기'], en: ["I'm Dino! Listen and read the news. Tap a word you don't know!", 'Read the news'] },
  { go: '#typing', x: '48%', ko: ['삐리빅! 나는 로봇. 한글과 영어 타자를 같이 연습하자.', '타자 치러 가기'], en: ["Beep beep! I'm Robot. Let's practice typing Korean and English.", 'Start typing'] },
  { go: '#books', x: '81%', ko: ['안녕, 나는 공주야. 새로 나온 책을 함께 골라 볼래?', '책 보러 가기'], en: ["Hi, I'm Princess. Shall we pick a new book together?", 'See books'] }
];
function home() {
  const newsKo = `<a href="#read/ko1" style="background:#ff9f68">${ICONS.ko}${T('한국어 뉴스', 'Korean News')}<small>${T('듣고 읽어요', 'Learn Korean')}</small></a>`;
  const newsEn = `<a href="#read/en1" style="background:#c7a6ff">${ICONS.en}English News<small>${T('영어를 배워요', 'Listen and read')}</small></a>`;
  app.innerHTML = `<div class="who" role="group" aria-label="${T('누가 배우나요?', 'Who is learning?')}">
  <button data-who="ko" aria-pressed="${who === 'ko'}">${child('#2b2233', '#ff9f68')}<span>안녕!<br>한국 아이</span></button>
  <button data-who="en" aria-pressed="${who === 'en'}">${child('#a0622d', '#5aa9ff', 'b')}<span>Hello!<br>English kid</span></button></div>
  <div class="stage"><div class="bubble" id="bubble" aria-live="polite"></div><div class="friends" id="cast"></div></div>
  <div class="row" style="justify-content:center"><button id="hear">🔊 ${T('들려줘', 'Listen')}</button><a id="go"><button class="on" tabindex="-1"></button></a></div>
  <div class="tiles">
  ${newsKo}${newsEn}
  <a href="#typing" style="background:#6fe0a0">${ICONS.typing}${T('타자연습', 'Typing')}<small>${T('한글 · 영어', 'Korean · English')}</small></a>
  <a href="#books" style="background:#ff9ccb">${ICONS.books}${T('새로 나온 책', 'New Books')}<small>${T('같이 골라봐요', "Let's choose")}</small></a>
  <a href="#words" style="background:#ffd23f">${ICONS.words}${T('내 단어장', 'My Words')}<small>${T('모은 낱말 보기', 'Saved words')}</small></a>
  <a href="#news" style="background:#8fd3ff">${ICONS.quiz}${T('퀴즈', 'Quiz')}<small>${T('읽고 도장 받기', 'Win a stamp')}</small></a></div>`;
  app.querySelector('.who').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    who = b.dataset.who;
    store.set('who', who);
    route();
  };
  const cast = document.getElementById('cast');
  cast.append(document.getElementById('friends').content.cloneNode(true));
  if (who === 'en') cast.querySelectorAll('span').forEach((n, i) => n.textContent = ['Dino', 'Robot', 'Princess'][i]);
  let now = 0;
  const show = (i, talk) => {
    now = i;
    const g = GUIDE[i], bubble = document.getElementById('bubble');
    bubble.textContent = g[who][0];
    bubble.style.setProperty('--x', g.x);
    const go = document.getElementById('go');
    go.href = g.go;
    go.firstChild.textContent = g[who][1];
    cast.querySelectorAll('button').forEach((b, n) => b.classList.toggle('talk', talk && n === i));
  };
  show(0);
  cast.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    clearInterval(timer);
    b.classList.remove('talk');
    void b.offsetWidth;
    show(Number(b.dataset.i), true);
    say(GUIDE[now][who][0], who);
  };
  document.getElementById('hear').onclick = () => {
    clearInterval(timer);
    show(now, true);
    if (!say(GUIDE[now][who][0], who)) document.getElementById('bubble').textContent = T('이 브라우저는 읽어주기를 지원하지 않아요.', 'This browser cannot read aloud.');
  };
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show((now + 1) % 3, true), 5000);
}

function news() {
  const done = store.get('stamps', []);
  app.innerHTML = `<h1>${T('무엇을 읽을까?', 'What shall we read?')}</h1>` + C.lessons.map(l => `<a href="#read/${esc(l.id)}"><div class="card">
    <span class="badge">${l.lang === 'en' ? 'English' : '한국어'}</span> ${l.sample ? `<span class="badge">${T('연습용 예시', 'Practice sample')}</span>` : ''}
    <div style="font-size:23px">${esc(l.title)}</div>${who === 'en' && l.titleEn ? `<div>${esc(l.titleEn)}</div>` : ''}${done.includes(l.id) ? T('★ 도장 받음', '★ Stamp earned') : T('읽고 퀴즈 풀기 →', 'Read and quiz →')}</div></a>`).join('');
}

function read(id) {
  const l = C.lessons.find(x => x.id === id);
  if (!l) return news();
  let level = store.get('level', 'easy'), rate = 0.95, playing = false;
  app.innerHTML = `<h1>${esc(l.title)}</h1>${who === 'en' && l.titleEn ? `<p>${esc(l.titleEn)}</p>` : ''}${l.sample ? `<span class="badge">${T('연습용 예시', 'Practice sample')}</span>` : ''}
  <div class="row"><button id="play" class="on">${T('▶ 듣기', '▶ Listen')}</button><button id="slow">${T('천천히', 'Slow')}</button><button id="level"></button></div>
  <p id="note" role="status"></p><div class="card" id="text"></div><div class="card" id="mean" hidden></div>
  ${l.source ? `<p>${T('출처', 'Source')}: ${esc(l.source)}</p>` : ''}<h2>${T('퀴즈', 'Quiz')}</h2><div id="quiz"></div><p id="result" role="status"></p>`;
  const $ = i => document.getElementById(i);
  const stop = () => { playing = false; hush(); $('play').textContent = T('▶ 듣기', '▶ Listen'); $('text').querySelectorAll('.now').forEach(s => s.classList.remove('now')); };
  const draw = () => {
    $('level').textContent = level === 'easy' ? T('쉬움', 'Easy') : T('보통', 'Normal');
    $('text').innerHTML = l.levels[level].map(s => `<span class="sentence">${esc(s).replace(/([A-Za-z가-힣]+)([.,!?]?)/g, (m, w, mark) => {
      const key = Object.keys(l.words).find(k => l.lang === 'en' ? w.toLowerCase() === k : w.startsWith(k));
      return key ? `<span class="word-wrap"><button class="word" data-w="${esc(key)}">${w}</button>${mark}</span>` : m;
    })}</span> `).join('');
  };
  const speak = i => {
    const spans = $('text').querySelectorAll('.sentence');
    spans.forEach((s, n) => s.classList.toggle('now', n === i));
    if (!playing || i >= spans.length) return stop();
    say(l.levels[level][i], l.lang, rate, () => playing && speak(i + 1));
  };
  draw();
  $('play').onclick = () => {
    if (playing) return stop();
    if (!window.speechSynthesis) return $('note').textContent = T('이 브라우저는 읽어주기를 지원하지 않아요. 크롬이나 사파리에서 열어 주세요.', 'This browser cannot read aloud. Try Chrome or Safari.');
    playing = true; $('play').textContent = T('■ 멈춤', '■ Stop'); speak(0);
  };
  $('slow').onclick = () => { rate = rate === 0.95 ? 0.65 : 0.95; $('slow').classList.toggle('on', rate < 0.9); stop(); };
  $('level').onclick = () => { stop(); level = level === 'easy' ? 'normal' : 'easy'; store.set('level', level); draw(); };
  $('text').onclick = e => {
    const w = e.target.closest('.word');
    if (!w) return;
    const key = w.dataset.w, [ko, example, en] = l.words[key], meaning = T(ko, en);
    $('mean').hidden = false;
    $('mean').innerHTML = `<b>${esc(key)}</b> · ${esc(meaning)}<br>${esc(example)}<br><button id="keep">${T('단어장에 담기', 'Save word')}</button>`;
    $('keep').onclick = () => {
      const list = store.get('words', []);
      if (!list.some(x => x.word === key)) store.set('words', [...list, { word: key, meaning: ko, meaningEn: en, lang: l.lang }]);
      $('keep').textContent = T('담았어요 ★', 'Saved ★');
    };
  };
  const solved = new Set();
  $('quiz').innerHTML = l.quiz.map((q, i) => `<div class="card">${i + 1}. ${esc(who === 'en' && q.qEn || q.q)}${(who === 'en' && q.optionsEn || q.options).map((o, n) => `<button class="option" data-q="${i}" data-n="${n}">${esc(o)}</button>`).join('')}</div>`).join('');
  $('quiz').onclick = e => {
    const b = e.target.closest('.option');
    if (!b) return;
    const q = Number(b.dataset.q), right = Number(b.dataset.n) === l.quiz[q].answer;
    b.classList.add(right ? 'right' : 'wrong');
    if (right) solved.add(q);
    $('result').textContent = right ? T('정답이에요!', 'Correct!') : T('한 번 더 생각해 볼까요?', 'Try once more.');
    if (solved.size === l.quiz.length) {
      const done = store.get('stamps', []);
      if (!done.includes(l.id)) store.set('stamps', [...done, l.id]);
      stamps();
      $('result').textContent = T('모두 맞혔어요! ★ 도장을 받았어요.', 'All correct! ★ You got a stamp.');
    }
  };
}

function words() {
  const list = store.get('words', []);
  app.innerHTML = `<h1>${T('내 단어장', 'My Words')}</h1>` + (list.length ? list.map((w, i) => `<div class="card"><b>${esc(w.word)}</b> · ${esc(who === 'en' && w.meaningEn || w.meaning)}<div class="row"><button data-say="${i}">🔊 ${T('듣기', 'Listen')}</button><button data-del="${i}">${T('지우기', 'Delete')}</button></div></div>`).join('') : `<div class="card">${T('아직 담은 낱말이 없어요. 글에서 점선이 있는 낱말을 눌러 보세요.', 'No words yet. Tap a dotted word in a story.')}</div>`);
  app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(list[b.dataset.say].word, list[b.dataset.say].lang));
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { list.splice(b.dataset.del, 1); store.set('words', list); words(); });
}

// 타자연습: 한글은 자모로 풀어서 타수와 정확도를 셉니다.
const strokes = s => s.normalize('NFD').length;
function typing() {
  let lang = 'ko', kind = 'word', index = 0, start = 0, total = 0, right = 0, done = 0;
  app.innerHTML = `<h1>${T('타자연습', 'Typing')}</h1>
  <div class="row" id="lang"><button data-v="ko">한글</button><button data-v="en">English</button></div>
  <div class="row" id="kind"><button data-v="word">${T('낱말', 'Words')}</button><button data-v="line">${T('짧은 문장', 'Sentences')}</button></div>
  <div class="card"><div class="target" id="target"></div></div>
  <form id="form"><p><label for="typed">${T('따라 쓰고 Enter(완료)를 눌러요', 'Type it, then press Enter')}</label></p><input id="typed" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
  <div class="row" style="justify-content:center"><button class="on">${T('확인', 'Check')}</button></div></form>
  <p id="msg" role="status">${T('천천히 써도 괜찮아요.', 'Take your time.')}</p>
  <div class="stats"><div>${T('맞힌 개수', 'Correct')}<b id="count">0</b></div><div>${T('분당 타수', 'Keys / min')}<b id="speed">-</b></div><div>${T('정확도', 'Accuracy')}<b id="acc">-</b></div></div>`;
  const $ = i => document.getElementById(i);
  const target = () => C.typing[lang][kind][index % C.typing[lang][kind].length];
  const paint = () => {
    const typed = $('typed').value;
    // 마지막 글자는 아직 조합 중일 수 있어 빨갛게 표시하지 않습니다.
    $('target').innerHTML = [...target()].map((c, i) => `<span class="${typed[i] === c ? 'ok' : i < typed.length - 1 ? 'bad' : ''}">${esc(c)}</span>`).join('');
  };
  const reset = () => {
    $('typed').value = ''; start = 0;
    for (const [row, v] of [['lang', lang], ['kind', kind]]) $(row).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    paint();
  };
  $('lang').onclick = e => { if (e.target.dataset.v) { lang = e.target.dataset.v; index = 0; reset(); } };
  $('kind').onclick = e => { if (e.target.dataset.v) { kind = e.target.dataset.v; index = 0; reset(); } };
  $('typed').oninput = () => { start ||= Date.now(); paint(); };
  $('form').onsubmit = e => {
    e.preventDefault();
    const typed = $('typed').value.trim(), goal = target();
    if (!typed) return;
    const a = typed.normalize('NFD'), b = goal.normalize('NFD');
    total += Math.max(a.length, b.length);
    right += [...b].filter((c, i) => a[i] === c).length;
    $('acc').textContent = Math.round(right / total * 100) + '%';
    if (typed !== goal) { $('msg').textContent = T('조금 달라요. 다시 써 볼까요?', 'Not quite. Try again.'); return; }
    const seconds = (Date.now() - start) / 1000;
    if (start && seconds > 0.3) $('speed').textContent = Math.round(strokes(goal) / seconds * 60);
    $('count').textContent = ++done;
    $('msg').textContent = T('딩동댕! 잘했어요.', 'Great job!');
    index++; reset(); $('typed').focus();
  };
  reset();
}

function books(arg) {
  const wish = store.get('wish', []);
  if (arg !== undefined && C.books[arg]) {
    const b = C.books[arg];
    app.innerHTML = `<p><a href="#books">${T('← 책 목록', '← Books')}</a></p>${b.cover ? `<img src="${esc(b.cover)}" alt="" style="display:block;margin:auto;max-width:200px">` : ''}
    <h1>${esc(b.title)}</h1><p>${esc(b.author)} · ${esc(b.publisher)} · ${esc(b.date)}</p><div class="card"><b>${T('어떤 책일까?', 'About this book')}</b><br>${esc(b.intro)}</div>
    ${b.question ? `<div class="card"><b>${T('읽기 전에 생각해 보기', 'Think before reading')}</b><br>${esc(b.question)}</div>` : ''}
    <div class="row"><button id="wish">${wish.includes(b.title) ? T('★ 담았어요', '★ Saved') : T('읽고 싶어요', 'Want to read')}</button><button id="find">${T('도서관에서 찾기', 'Find in library')}</button></div><p id="msg" role="status"></p>`;
    document.getElementById('wish').onclick = () => { store.set('wish', wish.includes(b.title) ? wish.filter(t => t !== b.title) : [...wish, b.title]); books(arg); };
    document.getElementById('find').onclick = () => document.getElementById('msg').textContent = T(`도서관 검색창에 "${b.title}"을(를) 쓰거나, 사서 선생님께 이 화면을 보여 주세요.`, `Search "${b.title}" at the library, or show this screen to a librarian.`);
    return;
  }
  let grade = '';
  app.innerHTML = `<h1>${T('새로 나온 책', 'New Books')}</h1><div class="row" id="grades">${['', '1-2', '3-4', '5-6'].map(g => `<button data-g="${g}">${g ? T(g.replace('-', '~') + '학년', 'Grade ' + g) : T('전체', 'All')}</button>`).join('')}</div><div id="list"></div>`;
  const draw = () => {
    app.querySelectorAll('#grades button').forEach(b => b.classList.toggle('on', b.dataset.g === grade));
    const list = C.books.map((b, i) => ({ ...b, i })).filter(b => !grade || b.grade === grade);
    document.getElementById('list').innerHTML = list.length ? list.map(b => `<a href="#books/${b.i}"><div class="card"><span class="badge">${esc(b.tag)}</span><div style="font-size:21px">${esc(b.title)}</div>${esc(b.author)} · ${esc(b.date)} ${wish.includes(b.title) ? '★' : ''}</div></a>`).join('') : `<div class="card">👑 ${T('공주가 좋은 책을 고르는 중이에요. 곧 소개할게요!', 'Princess is choosing good books. Coming soon!')}</div>`;
  };
  document.getElementById('grades').onclick = e => { if (e.target.dataset.g !== undefined) { grade = e.target.dataset.g; draw(); } };
  draw();
}

const PAGES = { home, news, read, words, typing, books };
function route() {
  clearInterval(timer);
  hush();
  const [page, arg] = location.hash.slice(1).split('/');
  chrome();
  (PAGES[page] || home)(arg);
  const tab = { read: 'news', words: 'home' }[page] || (PAGES[page] ? page : 'home');
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + tab));
  stamps();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
route();

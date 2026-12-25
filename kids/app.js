const C = window.CONTENT;
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('kids-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kids-' + k, JSON.stringify(v)); } catch {} }
};
let timer;

// '오늘 뉴스로 만들기'로 만든 글은 이 기기에만 저장합니다.
const made = () => ['ko', 'en'].flatMap(l => store.get('gen-' + l, []));
const lessons = () => [...made(), ...C.lessons];

// 첫 화면에서 고르는 아이: 'ko' 한국 아이(기본), 'en' 영어권 아이
const child = (hair, shirt, style) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 64Q12 46 32 46T54 64Z" fill="${shirt}"/>${style === 'b' ? `<circle cx="17" cy="24" r="10" fill="${hair}"/><circle cx="47" cy="24" r="10" fill="${hair}"/><circle cx="32" cy="14" r="12" fill="${hair}"/>` : `<circle cx="32" cy="26" r="22" fill="${hair}"/>`}<circle cx="32" cy="30" r="17" fill="#ffd9b8"/><path d="M15 26Q22 10 36 14Q46 18 49 26Q40 24 34 19Q27 26 15 26Z" fill="${hair}"/><circle cx="26" cy="31" r="2.6" fill="#1d2150"/><circle cx="39" cy="31" r="2.6" fill="#1d2150"/><path d="M26 38Q32 44 39 38" stroke="#1d2150" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
const art = body => `<svg viewBox="0 0 80 80" aria-hidden="true" stroke="#1d2150" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const paper = letter => art(`<rect x="10" y="14" width="56" height="54" rx="6" fill="#fff"/><text x="28" y="44" font-size="26" font-weight="700" stroke="none" fill="#1d2150" text-anchor="middle">${letter}</text><path d="M46 26h12M46 36h12M18 52h40M18 60h28" fill="none"/><path d="M56 56l18-6v14l-18-6z" fill="#ffd23f"/>`);
const ICONS = {
  math: art(`<rect x="10" y="10" width="60" height="60" rx="12" fill="#fff"/><path d="M22 27h16M30 19v16M48 27h14M23 51l14 14M37 51L23 65M48 53h14M48 62h14" fill="none" stroke-width="5"/>`),
  rest: art(`<path d="M12 52q0-22 22-22t22 22v8H12z" fill="#6fe0a0"/><circle cx="52" cy="28" r="14" fill="#6fe0a0"/><circle cx="56" cy="25" r="2.5" fill="#1d2150"/><path d="M10 68h60M22 30l4-9 6 9" fill="#ff8a3d"/>`),
  ko: paper('가'), en: paper('A'),
  typing: art(`<rect x="6" y="24" width="68" height="40" rx="8" fill="#fff"/><path d="M16 35h2M28 35h2M40 35h2M52 35h2M63 35h2M22 45h2M34 45h2M46 45h2M58 45h2M24 55h32" stroke-width="5" fill="none"/><path d="M40 24q0-12 14-14" fill="none"/>`),
  books: art(`<path d="M40 22Q26 12 8 16v46q18-4 32 6z" fill="#fff"/><path d="M40 22q14-10 32-6v46q-18-4-32 6z" fill="#fff3a8"/><path d="M16 28q9-1 16 3M16 40q9-1 16 3M48 31q7-4 16-3" fill="none"/>`),
  words: art(`<rect x="16" y="10" width="48" height="60" rx="8" fill="#fff"/><path d="M26 10v60" fill="none"/><path d="M45 24l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z" fill="#ff9f68"/>`),
  quiz: art(`<circle cx="40" cy="40" r="32" fill="#fff"/><path d="M29 31q1-12 12-11t10 10q-1 7-8 10-3 2-3 8" fill="none" stroke-width="7"/><circle cx="40" cy="60" r="3" fill="#1d2150"/>`)
};
// 화면 언어: 직접 고른 값이 먼저, 없으면 접속 국가를 따릅니다.
const asked = new URLSearchParams(location.search).get('who');
if (asked === 'en' || asked === 'ko') store.set('who', asked);
const chosenLang = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
let who = asked || store.get('who', null) || chosenLang() || (navigator.language.startsWith('ko') ? 'ko' : 'en');
const undecided = !asked && !store.get('who', null) && !chosenLang();
// 주소의 표시는 한 번만 쓰고 지웁니다.
if (location.search) history.replaceState(null, '', location.pathname + location.hash);
const T = (ko, en) => who === 'en' ? en : ko;

function chrome() {
  const logo = document.getElementById('logo');
  logo.href = T('/?lang=ko', '/en/');
  // 고른 언어가 뉴스홈에도 이어지게 합니다.
  logo.onclick = () => { try { localStorage.setItem('lang', who); } catch {} };
  logo.firstChild.alt = T('아르볼 뉴스홈', 'Arvoel news home');
  document.getElementById('privacy').textContent = T('개인정보 안내', 'Privacy');
  document.title = T('아르볼 어린이 | 읽고, 듣고, 쓰는 놀이터', 'Arvoel Kids | Read, listen and type');
  document.documentElement.lang = who;
  document.getElementById('langs').innerHTML = ARV.toggle(who);
  const me = current(), chip = document.getElementById('me');
  chip.innerHTML = me ? `${ARV.kidFace(me.face)}<span>${esc(me.nick || T('나', 'Me'))} · ${T(me.age + '살', 'age ' + me.age)}</span>` : `<span>${T('프로필 만들기', 'Make profile')}</span>`;
  document.querySelectorAll('nav a').forEach(a => { a.dataset.ko ||= a.textContent; a.textContent = who === 'en' ? a.dataset.en : a.dataset.ko; });
}

// 키즈 프로필: 이 기기에만 저장합니다. 접속 기록에는 캐릭터와 나이만 보냅니다.
const profiles = () => store.get('profiles', []);
const current = () => profiles().find(p => p.id === store.get('cur', '')) || null;
const enter = p => { store.set('cur', p.id); ARV.log({ kind: 'kid', face: p.face, age: p.age }, 'kid-' + p.id); };

function profile(arg) {
  const list = profiles(), adding = arg === 'new' || !list.length;
  if (!adding) {
    app.innerHTML = `<h1>${T('누가 놀러 왔어요?', 'Who is playing?')}</h1><div class="people">${list.map(p => `<div class="card"><button data-in="${p.id}">${ARV.kidFace(p.face)}<b>${esc(p.nick || T('친구', 'Friend'))}</b>${T(p.age + '살', 'Age ' + p.age)}</button><button class="del" data-del="${p.id}">${T('지우기', 'Delete')}</button></div>`).join('')}</div>
      ${list.length < 4 ? `<div class="row" style="justify-content:center"><a href="#profile/new"><button class="on" tabindex="-1">＋ ${T('새 친구', 'New friend')}</button></a></div>` : ''}`;
    app.querySelector('.people').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.in) { enter(list.find(p => p.id === b.dataset.in)); location.hash = '#home'; }
      else if (confirm(T('이 프로필을 지울까요?', 'Delete this profile?'))) { store.set('profiles', list.filter(p => p.id !== b.dataset.del)); chrome(); profile(); }
    };
    return;
  }
  let face = null, age = 6;
  app.innerHTML = `<h1>${T('안녕! 내 캐릭터를 골라요', 'Hi! Pick your character')}</h1>
    <div class="pick">${ARV.KIDS.map((k, i) => `<button data-face="${i}" aria-pressed="false" aria-label="${T(k[0], k[1])}">${ARV.kidFace(i)}<small>${T(k[0], k[1])}</small></button>`).join('')}</div>
    <h2>${T('몇 살이에요?', 'How old are you?')}</h2>
    <div class="age"><button id="up" aria-label="${T('나이 올리기', 'Older')}">▲</button><output id="age" aria-live="polite"></output><button id="down" aria-label="${T('나이 내리기', 'Younger')}">▼</button></div>
    <h2>${T('별명 (이 기기에만 저장)', 'Nickname (stays on this device)')}</h2><input id="nick" maxlength="8" autocomplete="off">
    <div class="row" style="justify-content:center"><button id="ok" class="on" disabled>${T('시작하기', 'Start')}</button></div>
    ${list.length ? '' : `<div class="row" style="justify-content:center"><a href="#home"><button class="del" tabindex="-1">${T('건너뛰기', 'Skip')}</button></a></div>`}
    <p class="fine">${T('접속 시각·캐릭터·나이를 30일 동안 기록해요. 이름은 보내지 않아요.', 'We log visit time, character and age for 30 days. Names are never sent.')} <a href="/privacy.html">${T('개인정보 안내', 'Privacy')}</a></p>`;
  const $ = i => document.getElementById(i);
  const show = () => { $('age').textContent = T(age + '살', age); $('up').disabled = age >= 10; $('down').disabled = age <= 1; };
  app.querySelector('.pick').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    face = Number(b.dataset.face);
    app.querySelectorAll('.pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('ok').disabled = false;
  };
  $('up').onclick = () => { age = Math.min(10, age + 1); show(); };
  $('down').onclick = () => { age = Math.max(1, age - 1); show(); };
  $('ok').onclick = () => {
    const p = { id: Date.now().toString(36), face, age, nick: $('nick').value.trim() };
    store.set('profiles', [...profiles(), p]);
    enter(p);
    if (!current()) store.set('profiles', []);
    location.hash = current() ? '#home' : '#home/guest';
  };
  show();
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
  { go: '#rest', x: '81%', ko: ['안녕, 나는 공주야. 공부한 다음에는 휴식 시간! 공룡과 로봇도 만나 볼래?', '쉬러 가기'], en: ["Hi, I'm Princess. After study, take a break! Come and meet the dinos and robots.", 'Take a break'] }
];
function home() {
  const tile = (href, color, icon, title, small) => `<a href="${href}" style="background:${color}">${icon}${title}<small>${small}</small></a>`;
  app.innerHTML = `<div class="stage"><div class="bubble" id="bubble" aria-live="polite"></div><div class="friends" id="cast"></div></div>
  <div class="row" style="justify-content:center"><button id="hear">🔊 ${T('들려줘', 'Listen')}</button><a id="go"><button class="on" tabindex="-1"></button></a></div>
  <a href="#make" class="make">✨ ${T('오늘 뉴스로 만들기', "Make from today's news")}<small>${T('학습 5개가 새로 생겨요', '5 new lessons')}</small></a>
  <div class="tiles">
  ${tile('#news/ko', '#ff9f68', ICONS.ko, '한글<br>Language Learning', T('한글 읽고 듣기', 'Learn Korean'))}
  ${tile('#news/en', '#c7a6ff', ICONS.en, 'English<br>Language Learning', T('영어 읽고 듣기', 'Learn English'))}
  ${tile('#math', '#8fd3ff', ICONS.math, T('수학', 'Math'), T('내 나이에 맞게', 'For my age'))}
  ${tile('#typing', '#6fe0a0', ICONS.typing, T('타자연습', 'Typing'), T('한글 · 영어', 'Korean · English'))}
  ${tile('#words', '#ffd23f', ICONS.words, T('내 단어장', 'My Words'), T('모은 낱말 보기', 'Saved words'))}
  ${tile('#news', '#fff', ICONS.quiz, T('퀴즈', 'Quiz'), T('읽고 도장 받기', 'Win a stamp'))}
  ${tile('#rest', '#ff9ccb', ICONS.rest, T('휴식', 'Break'), T('공룡 · 공주 · 로봇', 'Dino · Princess · Robot'))}</div>`;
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

function news(only) {
  const done = store.get('stamps', []);
  app.innerHTML = `<h1>${only === 'ko' ? '한글 Language Learning' : only === 'en' ? 'English Language Learning' : T('무엇을 읽을까?', 'What shall we read?')}</h1><a href="#make" class="make">✨ ${T('오늘 뉴스로 만들기', "Make from today's news")}</a>` + lessons().filter(l => !only || l.lang === only).map(l => `<a href="#read/${esc(l.id)}"><div class="card">
    <span class="badge">${l.lang === 'en' ? 'English' : '한국어'}</span> ${l.sample ? `<span class="badge">${T('연습용 예시', 'Practice sample')}</span>` : ''}${l.auto ? `<span class="badge">${T('자동 생성', 'Auto')} ${esc(l.date)}</span>` : ''}
    <div style="font-size:23px">${esc(l.title)}</div>${who === 'en' && l.titleEn ? `<div>${esc(l.titleEn)}</div>` : ''}${done.includes(l.id) ? T('★ 도장 받음', '★ Stamp earned') : T('읽고 퀴즈 풀기 →', 'Read and quiz →')}</div></a>`).join('');
}

function read(id) {
  const l = lessons().find(x => x.id === id);
  if (!l) return news();
  let level = store.get('level', 'easy'), rate = 0.95, playing = false;
  app.innerHTML = `<h1>${esc(l.title)}</h1>${who === 'en' && l.titleEn ? `<p>${esc(l.titleEn)}</p>` : ''}${l.sample ? `<span class="badge">${T('연습용 예시', 'Practice sample')}</span>` : ''}
${l.auto ? `<p>${T('컴퓨터가 자동으로 만든 글과 문제예요. 어른과 함께 읽어요.', 'Made automatically by computer. Read with a grown-up.')}</p>` : ''}
  <div class="row"><button id="play" class="on">${T('▶ 듣기', '▶ Listen')}</button><button id="slow">${T('천천히', 'Slow')}</button><button id="level"></button></div>
  <p id="note" role="status"></p><div class="card" id="text"></div><div class="card" id="mean" hidden></div>
  ${l.source ? `<p>${T('출처', 'Source')}: ${esc(l.source)}${l.date ? ' · ' + esc(l.date) : ''}</p>` : ''}<h2>${T('퀴즈', 'Quiz')}</h2><div id="quiz"></div><p id="result" role="status"></p>`;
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

function make() {
  app.innerHTML = `<h1>✨ ${T('오늘 뉴스로 만들기', "Make from today's news")}</h1>
  <p>${T('최근 소식으로 읽기와 퀴즈를 만들어요.', 'We make reading and quizzes from recent news.')}</p>
  <div class="row"><button data-lang="ko" class="on">${T('한국어 5개 만들기', 'Make 5 in Korean')}</button><button data-lang="en" class="on">${T('영어 5개 만들기', 'Make 5 in English')}</button></div>
  <p id="msg" role="status"></p><div id="list"></div>`;
  const msg = document.getElementById('msg'), box = document.getElementById('list');
  const draw = () => box.innerHTML = made().map(l => `<a href="#read/${esc(l.id)}"><div class="card"><span class="badge">${l.lang === 'en' ? 'English' : '한국어'}</span> <span class="badge">${esc(l.date)}</span><div style="font-size:20px">${esc(l.title)}</div>${T('읽고 퀴즈 풀기 →', 'Read and quiz →')}</div></a>`).join('');
  const buttons = app.querySelectorAll('[data-lang]');
  buttons.forEach(b => b.onclick = async () => {
    const lang = b.dataset.lang;
    buttons.forEach(x => x.disabled = true);
    msg.textContent = T('만드는 중이에요…', 'Making…');
    try {
      const r = await fetch('/api/learn?lang=' + lang);
      const data = await r.json();
      if (data.error === 'NO_KEY') msg.textContent = T('한국어 만들기는 아직 준비 중이에요.', 'Korean lessons are not ready yet.');
      else if (!r.ok) throw new Error();
      else if (!data.items.length) msg.textContent = T('지금은 아이에게 맞는 소식이 없어요. 나중에 다시 눌러 주세요.', 'No suitable news right now. Please try later.');
      else {
        store.set('gen-' + lang, data.items);
        msg.textContent = T(`${data.items.length}개를 만들었어요!`, `Made ${data.items.length} lessons!`);
        // 저장이 막힌 브라우저에서는 알려 줍니다.
        if (!store.get('gen-' + lang, []).length) msg.textContent = T('이 브라우저는 저장이 막혀 있어요. 사파리나 크롬의 일반 창에서 열어 주세요.', 'Storage is blocked. Open in a normal Safari or Chrome window.');
        else draw();
      }
    } catch { msg.textContent = T('만들지 못했어요. 잠시 뒤 다시 눌러 주세요.', 'Could not make lessons. Please try again.'); }
    buttons.forEach(x => x.disabled = false);
  });
  draw();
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
  let lang = who, kind = 'word', index = 0, start = 0, total = 0, right = 0, done = 0;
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

function math() {
  const me = current();
  if (!me) { app.innerHTML = `<h1>${T('수학', 'Math')}</h1><div class="card">${T('나이에 맞는 문제를 내려면 프로필이 필요해요.', 'Make a profile to get questions for your age.')}</div><div class="row"><a href="#profile/new"><button class="on" tabindex="-1">${T('프로필 만들기', 'Make profile')}</button></a></div>`; return; }
  const key = 'math-' + me.id, recent = store.get(key, []), set = MATH.pick(me.age, recent);
  store.set(key, [...recent, ...set.map(q => q.id)].slice(-40));
  let n = 0, right = 0, missed = false;
  const draw = () => {
    const q = set[n];
    app.innerHTML = `<h1>${T('수학', 'Math')} <span class="badge">${T(me.age + '살', 'Age ' + me.age)}</span> <span class="badge">${n + 1} / ${set.length}</span></h1>
      ${me.age <= 3 ? `<p>${T('어른과 함께 풀어요.', 'Solve with a grown-up.')}</p>` : ''}
      <div class="card quiz"><div id="ask">${esc(q.q[who])}</div>${q.show ? `<div class="show">${esc(q.show)}</div>` : ''}<button id="hear">🔊 ${T('들려줘', 'Listen')}</button></div>
      <div class="answers">${q.options.map((o, i) => `<button data-n="${i}">${esc(o[who])}</button>`).join('')}</div><p id="result" role="status"></p>`;
    const ask = () => say(q.q[who].replace('×', T('곱하기', 'times')).replace('÷', T('나누기', 'divided by')).replace('−', T('빼기', 'minus')), who, 0.85);
    document.getElementById('hear').onclick = ask;
    // 어린 나이에는 문제를 자동으로 읽어 줍니다.
    if (me.age <= 5 && store.get('sound', true)) ask();
    app.querySelector('.answers').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const result = document.getElementById('result');
      if (Number(b.dataset.n) !== q.answer) { missed = true; b.classList.add('option', 'wrong'); b.disabled = true; result.textContent = T('힌트: ', 'Hint: ') + q.hint[who]; return; }
      if (!missed) right++;
      missed = false;
      b.classList.add('option', 'right');
      app.querySelectorAll('.answers button').forEach(x => x.disabled = true);
      result.textContent = T('정답이에요! 🎉', 'Correct! 🎉');
      timer = setTimeout(() => ++n < set.length ? draw() : finish(), 900);
    };
  };
  const finish = () => {
    const done = store.get('stamps', []), id = `math-${me.id}-${new Date().toLocaleDateString('sv-SE')}`;
    if (!done.includes(id)) store.set('stamps', [...done, id]);
    stamps();
    app.innerHTML = `<h1>${T('참 잘했어요!', 'Well done!')}</h1><div class="card" style="text-align:center;font-size:24px">${T(`한 번에 맞힌 문제 ${right} / ${set.length}`, `First try: ${right} / ${set.length}`)}<br>★</div><div class="row" style="justify-content:center"><button id="again" class="on">${T('다시 5문제', '5 more')}</button><a href="#rest"><button tabindex="-1">${T('쉬러 가기', 'Take a break')}</button></a></div>`;
    document.getElementById('again').onclick = () => route();
  };
  draw();
}

// 휴식: 3D 장면은 이 화면을 열 때만 불러옵니다.
let leave = null;
const MENU = [['dino', '🦖', ['공룡 나라', 'Dino Land']], ['princess', '👑', ['공주 정원', 'Princess Garden']], ['robot', '🤖', ['로봇 마을', 'Robot Town']]];
async function rest(world) {
  if (!MENU.some(m => m[0] === world)) {
    app.innerHTML = `<h1>${T('어디에서 쉴까요?', 'Where shall we rest?')}</h1><div class="worlds">${MENU.map(([k, icon, name]) => `<a href="#rest/${k}" class="${k}"><span>${icon}</span>${T(...name)}</a>`).join('')}</div>`;
    return;
  }
  const info = MENU.find(m => m[0] === world), ticket = ++visitNo;
  app.innerHTML = `<div class="row"><a href="#rest"><button tabindex="-1">← ${T('다른 곳', 'Back')}</button></a><button id="sound" aria-pressed="${store.get('sound', true)}"></button></div>
    <h1>${info[1]} ${T(...info[2])}</h1><div id="scene"><p>${T('불러오는 중…', 'Loading…')}</p></div>
    <p>${T('친구를 콕 눌러 보세요.', 'Tap a friend.')}</p><div class="card" id="talk" hidden role="status"></div><div class="row" id="names" style="justify-content:center"></div>`;
  const $ = i => document.getElementById(i);
  const sound = () => { const on = store.get('sound', true); $('sound').textContent = on ? T('🔊 소리 켜짐', '🔊 Sound on') : T('🔇 소리 꺼짐', '🔇 Sound off'); $('sound').setAttribute('aria-pressed', on); };
  sound();
  $('sound').onclick = () => { store.set('sound', !store.get('sound', true)); hush(); sound(); };
  let lib, view = null;
  try { lib = await import('/kids/rest.js'); } catch { if (ticket === visitNo) $('scene').innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p>`; return; }
  if (ticket !== visitNo) return;
  const actors = lib.WORLDS[world].actors, i18n = who === 'en' ? 1 : 0;
  const talk = i => {
    hush();
    $('talk').hidden = i < 0;
    if (i < 0) return;
    const [, icon, name, words] = actors[i];
    $('talk').innerHTML = `<b>${icon} ${esc(name[i18n])}</b><br>${esc(words[i18n])}`;
    if (store.get('sound', true)) say(words[i18n], who, 0.9);
  };
  $('names').innerHTML = actors.map((a, i) => `<button data-i="${i}">${a[1]} ${esc(a[2][i18n])}</button>`).join('');
  $('scene').innerHTML = '';
  try { view = lib.start($('scene'), world, talk); }
  catch {
    // 3D를 못 그리는 기기에서는 그림 카드로 보여줍니다.
    $('scene').className = 'flat';
    $('scene').innerHTML = actors.map(a => `<span>${a[1]}</span>`).join('');
  }
  $('names').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (view) { view.select(Number(b.dataset.i)); $('scene').scrollIntoView({ behavior: 'smooth', block: 'start' }); } else talk(Number(b.dataset.i)); };
  const eyes = setTimeout(() => {
    const d = document.createElement('div');
    d.className = 'break';
    d.innerHTML = `<div class="card"><h1>👀 ${T('눈을 쉬어요', 'Rest your eyes')}</h1><p>${T('먼 곳을 20초 동안 바라봐요.', 'Look far away for 20 seconds.')}</p><button class="on">${T('알겠어요', 'OK')}</button></div>`;
    d.querySelector('button').onclick = () => { d.remove(); location.hash = '#home'; };
    app.append(d);
  }, 600000);
  leave = () => { clearTimeout(eyes); view?.dispose(); };
}
let visitNo = 0;

const PAGES = { home, news, read, make, words, typing, math, rest, profile };
function route() {
  clearInterval(timer);
  hush();
  visitNo++;
  leave?.();
  leave = null;
  const [page, arg] = location.hash.slice(1).split('/');
  chrome();
  (PAGES[page] || home)(arg);
  const tab = { read: 'news', make: 'news', words: 'home', profile: 'home' }[page] || (PAGES[page] ? page : 'home');
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + tab));
  stamps();
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
document.getElementById('langs').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  who = b.dataset.lang;
  store.set('who', who);
  try { localStorage.setItem('lang', who); } catch {}
  route();
};
(async () => {
  if (undecided) {
    const c = await ARV.country();
    if (c) who = c === 'KR' ? 'ko' : 'en';
  }
  // 처음 온 아이는 프로필부터 고릅니다. 다시 온 아이는 로그인한 것처럼 바로 시작합니다.
  if (current()) enter(current());
  else if (!location.hash && !ARV.isBot()) history.replaceState(null, '', '#profile');
  route();
})();

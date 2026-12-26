// 물의 도시 지키기: 내려오는 글자·낱말을 쳐서 물 위 도시의 받침을 지킵니다.
// 그림은 이모지와 간단한 도형뿐입니다. app.js 의 T, app, store, effect, esc, myBand, BANDS, typedKey, checkMission, who 를 함께 씁니다.
const W = {
  ko: {
    A: 'ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ',
    B: '거북이 코끼리 무지개 바나나 소나기 자전거 비행기 도서관 놀이터 운동화 강아지 고양이 다람쥐 개구리 잠자리 눈사람 물고기 미끄럼틀 수영장 해바라기',
    C: '우주선 소방차 태극기 세종대왕 박물관 지구본 망원경 현미경 햇빛 별자리 북극곰 돌고래 단풍잎 고슴도치 반딧불이 떡볶이 김밥 줄넘기 징검다리 숨바꼭질',
    D: '민주주의 환경보호 광합성 인공위성 문화유산 생태계 의사소통 지구온난화 재생에너지 독립운동 세계지도 천문학자 고고학자 자원봉사 공정무역 화석연료 태양계 미생물 발효식품 전통놀이'
  },
  en: {
    A: 'a b c d e f g h i j k l m n o p q r s t u v w x y z',
    B: 'tree moon star bird frog milk cake duck ship rain lion bear snow leaf jump happy green tiger water bread',
    C: 'planet rocket garden castle island bridge winter summer orange flower dolphin rainbow library science kitchen elephant umbrella mountain dinosaur butterfly',
    D: 'democracy environment satellite heritage community experiment atmosphere adventure knowledge electricity volunteer discovery telescope pollution recycle continent volcano ancient invention journey'
  }
};
const PACE = { A: [20, 1], B: [15, 2], C: [11, 3], D: [9, 3] }; // [내려오는 시간(초), 한 번에 나오는 수]
const GOAL = 20, POSTS = 5;
const HERO = {
  ar: ['🦖', ['아르', 'Ar'], ['맨 아래 글자를 날려요', 'Blows away the lowest block'], ['크앙! 날려 버렸어!', 'Roar! Blown away!']],
  vo: ['🤖', ['보', 'Vo'], ['5초 동안 느려져요', 'Slows time for 5 seconds'], ['삐리빅! 천천히!', 'Beep! Slow down!']],
  el: ['👸', ['엘', 'El'], ['받침 하나를 고쳐요', 'Repairs one post'], ['반짝! 튼튼해졌어!', 'Sparkle! All strong!']]
};
const CHEER = [['좋아!', 'Yes!'], ['멋져!', 'Great!'], ['최고야!', 'Awesome!'], ['잘했어!', 'Nice one!']];

// 누른 자모 순서로 풉니다. 한글은 조합 중에도 끝부분만 맞으면 되므로, 조합 중인 글자가 오타가 되지 않습니다.
const L = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], V = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], E = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const TWO = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ', ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' };
export const keysOf = s => [...s.normalize('NFC').toLowerCase()].map(c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? L[n / 588 | 0] + V[(n % 588) / 28 | 0] + E[n % 28] : c; }).join('').replace(/./g, c => TWO[c] || c).replace(/\s/g, '');

export function open() {
  let hero = store.get('city-hero', 'ar'), lang = who, band = myBand();
  if (!HERO[hero]) hero = 'ar';
  let blocks = [], posts = POSTS, hits = 0, streak = 0, slow = 0, gap = 0, playing = false, frame = 0, last = 0, recent = [], cheerOff;
  app.innerHTML = `<div class="city"><div class="city-top"><button type="button" data-a="exit">✕ ${T('나가기', 'Exit')}</button><b class="hits"></b><button type="button" data-a="pause">⏸ ${T('멈춤', 'Pause')}</button></div>
    <div class="sky" aria-hidden="true"></div>
    <div class="town"><div class="posts"></div><div class="guard"><i></i><span class="combo"></span></div><p class="cheer" role="status"></p></div>
    <form><input autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="${T('내려오는 글자를 써요', 'Type the falling words')}" placeholder="${T('여기에 써요', 'Type here')}"></form>
    <div class="calm-sheet"></div></div>`;
  const box = app.querySelector('.city'), $ = s => box.querySelector(s), sky = $('.sky'), input = $('input'), sheet = $('.calm-sheet');
  const now = () => W[lang][band].split(' ');
  const say_ = pair => { $('.cheer').textContent = T(...pair); $('.guard').classList.remove('hop'); void $('.guard').offsetWidth; $('.guard').classList.add('hop'); clearTimeout(cheerOff); cheerOff = setTimeout(() => { $('.cheer').textContent = ''; }, 1800); };
  const paint = () => {
    $('.hits').textContent = `${hits} / ${GOAL}`;
    $('.posts').innerHTML = ['🏠', '⛪', '🏰', '🏫', '🏡'].map((h, i) => `<span class="${i < posts ? '' : 'down'}"><i>${h}</i></span>`).join('');
    $('.posts').setAttribute('role', 'img'); $('.posts').setAttribute('aria-label', T(`남은 받침 ${posts}개`, `${posts} posts left`));
    $('.guard i').textContent = HERO[hero][0]; $('.combo').textContent = '👍'.repeat(streak % 5) + '·'.repeat(5 - streak % 5);
  };
  // 휴대폰 자판이 올라오면 보이는 영역에만 맞춰 그려, 글자와 입력창이 함께 보입니다.
  const vv = window.visualViewport;
  const fit = () => { box.style.height = (vv ? vv.height : innerHeight) + 'px'; box.style.top = (vv ? vv.offsetTop : 0) + 'px'; };
  function spawn() {
    const pool = now().filter(x => !recent.includes(x) && !blocks.some(b => b.w === x)), w = pool[Math.random() * pool.length | 0];
    recent = [...recent, w].slice(-6);
    const lanes = [0, 1, 2].filter(n => !blocks.some(b => b.lane === n)), lane = lanes[Math.random() * lanes.length | 0], el = document.createElement('b');
    el.textContent = band === 'A' && lang === 'en' ? w.toUpperCase() + ' ' + w : w; el.className = 'c' + lane + (band === 'A' ? ' one' : ''); sky.append(el);
    blocks.push({ w, keys: keysOf(w), lane, el, y: 0 });
  }
  const drop = (b, how) => { blocks = blocks.filter(x => x !== b); b.el.classList.add(how); setTimeout(() => b.el.remove(), 350); };
  function hit(b) {
    drop(b, 'pop'); hits++; streak++; gap = 0.5; effect('good');
    store.set(typedKey(), store.get(typedKey(), 0) + 1);
    if (store.get(typedKey(), 0) === 5) setTimeout(checkMission, 0);
    if (streak % 5) say_(CHEER[hits % CHEER.length]);
    else {
      say_(HERO[hero][3]);
      if (hero === 'ar') { const low = [...blocks].sort((a, c) => c.y - a.y)[0]; if (low) { drop(low, 'pop'); hits++; } }
      if (hero === 'vo') slow = 5;
      if (hero === 'el') posts = Math.min(POSTS, posts + 1);
    }
    paint();
    if (hits >= GOAL) end(true);
  }
  const check = () => { const typed = keysOf(input.value), b = playing && typed && [...blocks].sort((a, c) => c.y - a.y).find(x => typed.endsWith(x.keys)); if (b) { input.value = ''; hit(b); } return !!b; };
  function loop(t) {
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (document.querySelector('.break')) return pause(); // 쉬는 시간·축하 창이 뜨면 멈춥니다.
    const [time, max] = PACE[band], H = sky.clientHeight;
    slow = Math.max(0, slow - dt); box.classList.toggle('slow', slow > 0);
    gap -= dt;
    if (blocks.length < max && gap <= 0) { spawn(); gap = time / max; }
    for (const b of [...blocks]) {
      b.y += dt / time * (hits >= 10 ? 1.2 : 1) * (slow ? 0.4 : 1);
      b.el.style.transform = `translateY(${b.y * (H - b.el.offsetHeight)}px)`;
      if (b.y >= 1) { drop(b, 'splash'); posts--; streak = 0; gap = Math.min(gap, 0.8); effect('bad'); say_(['괜찮아, 다음엔 할 수 있어!', "It's OK, try the next one!"]); paint(); if (!posts) return end(false); }
    }
  }
  const stop = () => { playing = false; cancelAnimationFrame(frame); };
  const go = () => { sheet.hidden = true; playing = true; last = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(loop); input.focus({ preventScroll: true }); };
  const show = html => { sheet.innerHTML = `<div class="card">${html}</div>`; sheet.hidden = false; };
  function pause() { if (!playing) return; stop(); input.blur(); show(`<h2>⏸ ${T('잠깐 멈췄어요', 'Paused')}</h2><div class="row"><button type="button" class="on" data-a="resume">${T('계속하기', 'Resume')}</button><button type="button" data-a="setup">${T('처음부터', 'Start over')}</button><button type="button" data-a="exit">${T('나가기', 'Exit')}</button></div>`); }
  function end(win) { stop(); input.blur(); show(`<h2>${win ? '🎉 ' + T('도시를 지켰어요!', 'You saved the city!') : '🌊 ' + T('받침이 모두 내려앉았어요', 'All the posts went down')}</h2><p>${T(`${hits}개를 맞혔어요.`, `You got ${hits}.`)} ${win ? '' : T('다시 지으면 돼요!', "Let's build it again!")}</p><div class="row"><button type="button" class="on" data-a="start">${T('한 번 더', 'Play again')}</button><button type="button" data-a="setup">${T('바꾸기', 'Change')}</button><button type="button" data-a="exit">${T('나가기', 'Exit')}</button></div>`); }
  const opt = (key, v, now_, text) => `<button type="button" data-${key}="${v}" class="${v === now_ ? 'on' : ''}" aria-pressed="${v === now_}">${text}</button>`;
  const setup = () => show(`<h2>🏙️ ${T('물의 도시 지키기', 'Guard the Water City')}</h2><p>${T('글자가 물에 닿기 전에 쳐 주세요. 누구와 지킬까요?', 'Type each block before it reaches the water. Who will help you?')}</p>
    <div class="city-heroes">${Object.entries(HERO).map(([k, h]) => opt('hero', k, hero, `<i>${h[0]}</i>${T(...h[1])}<small>${T(...h[2])}</small>`)).join('')}</div><p class="fine">${T('5번 이어서 맞히면 도와줘요.', 'Get 5 in a row for help.')}</p>
    <div class="row">${opt('lang', 'ko', lang, '한글')}${opt('lang', 'en', lang, 'English')}</div><div class="row">${Object.entries(BANDS).map(([k, n]) => opt('band', k, band, T(...n))).join('')}</div>
    <div class="row"><button type="button" class="on" data-a="start">▶ ${T('시작', 'Start')}</button><button type="button" data-a="exit">${T('나가기', 'Exit')}</button></div>`);
  const clear = () => { stop(); sky.innerHTML = ''; blocks = []; recent = []; posts = POSTS; hits = streak = slow = gap = 0; input.value = ''; paint(); };
  box.onclick = e => {
    const b = e.target.closest('button');
    if (!b) { if (playing) input.focus({ preventScroll: true }); return; }
    const d = b.dataset;
    if (d.a === 'exit') location.hash = '#typing';
    else if (d.a === 'pause') pause();
    else if (d.a === 'resume') go();
    else if (d.a === 'start') { clear(); go(); }
    else if (d.a === 'setup') { clear(); setup(); }
    else if (d.hero) { hero = d.hero; store.set('city-hero', hero); paint(); setup(); }
    else if (d.lang) { lang = d.lang; setup(); }
    else if (d.band) { band = d.band; setup(); }
  };
  input.oninput = () => { if (!check()) effect('key'); };
  $('form').onsubmit = e => { e.preventDefault(); if (!check() && input.value) { input.value = ''; say_(['다시 써 볼까?', 'Try again!']); } };
  const hide = () => { if (document.hidden) pause(); }, esc_ = e => { if (e.key === 'Escape') pause(); };
  document.addEventListener('visibilitychange', hide); addEventListener('keydown', esc_); addEventListener('resize', fit); vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit);
  fit(); paint(); setup();
  return () => { stop(); clearTimeout(cheerOff); document.removeEventListener('visibilitychange', hide); removeEventListener('keydown', esc_); removeEventListener('resize', fit); vv?.removeEventListener('resize', fit); vv?.removeEventListener('scroll', fit); };
}

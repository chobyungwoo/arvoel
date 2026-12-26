// 한글 마을: 자음·모음 따라쓰기(쓰는 순서), 글자 만들기, 낱말 맞추기, 글자 풍선.
// app.js 의 T, app, esc, who, store, current, say, hush, effect, confetti, markDone, doneSet, addStamp, today 를 함께 씁니다.
// 획은 100x100 칸 안의 점 목록입니다. 앞의 획부터, 첫 점에서 끝 점 방향으로 씁니다.
const line = (...p) => p;
const H = (x1, y, x2) => line([x1, y], [x2, y]), V = (x, y1, y2) => line([x, y1], [x, y2]);
const curve = (a, c, b) => Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return [0, 1].map(k => u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]); });
// 동그라미는 위에서 시작해 시계 반대 방향으로 씁니다.
const ring = (cx, cy, r) => Array.from({ length: 33 }, (_, i) => { const a = -Math.PI / 2 - i / 32 * Math.PI * 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const jiot = (t, b, m) => [[22, t], ...curve([74, t], [60, m], [18, b])];

const BASE = {
  'ㄱ': [line([20, 26], [78, 26], [78, 82])], 'ㄴ': [line([24, 20], [24, 76], [80, 76])],
  'ㄷ': [H(22, 24, 78), line([22, 24], [22, 76], [78, 76])], 'ㄹ': [line([22, 20], [76, 20], [76, 48]), H(22, 48, 76), line([22, 48], [22, 80], [78, 80])],
  'ㅁ': [V(24, 24, 78), line([24, 24], [76, 24], [76, 78]), H(24, 78, 76)], 'ㅂ': [V(26, 18, 80), V(74, 18, 80), H(26, 48, 74), H(26, 80, 74)],
  'ㅅ': [curve([50, 18], [46, 55], [18, 82]), curve([49, 46], [62, 68], [82, 82])], 'ㅇ': [ring(50, 50, 30)],
  'ㅈ': [jiot(24, 82, 60), line([50, 54], [82, 82])], 'ㅊ': [V(50, 6, 19), jiot(33, 85, 63), line([50, 60], [82, 85])],
  'ㅋ': [[[20, 22], ...curve([76, 22], [76, 58], [66, 82])], H(22, 50, 73)], 'ㅌ': [H(22, 22, 76), H(22, 50, 74), line([22, 22], [22, 80], [78, 80])],
  'ㅍ': [H(18, 22, 82), V(36, 22, 78), V(64, 22, 78), H(18, 78, 82)], 'ㅎ': [V(50, 6, 19), H(20, 32, 80), ring(50, 64, 20)],
  'ㅏ': [V(40, 12, 88), H(40, 50, 72)], 'ㅑ': [V(40, 12, 88), H(40, 37, 72), H(40, 63, 72)], 'ㅓ': [H(28, 50, 60), V(60, 12, 88)], 'ㅕ': [H(28, 37, 60), H(28, 63, 60), V(60, 12, 88)],
  'ㅗ': [V(50, 28, 64), H(12, 64, 88)], 'ㅛ': [V(37, 28, 64), V(63, 28, 64), H(12, 64, 88)], 'ㅜ': [H(12, 40, 88), V(50, 40, 76)], 'ㅠ': [H(12, 40, 88), V(37, 40, 76), V(63, 40, 76)],
  'ㅡ': [H(12, 50, 88)], 'ㅣ': [V(50, 12, 88)]
};
// 글자를 [왼쪽, 위, 오른쪽, 아래] 칸에 맞춰 넣습니다. 폭이나 높이가 없는 획은 가운데에 둡니다.
function fit(ch, [x0, y0, x1, y1]) {
  const s = GLYPH(ch), all = s.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const map = (v, lo, hi, a, b) => hi - lo < 1 ? (a + b) / 2 : a + (v - lo) / (hi - lo) * (b - a);
  return s.map(st => st.map(([x, y]) => [map(x, Math.min(...xs), Math.max(...xs), x0, x1), map(y, Math.min(...ys), Math.max(...ys), y0, y1)]));
}
const two = (a, b) => () => [...fit(a, [8, 20, 44, 82]), ...fit(b, [56, 20, 92, 82])];
const COMBO = {
  'ㄲ': two('ㄱ', 'ㄱ'), 'ㄸ': two('ㄷ', 'ㄷ'), 'ㅃ': two('ㅂ', 'ㅂ'), 'ㅆ': two('ㅅ', 'ㅅ'), 'ㅉ': two('ㅈ', 'ㅈ'),
  'ㅐ': () => [V(36, 12, 88), H(36, 50, 64), V(64, 12, 88)], 'ㅒ': () => [V(36, 12, 88), H(36, 37, 64), H(36, 63, 64), V(64, 12, 88)],
  'ㅔ': () => [H(22, 50, 46), V(46, 12, 88), V(70, 12, 88)], 'ㅖ': () => [H(22, 37, 46), H(22, 63, 46), V(46, 12, 88), V(70, 12, 88)],
  'ㅘ': () => [...fit('ㅗ', [8, 48, 56, 74]), ...fit('ㅏ', [68, 10, 88, 90])], 'ㅙ': () => [...fit('ㅗ', [6, 48, 46, 74]), ...fit('ㅐ', [56, 10, 90, 90])],
  'ㅚ': () => [...fit('ㅗ', [10, 48, 60, 74]), ...fit('ㅣ', [76, 10, 76, 90])], 'ㅝ': () => [...fit('ㅜ', [8, 46, 52, 82]), ...fit('ㅓ', [56, 10, 86, 90])],
  'ㅞ': () => [...fit('ㅜ', [6, 46, 42, 82]), ...fit('ㅔ', [46, 10, 92, 90])], 'ㅟ': () => [...fit('ㅜ', [10, 46, 58, 82]), ...fit('ㅣ', [76, 10, 76, 90])],
  'ㅢ': () => [...fit('ㅡ', [10, 62, 60, 62]), ...fit('ㅣ', [76, 10, 76, 90])]
};
export const GLYPH = ch => BASE[ch] || COMBO[ch]?.() || syllable(ch);
const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
export const join = (c, v, t = '') => String.fromCharCode(0xAC00 + CHO.indexOf(c) * 588 + JUNG.indexOf(v) * 28 + JONG.indexOf(t));
// 글자 한 자의 획: 세로 모음은 옆에, 가로 모음은 아래에, 받침은 맨 밑에 놓습니다.
function syllable(ch) {
  const n = ch.charCodeAt(0) - 0xAC00, c = CHO[Math.floor(n / 588)], v = JUNG[Math.floor(n % 588 / 28)], t = JONG[n % 28];
  const tall = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅣ'.includes(v), h = t ? 56 : 90;
  const parts = tall ? [...fit(c, [8, 12, 50, h - 8]), ...fit(v, [62, 6, v === 'ㅣ' ? 62 : 86, h])]
    : [...fit(c, [26, 8, 74, t ? 30 : 48]), ...fit(v, v === 'ㅡ' ? [8, t ? 46 : 70, 92, t ? 46 : 70] : [8, t ? 38 : 58, 92, t ? 56 : 90])];
  return t ? [...parts, ...fit(t, [24, 66, 76, 94])] : parts;
}

const NAMES = { 'ㄱ': '기역', 'ㄴ': '니은', 'ㄷ': '디귿', 'ㄹ': '리을', 'ㅁ': '미음', 'ㅂ': '비읍', 'ㅅ': '시옷', 'ㅇ': '이응', 'ㅈ': '지읒', 'ㅊ': '치읓', 'ㅋ': '키읔', 'ㅌ': '티읕', 'ㅍ': '피읖', 'ㅎ': '히읗', 'ㄲ': '쌍기역', 'ㄸ': '쌍디귿', 'ㅃ': '쌍비읍', 'ㅆ': '쌍시옷', 'ㅉ': '쌍지읒' };
const EXAMPLE = {
  'ㅏ': ['아기', '👶'], 'ㅑ': ['야구', '⚾'], 'ㅓ': ['어머니', '👩'], 'ㅕ': ['여우', '🦊'], 'ㅗ': ['오이', '🥒'], 'ㅛ': ['요리', '🍳'], 'ㅜ': ['우산', '☂️'], 'ㅠ': ['유니콘', '🦄'], 'ㅡ': ['음악', '🎵'], 'ㅣ': ['이빨', '🦷'],
  'ㄱ': ['기린', '🦒'], 'ㄴ': ['나비', '🦋'], 'ㄷ': ['당근', '🥕'], 'ㄹ': ['라디오', '📻'], 'ㅁ': ['모자', '🧢'], 'ㅂ': ['바나나', '🍌'], 'ㅅ': ['사과', '🍎'], 'ㅇ': ['오리', '🦆'], 'ㅈ': ['자동차', '🚗'], 'ㅊ': ['치즈', '🧀'], 'ㅋ': ['코끼리', '🐘'], 'ㅌ': ['토끼', '🐰'], 'ㅍ': ['포도', '🍇'], 'ㅎ': ['하마', '🦛'],
  'ㄲ': ['꽃', '🌸'], 'ㄸ': ['딸기', '🍓'], 'ㅃ': ['빵', '🍞'], 'ㅆ': ['쌀', '🌾'], 'ㅉ': ['찌개', '🍲'],
  'ㅐ': ['개미', '🐜'], 'ㅒ': ['얘기', '💬'], 'ㅔ': ['게', '🦀'], 'ㅖ': ['시계', '⏰'], 'ㅘ': ['과자', '🍪'], 'ㅙ': ['돼지', '🐷'], 'ㅚ': ['열쇠', '🔑'], 'ㅝ': ['원숭이', '🐵'], 'ㅞ': ['스웨터', '🧥'], 'ㅟ': ['귀', '👂'], 'ㅢ': ['의자', '🪑']
};
// 자모를 읽어 줄 글: 이름, 소리, 보기 낱말
const speech = ch => {
  if (!CHO.includes(ch)) { const a = join('ㅇ', ch); return `${a}. ${EXAMPLE[ch][0]}의 ${a}.`; }
  const sound = ch === 'ㅇ' ? '' : join(ch, 'ㅡ') + '. ';
  return `${NAMES[ch]}. ${sound}${EXAMPLE[ch][0]}.`;
};

const VOWELS = [...'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ'], CONSONANTS = [...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'], MORE = [...'ㄲㄸㅃㅆㅉㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ'];
const BUILD = ['가', '나', '누', '모', '소', '호', '산', '곰', '달', '강', '문', '눈'];
// [낱말, 그림, 맞히는 방식] first: 첫 자음, gap: 빠진 글자, order: 글자 순서
const WORDS = [['나비', '🦋', 'first'], ['모자', '🧢', 'first'], ['사과', '🍎', 'first'], ['포도', '🍇', 'first'], ['바나나', '🍌', 'gap'], ['기린', '🦒', 'gap'], ['당근', '🥕', 'gap'], ['우산', '☂️', 'gap'], ['코끼리', '🐘', 'order'], ['자동차', '🚗', 'order'], ['무지개', '🌈', 'order'], ['강아지', '🐶', 'order']];
const WRITE = [['나무', '🌳'], ['우유', '🥛'], ['아기', '👶'], ['오이', '🥒'], ['나비', '🦋'], ['모자', '🧢'], ['우산', '☂️'], ['토끼', '🐰']];
export const STAGES = [
  { ko: '모음 쓰기', en: 'Vowels', items: VOWELS, sign: 'ㅏ', color: '#ff7aa8' },
  { ko: '자음 쓰기', en: 'Consonants', items: CONSONANTS, sign: 'ㄱ', color: '#63b9f0' },
  { ko: '글자 만들기', en: 'Build letters', items: BUILD, sign: '가', color: '#9a7cf0' },
  { ko: '낱말 맞추기', en: 'Word quiz', items: WORDS.map(w => w[0]), sign: '🦋', color: '#4fbf86' },
  { ko: '쌍자음·겹모음', en: 'Double letters', items: MORE, sign: 'ㄲ', color: '#ffb03a' },
  { ko: '낱말 쓰기', en: 'Write words', items: WRITE.map(w => w[0]), sign: '🌳', color: '#e5484d' }
];
export const KEYS = STAGES.flatMap((s, i) => s.items.map(x => `han:${i + 1}:${x}`));

const COL = ['#e5484d', '#2f9be0', '#2fa866', '#9a5cf0', '#ff9a3d', '#e02f74'];
const d = pts => 'M' + pts.map(p => p.map(n => +n.toFixed(1)).join(' ')).join('L');
// 점 사이가 3 이하가 되도록 잘게 나눕니다.
const fine = pts => pts.slice(1).reduce((out, b, i) => { const a = pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3) || 1; for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); return out; }, [pts[0]]);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shuffle = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

export function open(arg, more) {
  const id = current()?.id || 'guest', timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const speak = t => { if (store.get('sound', true)) { hush(); say(t, 'ko', 0.85); } };
  const done = () => doneSet();
  const miss = key => { const m = store.get('hmiss-' + id, {}); m[key] = Math.min(999, (m[key] || 0) + 1); store.set('hmiss-' + id, m); };
  const finish = (stage, item) => {
    markDone(`han:${stage}:${item}`);
    // 도장은 단계마다 하루에 하나입니다.
    addStamp(`han${stage}-${id}-${today()}`, 'hangul', T(STAGES[stage - 1].ko, STAGES[stage - 1].en));
    effect('good');
  };
  const top = (title, sub) => `<h1 class="hg-h">${title}</h1>${sub ? `<p class="hg-sub">${sub}</p>` : ''}`;
  const chips = (n, now) => { const got = done(); return `<nav class="hg-chips" aria-label="${T('고르기', 'Choose')}">${STAGES[n - 1].items.map(x => `<a href="#hangul/${n}/${encodeURIComponent(x)}" class="${got.has(`han:${n}:${x}`) ? 'is-done' : ''}" ${x === now ? 'aria-current="true"' : ''}>${x}${got.has(`han:${n}:${x}`) ? '<i>★</i>' : ''}</a>`).join('')}</nav>`; };
  const nextOf = (n, item) => { const list = STAGES[n - 1].items, got = done(), i = list.indexOf(item), rest = [...list.slice(i + 1), ...list.slice(0, i)].find(x => !got.has(`han:${n}:${x}`)); return rest ?? list[(i + 1) % list.length]; };
  const go = (n, item) => { location.hash = `#hangul/${n}/${encodeURIComponent(item)}`; };
  const listen = text => { const b = app.querySelector('#hg-say'); if (b) b.onclick = () => { hush(); say(text, 'ko', 0.85); }; };
  const nextRow = (n, item) => { const box = app.querySelector('.hg-next'); box.innerHTML = `<button type="button" class="on">${T('다음', 'Next')} ▶</button>`; box.firstChild.onclick = () => go(n, nextOf(n, item)); };

  function map() {
    const got = done(), count = STAGES.map((s, i) => s.items.filter(x => got.has(`han:${i + 1}:${x}`)).length);
    const now = count.findIndex((c, i) => c < STAGES[i].items.length);
    app.innerHTML = `${top(T('한글 마을', 'Hangul Village'), T('한 곳을 마치면 마을에 불이 켜져요', 'Finish a house and its light turns on'))}
      <div class="hg-map">${STAGES.map((s, i) => { const all = s.items.length, lit = count[i] === all; return `<a href="#hangul/${i + 1}" class="${lit ? 'lit' : ''} ${i === now ? 'now' : ''}">
        <svg viewBox="0 0 100 92" aria-hidden="true"><ellipse cx="50" cy="80" rx="46" ry="11" fill="#6fd08c" stroke="#1d2150" stroke-width="3"/><g stroke="#1d2150" stroke-width="3" stroke-linejoin="round"><path d="M24 78V42h52v36z" fill="#fff"/><path d="M16 46L50 16l34 30z" fill="${s.color}"/><path d="M42 78V58h16v20z" fill="${lit ? '#ffd23f' : '#c9d1e6'}"/></g>${lit ? '<path d="M82 6l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="#ffd23f" stroke="#1d2150" stroke-width="2"/>' : ''}<text x="50" y="43" text-anchor="middle" font-size="17" font-weight="800" fill="#1d2150">${s.sign}</text></svg>
        <b>${i + 1}. ${T(s.ko, s.en)}</b>${lvTag('AABBCC'[i])}<small>${count[i]}/${all}</small></a>`; }).join('')}</div>
      <div class="row" style="justify-content:center"><a class="btn on" href="#hangul/balloon">🎈 ${T('글자 풍선 놀이', 'Letter balloons')}</a></div>`;
  }

  // 따라쓰기. glyphs 는 차례로 쓸 글자들, after 는 다 썼을 때 할 일입니다.
  function tracer(box, ch, key, mode, after) {
    const strokes = GLYPH(ch).map(fine);
    let at = 0, step = 0, down = null, anim = 0, wrong = 0, shown = mode !== 'alone';
    box.innerHTML = `<svg class="hg-pad" viewBox="-4 -4 108 108" role="img" aria-label="${T(`${ch} 쓰는 칸, ${strokes.length}획`, `Writing box for ${ch}, ${strokes.length} strokes`)}">
      <path d="M50 -2V102M-2 50H102" stroke="#e4e7f5" stroke-width=".8" stroke-dasharray="3 3"/>
      <g class="guide" fill="none" stroke-linecap="round" stroke-linejoin="round">${strokes.map(s => `<path d="${d(s)}" stroke="#e1e4f2" stroke-width="11"/><path d="${d(s)}" stroke="#8f96bd" stroke-width=".8" stroke-dasharray="2.5 3"/>`).join('')}</g>
      <g class="ink" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${strokes.map((s, i) => `<path stroke="${COL[i % 6]}" d=""/>`).join('')}</g><g class="marks"></g><g class="dust"></g></svg>`;
    const svg = box.firstChild, inks = [...svg.querySelectorAll('.ink path')], marks = svg.querySelector('.marks'), guide = svg.querySelector('.guide');
    const paint = (i, n) => inks[i].setAttribute('d', n ? d(strokes[i].slice(0, n + 1)) : '');
    const mark = flash => {
      guide.style.display = shown ? '' : 'none';
      const s = strokes[step];
      if (!s) { marks.innerHTML = ''; return; }
      const [a, b] = [s[0], s[Math.min(3, s.length - 1)]], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
      const p = (k, w) => `${(a[0] + ux * k - uy * w).toFixed(1)} ${(a[1] + uy * k + ux * w).toFixed(1)}`;
      marks.innerHTML = shown || flash ? `<g class="${flash ? 'flash' : ''}"><path d="M${p(13, 0)}L${p(7, 4)}L${p(7, -4)}Z" fill="${COL[step % 6]}"/><circle cx="${a[0]}" cy="${a[1]}" r="6" fill="#fff" stroke="${COL[step % 6]}" stroke-width="2"/><text x="${a[0]}" y="${a[1] + 3}" text-anchor="middle" font-size="8.5" font-weight="800" fill="#1d2150">${step + 1}</text></g>` : '';
    };
    const reset = () => { cancelAnimationFrame(anim); anim = 0; step = at = 0; down = null; inks.forEach(p => p.setAttribute('d', '')); mark(); };
    const watch = end => {
      reset();
      if (still()) { strokes.forEach((s, i) => paint(i, s.length - 1)); step = strokes.length; mark(); later(() => { reset(); end(); }, 1500); return; }
      let n = 0;
      const tick = () => {
        paint(step, ++n);
        if (n >= strokes[step].length - 1) { step++; n = 0; mark(); if (step === strokes.length) { later(() => { if (svg.isConnected) { reset(); end(); } }, 700); return; } }
        anim = requestAnimationFrame(tick);
      };
      anim = requestAnimationFrame(tick);
    };
    const pos = e => { const m = svg.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
    const near = (a, b, r) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= r;
    const tol = () => shown ? 12 : 17;
    const advance = p => {
      const s = strokes[step];
      // 순서대로만 나아갑니다. 앞의 몇 점까지만 살펴 건너뛰기를 막습니다.
      let hit = at;
      for (let i = at + 1; i <= Math.min(at + 4, s.length - 1); i++) if (near(p, s[i], tol())) hit = i;
      if (hit === at) return;
      at = hit; paint(step, at);
      if (at >= s.length - 1) {
        step++; at = 0; down = null; effect('key'); mark();
        if (step === strokes.length) after(wrong);
      }
    };
    const sparkle = ([x, y]) => {
      if (still()) return;
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', x + Math.random() * 8 - 4); c.setAttribute('cy', y + Math.random() * 8 - 4); c.setAttribute('r', 1.6);
      c.setAttribute('fill', COL[Math.floor(Math.random() * 6)]);
      svg.querySelector('.dust').append(c); later(() => c.remove(), 500);
    };
    svg.onpointerdown = e => {
      if (anim && step < strokes.length) return;
      if (down !== null || step >= strokes.length) return;
      e.preventDefault();
      const p = pos(e);
      if (!near(p, strokes[step][at], tol() + 2)) { wrong++; miss(key); mark(true); box.dispatchEvent(new CustomEvent('wrong')); return; }
      down = e.pointerId;
      try { svg.setPointerCapture(down); } catch {}
    };
    svg.onpointermove = e => {
      if (e.pointerId !== down) return;
      for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { if (down === null) break; advance(pos(x)); }
      sparkle(pos(e));
    };
    svg.onpointerup = svg.onpointercancel = e => { if (e.pointerId === down) down = null; };
    mark();
    return { watch: end => { watch(() => { anim = 0; end(); }); }, reset, hint: () => { shown = true; mark(true); }, show: v => { shown = v; reset(); }, stop: () => cancelAnimationFrame(anim) };
  }

  let live = null;
  function trace(n, item) {
    const s = STAGES[n - 1], word = n === 6 ? WRITE.find(w => w[0] === item) : null;
    const chars = word ? [...item] : [item];
    let part = 0, mode = 'watch';
    const ex = word || EXAMPLE[item];
    const title = word ? `${word[1]} ${item}` : `${item} ${NAMES[item] || join('ㅇ', item)}`;
    const read = word ? item : speech(item);
    app.innerHTML = `${top(title, T('1번 점에서 시작해요', 'Start at dot 1'))}${chips(n, item)}
      <div class="hg-trace"><div class="hg-box"></div><div class="hg-tools">
        <div class="hg-modes" role="group" aria-label="${T('연습 방법', 'Mode')}">${[['watch', '1 보기', '1 Watch'], ['trace', '2 따라쓰기', '2 Trace'], ['alone', '3 혼자 쓰기', '3 On my own']].map(([m, ko, en]) => `<button type="button" data-m="${m}">${T(ko, en)}</button>`).join('')}</div>
        <p class="hg-msg" role="status"></p>
        <div class="hg-row"><button type="button" data-a="again">↺ ${T('다시', 'Again')}</button><button type="button" data-a="hint">💡 ${T('힌트', 'Hint')}</button><button type="button" id="hg-say">🔊 ${T('듣기', 'Listen')}</button></div>
        <div class="hg-next"></div></div></div>`;
    const box = app.querySelector('.hg-box'), msg = t => { app.querySelector('.hg-msg').textContent = t; };
    const press = m => app.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    const partText = () => word ? T(`${chars[part]} 쓰기 (${part + 1}/${chars.length})`, `Write ${chars[part]} (${part + 1}/${chars.length})`) : '';
    const start = m => {
      live?.stop(); mode = m; press(m);
      app.querySelector('.hg-next').innerHTML = '';
      live = tracer(box, chars[part], item, m, complete);
      if (m === 'watch') { msg(T('잘 보세요. 순서대로 그려져요.', 'Watch the order.') + ' ' + partText()); live.watch(() => { if (mode === 'watch') start('trace'); }); }
      else msg((m === 'trace' ? T('점선을 따라 그려요.', 'Follow the dotted line.') : T('이번엔 혼자 써 봐요!', 'Now write it yourself!')) + ' ' + partText());
    };
    const complete = () => {
      confetti(30);
      if (part < chars.length - 1) { part++; msg(T('잘했어요! 다음 글자', 'Great! Next letter')); later(() => start(mode), 700); return; }
      finish(n, item);
      app.querySelector('.hg-box').insertAdjacentHTML('beforeend', `<div class="hg-morph" aria-hidden="true">${ex[1]}</div>`);
      msg(word ? T(`🌟 ${item} 완성!`, `🌟 You wrote ${item}!`) : T(`🌟 잘했어요! ${ex[0]}의 ${item}`, `🌟 Great! ${item} as in ${ex[0]}`));
      speak(word ? item : `${ex[0]}. 잘했어요!`);
      app.querySelectorAll('.hg-chips a[aria-current]').forEach(a => { a.classList.add('is-done'); });
      nextRow(n, item);
    };
    box.addEventListener('wrong', () => msg(T('반짝이는 점에서 화살표 방향으로!', 'Start at the flashing dot and follow the arrow!')));
    app.querySelector('.hg-modes').onclick = e => { const b = e.target.closest('button'); if (b) { part = 0; start(b.dataset.m); } };
    app.querySelector('.hg-row').onclick = e => { const a = e.target.closest('button')?.dataset.a; if (a === 'again') start(mode); if (a === 'hint') live.hint(); };
    listen(read);
    start('watch');
    speak(read);
  }

  function build(item) {
    const n = item.charCodeAt(0) - 0xAC00, goal = [CHO[Math.floor(n / 588)], JUNG[Math.floor(n % 588 / 28)], JONG[n % 28]];
    const pick = ['', '', ''];
    let solved = false;
    const tiles = (slot, list, color) => `<div class="hg-tiles" style="--c:${color}">${list.map(x => `<button type="button" data-slot="${slot}" data-x="${x}">${x || T('없음', 'None')}</button>`).join('')}</div>`;
    app.innerHTML = `${top(T(`'${item}' 글자를 만들어요`, `Make '${item}'`), T('자음과 모음을 눌러 붙여요', 'Tap a consonant and a vowel'))}${chips(3, item)}
      <div class="hg-trace"><div class="hg-factory"><div class="hg-sum"></div><div class="hg-out" aria-live="polite">?</div></div><div class="hg-tools">
      <b>${T('자음', 'Consonant')}</b>${tiles(0, CONSONANTS, '#ffd9e8')}<b>${T('모음', 'Vowel')}</b>${tiles(1, VOWELS, '#d6efff')}
      ${goal[2] ? `<b>${T('받침', 'Final consonant')}</b>${tiles(2, ['ㄱ', 'ㄴ', 'ㄹ', 'ㅁ', 'ㅇ'], '#d9f5df')}` : ''}
      <p class="hg-msg" role="status"></p><div class="hg-row"><button type="button" id="hg-say">🔊 ${T(`'${item}' 듣기`, `Hear '${item}'`)}</button></div><div class="hg-next"></div></div></div>`;
    const msg = app.querySelector('.hg-msg');
    const paint = () => {
      app.querySelector('.hg-sum').innerHTML = [0, 1, ...(goal[2] ? [2] : [])].map(i => `<span>${pick[i] || '?'}</span>`).join('+');
      app.querySelector('.hg-out').textContent = pick[0] && pick[1] ? join(pick[0], pick[1], pick[2]) : '?';
      app.querySelectorAll('[data-slot]').forEach(b => b.setAttribute('aria-pressed', pick[b.dataset.slot] === b.dataset.x));
    };
    app.querySelector('.hg-tools').onclick = e => {
      const b = e.target.closest('[data-slot]');
      if (!b || solved) return;
      pick[b.dataset.slot] = b.dataset.x; paint();
      if (!pick[0] || !pick[1] || (goal[2] && !pick[2])) return speak(NAMES[b.dataset.x] || join('ㅇ', b.dataset.x));
      const made = join(...pick);
      if (made !== item) { miss(item); msg.textContent = T(`'${made}'가 됐어요. '${item}'를 다시 만들어 봐요.`, `That makes '${made}'. Try to make '${item}'.`); return speak(made); }
      solved = true; msg.textContent = T('🎉 딩동댕!', '🎉 Correct!'); confetti(40); finish(3, item); speak(item); nextRow(3, item);
    };
    listen(item); paint(); speak(item);
  }

  function quiz(item) {
    const [word, pic, kind] = WORDS.find(w => w[0] === item), letters = [...word];
    const gap = kind === 'gap' ? letters.length - 1 : 0;
    const first = CHO[Math.floor((word.charCodeAt(0) - 0xAC00) / 588)];
    const answer = kind === 'first' ? [first] : kind === 'gap' ? [letters[gap]] : letters;
    const others = kind === 'first' ? CONSONANTS : ['가', '노', '두', '리', '마', '보', '수', '아', '지', '초', '타', '하'];
    const options = shuffle([...answer, ...shuffle(others.filter(x => !letters.includes(x) && x !== first)).slice(0, kind === 'order' ? 2 : 2)]);
    const got = [];
    const ask = { first: T('빠진 첫 자음을 골라요', 'Pick the first consonant'), gap: T('빠진 글자를 골라요', 'Pick the missing letter'), order: T('글자를 순서대로 눌러요', 'Tap the letters in order') }[kind];
    app.innerHTML = `${top(T('그림 보고 맞추기', 'Picture quiz'), ask)}${chips(4, item)}
      <div class="hg-trace"><div class="hg-pic" role="img" aria-label="${word}">${pic}</div><div class="hg-tools"><div class="hg-slots"></div>
      <div class="hg-tiles big" style="--c:#fff">${options.map((x, i) => `<button type="button" data-i="${i}">${x}</button>`).join('')}</div>
      <p class="hg-msg" role="status"></p><div class="hg-row"><button type="button" id="hg-say">🔊 ${T('다시 듣기', 'Hear again')}</button></div><div class="hg-next"></div></div></div>`;
    const msg = app.querySelector('.hg-msg');
    const slots = done => { app.querySelector('.hg-slots').innerHTML = letters.map((c, i) => { const hide = !done && (kind === 'order' ? i >= got.length : i === gap); return `<span class="${hide ? 'gap' : ''}">${hide ? (kind === 'first' ? `<small>○+${JUNG[Math.floor((c.charCodeAt(0) - 0xAC00) % 588 / 28)]}</small>` : '?') : c}</span>`; }).join(''); };
    app.querySelector('.hg-tiles').onclick = e => {
      const b = e.target.closest('button');
      if (!b || got.length === answer.length) return;
      const x = options[b.dataset.i];
      if (x !== answer[got.length]) { miss(kind === 'first' ? first : item); msg.textContent = T('음~ 다시 들어 볼까요?', 'Hmm, listen again?'); return speak(word); }
      got.push(x); b.disabled = true; slots(got.length === answer.length);
      if (got.length < answer.length) return speak(x);
      msg.textContent = T(`🎉 딩동댕! ${word}`, `🎉 Correct! ${word}`); confetti(40); finish(4, item); speak(word); nextRow(4, item);
    };
    listen(word); slots(false); speak(word);
  }

  function balloon() {
    const pool = [...VOWELS, ...CONSONANTS];
    let goal, score = 0;
    const say1 = ch => CHO.includes(ch) ? NAMES[ch] : join('ㅇ', ch);
    const round = () => {
      const list = shuffle(pool).slice(0, 5);
      goal = list[Math.floor(Math.random() * 5)];
      app.innerHTML = `${top(T('글자 풍선', 'Letter balloons'), T(`"${say1(goal)}" 풍선을 터뜨려요 (${score}/5)`, `Pop "${say1(goal)}" (${score}/5)`))}
        <div class="hg-sky">${list.map((x, i) => `<button type="button" data-x="${x}" style="--x:${[12, 70, 40, 8, 72][i]}%;--y:${[8, 4, 38, 66, 62][i]}%;--c:${COL[i]};--s:${2 + i * .3}s">${x}</button>`).join('')}</div>
        <p class="hg-msg" role="status"></p><div class="hg-row"><button type="button" id="hg-say">🔊 ${T('다시 듣기', 'Hear again')}</button></div>`;
      listen(say1(goal)); speak(say1(goal));
      app.querySelector('.hg-sky').onclick = e => {
        const b = e.target.closest('button');
        if (!b || b.disabled) return;
        const msg = app.querySelector('.hg-msg');
        if (b.dataset.x !== goal) { miss(goal); msg.textContent = T(`그건 "${say1(b.dataset.x)}" 예요`, `That is "${say1(b.dataset.x)}"`); return speak(say1(b.dataset.x)); }
        app.querySelectorAll('.hg-sky button').forEach(x => { x.disabled = true; });
        b.textContent = '💥'; effect('good'); score++;
        if (score < 5) return later(round, 800);
        confetti(60); addStamp(`hanb-${id}-${today()}`, 'hangul', T('글자 풍선', 'Letter balloons'));
        msg.textContent = T('🎉 풍선 5개 모두 성공!', '🎉 All five balloons!');
        app.querySelector('.hg-row').innerHTML = `<button type="button" class="on">↺ ${T('한 번 더', 'Play again')}</button>`;
        app.querySelector('.hg-row button').onclick = () => { score = 0; round(); };
      };
    };
    round();
  }

  const n = Number(arg);
  if (arg === 'balloon') balloon();
  else if (!STAGES[n - 1]) map();
  else {
    const items = STAGES[n - 1].items, got = done();
    let item = null;
    try { item = decodeURIComponent(more || ''); } catch {}
    if (!items.includes(item)) item = items.find(x => !got.has(`han:${n}:${x}`)) ?? items[0];
    if (n === 3) build(item); else if (n === 4) quiz(item); else trace(n, item);
  }
  // 좁은 화면에서도 지금 글자가 보이게 고르기 줄을 옮깁니다.
  const row = app.querySelector('.hg-chips'), now = row?.querySelector('[aria-current]');
  if (now) row.scrollLeft = now.offsetLeft - row.offsetLeft - (row.clientWidth - now.offsetWidth) / 2;
  return () => { live?.stop(); timers.forEach(clearTimeout); hush(); };
}

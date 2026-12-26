// 엘의 공주 정원: 2D 공주 옷입히기. 그림은 모두 여기서 직접 그린 SVG 입니다.
// app.js 의 T, app, esc, store, current, myStamps, say, hush, confetti, who 를 함께 씁니다.
const L = 'stroke="#1d2150" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const star = (x, y, r, c, line = L) => `<path d="M${Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, d = i % 2 ? r * .45 : r; return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`; }).join('L')}Z" fill="${c}" ${line}/>`;
const heart = (x, y, s, c) => `<path d="M${x} ${y + s}C${x - s * 2} ${y - s * .2} ${x - s} ${y - s * 1.4} ${x} ${y - s * .4}C${x + s} ${y - s * 1.4} ${x + s * 2} ${y - s * .2} ${x} ${y + s}Z" fill="${c}" ${L}/>`;
const flower = (x, y, r, c) => `<g fill="${c}" stroke="#1d2150" stroke-width="2">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + r * .7 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + r * .7 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="${r * .55}"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * .45}" fill="#ffe27a"/></g>`;
const dots = (list, r, c) => `<g fill="${c}">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;

// 머리: [이름, 영어, 색, 뒷머리, 덧붙이는 묶음]
const longHair = 'M90 130q-18 92 8 122q20 12 36-8h32q16 20 36 8q26-30 8-122z';
const bobHair = 'M88 128q-14 60 6 74q22 8 34-10h44q12 18 34 10q20-14 6-74z';
const HAIR = [
  ['갈색 긴 머리', 'Brown', '#a5603a', longHair, () => ''],
  ['금빛 긴 머리', 'Blonde', '#f4c04e', longHair, () => ''],
  ['분홍 단발', 'Pink bob', '#f48fb1', bobHair, () => ''],
  ['동글 머리', 'Buns', '#8a4b2f', bobHair, c => `<g fill="${c}" ${L}><circle cx="86" cy="86" r="24"/><circle cx="214" cy="86" r="24"/></g>`],
  ['양갈래', 'Twin tails', '#4a3440', bobHair, c => `<g fill="${c}" ${L}><path d="M90 118q-52 12-42 86q18-8 22-22q8 8 18 0q-14-32 6-52zM210 118q52 12 42 86q-18-8-22-22q-8 8-18 0q14-32-6-52z"/></g>${dots([[88, 120], [212, 120]], 8, '#ff5d7a')}`],
  ['하늘 물결', 'Wavy blue', '#7cc6f2', 'M88 128q-24 30-6 56q-22 30 0 56q18 30 46 8h44q28 22 46-8q22-26 0-56q18-26-6-56z', () => '']
];
// 드레스: [이름, 영어, 옷 색, 장식 색, 치마 모양, 장식]
const DRESS = [
  ['딸기', 'Strawberry', '#ff7aa8', '#fff', 'M124 250h52q26 40 46 112q-16 14-32 0q-20 18-40 0q-20 18-40 0q-16 14-32 0q20-72 46-112z', t => `<path d="M94 340q14 12 26 0q14 14 30 0q16 14 30 0q12 12 26 0" fill="none" stroke="${t}" stroke-width="5"/>${dots([[130, 296], [174, 310], [150, 322], [112, 322], [190, 326]], 4, t)}`],
  ['하늘 무도회', 'Sky ball', '#63b9f0', '#fff', 'M124 250h52q52 38 66 140q-92 26-184 0q14-102 66-140z', t => `<path d="M124 252q4 60-24 128M176 252q-4 60 24 128M150 254v140" fill="none" stroke="${t}" stroke-width="4" opacity=".8"/>${dots([[96, 372], [124, 382], [150, 386], [176, 382], [204, 372]], 5, t)}`],
  ['숲속', 'Forest', '#4fbf86', '#ffe27a', 'M124 250h52l14 40h-8l20 36h-8l24 42q-70 22-140 0l24-42h-8l20-36h-8z', t => `<path d="M118 290q32 12 64 0M106 326q44 16 88 0" fill="none" stroke="${t}" stroke-width="5"/>${flower(130, 350, 9, '#fff')}${flower(180, 312, 8, '#fff')}`],
  ['햇살', 'Sunshine', '#ffc83d', '#fff', 'M124 250h52q30 30 42 76q-12 18-28 4q-12 20-30 4q-10 14-20 0q-18 16-30-4q-16 14-28-4q12-46 42-76z', t => `${flower(150, 292, 14, t)}${dots([[118, 314], [182, 314]], 5, t)}`],
  ['보라 별', 'Purple star', '#9a7cf0', '#ffe27a', 'M124 250h52q40 44 54 130q-80 24-160 0q14-86 54-130z', t => `${star(120, 320, 10, t, '')}${star(176, 300, 8, t, '')}${star(160, 350, 12, t, '')}${star(104, 362, 7, t, '')}${star(200, 356, 8, t, '')}<path d="M122 254q28 12 56 0" fill="none" stroke="${t}" stroke-width="6"/>`],
  ['밤하늘 여왕', 'Night queen', '#343b7d', '#ffd23f', 'M124 250h52q62 46 72 146q-98 30-196 0q10-100 72-146z', t => `<path d="M62 380q88 28 176 0" fill="none" stroke="${t}" stroke-width="9"/><path d="M150 256l-24 130h48z" fill="#5560b0"/><path d="M170 300a16 16 0 1 0 14 24a13 13 0 0 1-14-24z" fill="${t}"/>${star(110, 330, 9, t, '')}${star(96, 368, 7, t, '')}${star(206, 340, 8, t, '')}${dots([[132, 290], [190, 368], [150, 352]], 3, '#fff')}`]
];
// 신발
const flats = c => `<g fill="${c}" ${L}><path d="M148 402v12q-2 5-9 5h-16q-6-2-2-9q8-9 27-8zM154 402v12q2 5 9 5h16q6-2 2-9q-8-9-27-8z"/></g>`;
const boots = c => `<g fill="${c}" ${L}><path d="M130 378h18v41h-25q-10-4-2-12q8-4 9-12zM154 378h18v17q1 8 9 12q8 8-2 12h-25z"/></g>`;
const SHOES = [
  ['빨강 구두', 'Red', '#e5484d', flats],
  ['리본 구두', 'Ribbon', '#ff8fc4', c => flats(c) + `<g fill="#fff" stroke="#1d2150" stroke-width="2">${[136, 166].map(x => `<path d="M${x} 410l-9-6v12zM${x} 410l9-6v12z"/>`).join('')}</g>`],
  ['파랑 부츠', 'Blue boots', '#2f9be0', boots],
  ['별 구두', 'Star', '#ffd23f', c => flats(c) + star(134, 411, 7, '#fff') + star(168, 411, 7, '#fff')],
  ['보라 부츠', 'Purple boots', '#8a6cff', c => boots(c) + dots([[139, 388], [163, 388], [139, 398], [163, 398]], 3, '#ffe27a')],
  ['유리 구두', 'Glass', '#cdefff', c => flats(c) + dots([[130, 409], [174, 409], [138, 414], [166, 414]], 2.5, '#fff')]
];
// 왕관과 머리 장식
const CROWN = [
  ['금 왕관', 'Gold crown', `<path d="M120 72l8-26 12 16 10-26 10 26 12-16 8 26q-30-10-60 0z" fill="#ffd23f" ${L}/><circle cx="150" cy="60" r="5" fill="#ff5d7a"/>`],
  ['꽃 화관', 'Flowers', [[108, 84, '#ff8fc4'], [128, 72, '#fff'], [150, 67, '#ffb36b'], [172, 72, '#fff'], [192, 84, '#8fd3ff']].map(([x, y, c]) => flower(x, y, 11, c)).join('')],
  ['큰 리본', 'Ribbon', `<g fill="#ff5d7a" ${L}><path d="M186 76l-30-20q-8 22 0 36zM186 76l30-18q10 20 2 36z"/><circle cx="186" cy="76" r="9"/></g>`],
  ['은 왕관', 'Silver tiara', `<path d="M108 78q42-46 84 0q-42-18-84 0z" fill="#dbe2f0" ${L}/>${dots([[126, 64], [174, 64]], 4, '#63b9f0')}${heart(150, 52, 7, '#63b9f0')}`],
  ['하트 머리띠', 'Heart band', `<path d="M94 92q56-48 112 0" fill="none" stroke="#9a7cf0" stroke-width="8" stroke-linecap="round"/>${heart(112, 66, 9, '#ff5d7a')}${heart(188, 66, 9, '#ff5d7a')}`],
  ['보석 왕관', 'Jewel crown', `<path d="M112 76l-4-44 22 20 20-34 20 34 22-20-4 44q-38-14-76 0z" fill="#b59cff" ${L}/>${dots([[108, 32], [150, 18], [192, 32]], 6, '#ffd23f')}${star(150, 56, 11, '#ffd23f')}`]
];
// 소품(오른손)
const PROP = [
  ['요술봉', 'Wand', `<path d="M216 222l22-56" stroke="#8a5a3b" stroke-width="6" stroke-linecap="round"/>${star(242, 156, 20, '#ffd23f')}`],
  ['풍선', 'Balloon', `<path d="M218 218q20-40 28-80" fill="none" stroke="#1d2150" stroke-width="2"/><ellipse cx="248" cy="108" rx="26" ry="32" fill="#ff6b6b" ${L}/><path d="M236 96q4-10 13-11" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`],
  ['꽃다발', 'Bouquet', `<path d="M204 204l28-4-12 44z" fill="#fff4d6" ${L}/>${flower(206, 196, 12, '#ff8fc4')}${flower(232, 192, 12, '#ffd23f')}${flower(220, 176, 12, '#8fd3ff')}`],
  ['하트 봉', 'Heart wand', `<path d="M216 222l22-56" stroke="#ff8fc4" stroke-width="6" stroke-linecap="round"/>${heart(242, 154, 15, '#ff5d7a')}`],
  ['양산', 'Parasol', `<path d="M218 224l16-108" stroke="#8a5a3b" stroke-width="5" stroke-linecap="round"/><path d="M180 128q10-52 62-44q50 8 46 58q-12-14-26-2q-14-16-28-4q-12-14-28-4q-12-12-26-4z" fill="#b59cff" ${L}/>`],
  ['동화책', 'Book', `<path d="M200 198l26 6 26-6v36l-26 8-26-8z" fill="#2f9be0" ${L}/><path d="M205 204l21 5 21-5v26l-21 6-21-6z" fill="#fff" stroke="#1d2150" stroke-width="2"/><path d="M226 209v27" stroke="#1d2150" stroke-width="2"/>`]
];
// 친구(발밑 오른쪽)
const eyes = (a, b, y) => `${dots([[a, y], [b, y]], 4.5, '#1d2150')}${dots([[a + 1.5, y - 2], [b + 1.5, y - 2]], 1.5, '#fff')}`;
const PET = [
  ['아기 공룡', 'Baby dino', `<path d="M250 402q30 14 44-14q4 34-36 30z" fill="#6fd08c" ${L}/><path d="M278 340l14 4-6 10 12 8-12 8" fill="#ffd23f" ${L}/><ellipse cx="256" cy="392" rx="24" ry="26" fill="#6fd08c" ${L}/><ellipse cx="256" cy="398" rx="13" ry="17" fill="#eaffd0"/><ellipse cx="256" cy="350" rx="30" ry="26" fill="#6fd08c" ${L}/>${eyes(244, 268, 346)}<path d="M248 362q8 6 16 0" fill="none" ${L}/><path d="M236 418h16M262 418h16" ${L}/>`],
  ['꼬마 로봇', 'Little robot', `<path d="M262 332v-14" ${L}/><circle cx="262" cy="314" r="6" fill="#ffd23f" ${L}/><rect x="236" y="332" width="52" height="40" rx="12" fill="#8fd3ff" ${L}/><rect x="244" y="376" width="36" height="30" rx="8" fill="#b8c2d9" ${L}/><path d="M252 406v12M272 406v12M244 386l-12 10M280 386l12 10" ${L}/>${eyes(251, 273, 348)}<path d="M254 361h16" ${L}/>${heart(262, 389, 5, '#ff5d7a')}`],
  ['아기 토끼', 'Bunny', `<g fill="#fff" ${L}><ellipse cx="244" cy="326" rx="9" ry="28"/><ellipse cx="270" cy="326" rx="9" ry="28"/><ellipse cx="257" cy="396" rx="24" ry="22"/><circle cx="257" cy="362" r="27"/></g><path d="M244 312v26M270 312v26" stroke="#ff9ec4" stroke-width="5" stroke-linecap="round"/>${eyes(247, 267, 360)}<path d="M252 374q5 5 5 0q0 5 5 0" fill="none" ${L}/>${dots([[238, 372], [276, 372]], 5, '#ffb3c8')}`],
  ['아기 고양이', 'Kitten', `<path d="M278 402q28-2 18-32" fill="none" stroke="#f0a04b" stroke-width="9" stroke-linecap="round"/><g fill="#ffbf6b" ${L}><ellipse cx="258" cy="396" rx="23" ry="22"/><path d="M232 362l2-34 20 14h8l20-14 2 34q-6 22-26 22t-26-22z"/></g>${eyes(248, 268, 360)}<path d="M253 372q5 5 5 0q0 5 5 0M236 368l-14-3M236 374l-13 3M280 368l14-3M280 374l13 3" fill="none" stroke="#1d2150" stroke-width="2"/>`],
  ['노래 새', 'Songbird', `<g fill="#ffd23f" ${L}><path d="M282 374l18-10-4 24z"/><circle cx="260" cy="374" r="28"/><path d="M262 378q22-4 18 14q-14 8-18-14z" fill="#ffb03a"/></g>${eyes(248, 268, 366)}<path d="M252 376l6 10 6-10z" fill="#ff7a45" ${L}/><path d="M252 402v14M268 402v14" ${L}/><path d="M290 330v-22l14-4v20" fill="none" ${L}/>${dots([[286, 330], [300, 324]], 5, '#1d2150')}`],
  ['아기 유니콘', 'Unicorn', `<g fill="#fff" ${L}><path d="M236 392v26h12v-18h20v18h12v-30z"/><ellipse cx="262" cy="388" rx="26" ry="17"/><circle cx="244" cy="356" r="25"/></g><path d="M236 334l4-30 12 28z" fill="#ffd23f" ${L}/><path d="M260 340q22 4 16 30q-8-2-10-10q-4 8-12 4z" fill="#b59cff" ${L}/><path d="M284 384q22 0 16 26q-14-2-18-18" fill="#ff9ec4" ${L}/>${eyes(233, 252, 354)}<path d="M237 370q6 5 12 0" fill="none" ${L}/>`]
];
export const CATS = [
  ['hair', '머리', 'Hair', HAIR], ['dress', '드레스', 'Dress', DRESS], ['shoes', '신발', 'Shoes', SHOES],
  ['crown', '왕관', 'Crown', CROWN], ['prop', '소품', 'Things', PROP], ['friend', '친구', 'Friend', PET]
];
// 종류마다 앞의 2개는 처음부터, 나머지는 누적 도장으로 열립니다. 도장은 줄지 않습니다.
export const NEED = [0, 0, 5, 10, 20, 30];
const START = { hair: 0, dress: 0, shoes: 0, crown: 0, prop: 0, friend: 0 };
// 벗을 수 있는 것(-1)은 왕관·소품·친구입니다.
const OFF = ['crown', 'prop', 'friend'];

const hairBack = i => `<path d="${HAIR[i][3]}" fill="${HAIR[i][2]}" ${L}/>`;
const hairFront = i => `<path d="M84 134q-4-72 66-74q70 2 66 74q-26-6-40-34q-28 34-92 34z" fill="${HAIR[i][2]}" ${L}/>${HAIR[i][4](HAIR[i][2])}`;
const skirt = i => `<path d="${DRESS[i][4]}" fill="${DRESS[i][2]}" ${L}/>${DRESS[i][5](DRESS[i][3])}`;
const bodice = i => `<path d="M122 206q28-12 56 0l-2 48q-26 8-52 0z" fill="${DRESS[i][2]}" ${L}/><g fill="${DRESS[i][2]}" ${L}><circle cx="120" cy="214" r="13"/><circle cx="180" cy="214" r="13"/></g><path d="M125 250q25 8 50 0" fill="none" stroke="${DRESS[i][3]}" stroke-width="7" stroke-linecap="round"/>`;
const shoe = i => SHOES[i][3](SHOES[i][2]);
// 옷 목록 그림: 같은 그림에서 해당 부분만 잘라 보여줍니다.
const THUMB = {
  hair: i => ['40 40 220 220', hairBack(i) + '<circle cx="150" cy="134" r="60" fill="#ffe3cb"/>' + hairFront(i)],
  dress: i => ['40 190 220 230', skirt(i) + bodice(i)],
  shoes: i => ['112 370 78 56', shoe(i)],
  crown: i => ['88 8 132 96', CROWN[i][2]],
  prop: i => [['186 130 82 100', '190 72 100 156', '186 158 64 92', '190 132 76 96', '172 76 124 154', '194 188 64 62'][i], PROP[i][2]],
  friend: i => ['220 296 90 128', PET[i][2]]
};
const thumb = (cat, i) => { const [box, art] = THUMB[cat](i); return `<svg viewBox="${box}" aria-hidden="true">${art}</svg>`; };

const garden = `<rect x="-400" y="-200" width="1100" height="900" fill="#bfe6ff"/>
  <g fill="#fff"><circle cx="40" cy="55" r="18"/><circle cx="62" cy="48" r="24"/><circle cx="86" cy="58" r="16"/><circle cx="246" cy="34" r="14"/><circle cx="264" cy="28" r="19"/></g>
  <g stroke="#8a7fb8" stroke-width="2"><path d="M196 260V150h70v110z" fill="#f3efff"/><path d="M186 260V128h22v132zM254 260V128h22v132z" fill="#fff"/><path d="M182 130l15-34 15 34zM250 130l15-34 15 34zM214 152l17-44 17 44z" fill="#8a6cff"/><path d="M222 260v-40a9 9 0 0 1 18 0v40z" fill="#c9a0e8"/></g>
  <path d="M-400 262q200-30 400-12q90 8 180-10q150-20 520 10v450H-400z" fill="#8fd67a"/>
  <path d="M10 500q80-190 140-210t140 210z" fill="#ffe7ad"/>
  <g stroke="#7b86ad" stroke-width="2" fill="#dfe6f5"><path d="M2 330h88l-12 26H14zM34 330v-64h24v64zM16 268h60l-10 16H26z"/><path d="M46 262q-26-6-30 30M46 262q26-6 30 30M46 262v-22" fill="none" stroke="#5fb8ee" stroke-width="4"/></g>
  ${flower(284, 340, 12, '#ff8fc4')}${flower(30, 392, 11, '#fff')}${flower(262, 300, 8, '#ffd23f')}${flower(-50, 330, 12, '#ffd23f')}${flower(352, 392, 12, '#b59cff')}`;

const princess = w => `<ellipse cx="150" cy="418" rx="86" ry="11" fill="#00000022"/>
  <g class="pz-hair">${hairBack(w.hair)}</g>
  <g ${L} fill="#ffdcc0"><path d="M132 356h14v50h-14zM156 356h14v50h-14z"/></g>${shoe(w.shoes)}
  <g class="pz-skirt">${skirt(w.dress)}</g>
  <g fill="#ffdcc0" ${L}><path d="M122 212q-24 20-32 52q2 10 12 6q14-28 32-42z"/><path class="pz-arm" d="M178 212q24 16 38 2q10 0 8 10q-18 30-56 8z"/></g>
  ${bodice(w.dress)}
  <circle cx="150" cy="134" r="66" fill="#ffe3cb" ${L}/>${hairFront(w.hair)}
  <g class="pz-eyes">${dots([[126, 138], [174, 138]], 10.5, '#1d2150')}${dots([[129, 134], [177, 134]], 3.5, '#fff')}</g>
  <g fill="#ff9db0" opacity=".65"><circle cx="108" cy="160" r="9"/><circle cx="192" cy="160" r="9"/></g>
  <path d="M138 166q12 12 24 0" fill="none" ${L}/>
  ${w.crown >= 0 ? CROWN[w.crown][2] : ''}${w.prop >= 0 ? `<g class="pz-prop">${PROP[w.prop][2]}</g>` : ''}`;

const HELLO = [
  ['wave', '안녕! 만나서 반가워.', 'Hi! Nice to meet you.'],
  ['spin', '빙그르르! 예쁘지?', 'Twirl! Do you like it?'],
  ['jump', '폴짝! 같이 놀자.', "Jump! Let's play."]
];

export function open() {
  const me = current(), id = me?.id || 'guest', count = myStamps().length;
  const saved = store.get('wear-' + id, null);
  // 저장된 값은 범위를 확인하고, 아직 안 열린 것은 기본 옷으로 바꿉니다.
  const wear = { ...START };
  for (const [k, , , list] of CATS) {
    const v = saved?.[k];
    if (Number.isInteger(v) && v < list.length && (v >= 0 ? NEED[v] <= count : v === -1 && OFF.includes(k))) wear[k] = v;
  }
  const open_ = NEED.filter(n => n <= count).length, fresh = saved && open_ > (saved.seen || 0);
  let cat = 'dress', act = 0, rest = 0, move = 0;
  const save = () => store.set('wear-' + id, { ...wear, seen: Math.max(open_, saved?.seen || 0), at: Date.now() });
  const sound = () => store.get('sound', true);
  const speak = t => { if (!sound()) return; hush(); say(t, who, 0.95, null, 'princess'); };
  app.innerHTML = `<div class="pz">
    <div class="pz-top"><h1>👑 ${T('엘의 공주 정원', "El's Garden")}</h1><span class="pz-stars">★ ${count}</span><button type="button" id="pz-sound"></button><button type="button" id="pz-reset" aria-label="${T('처음 옷', 'Start over')}">↺<span> ${T('처음 옷', 'Start over')}</span></button></div>
    <div class="pz-room">
      <div class="pz-cats" role="group" aria-label="${T('옷 종류', 'Kinds')}">${CATS.map(([k, ko, en]) => `<button type="button" data-cat="${k}">${thumb(k, 0)}<b>${T(ko, en)}</b></button>`).join('')}</div>
      <button type="button" class="pz-stage" id="pz-stage" aria-label="${T('엘 누르기', 'Tap El')}"><svg viewBox="0 0 300 440" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${garden}<g class="pz-walk"><g class="pz-act"><g class="pz-breathe" id="pz-girl"></g></g></g><g class="pz-pet" id="pz-pet"></g></svg><span class="pz-say" id="pz-say" hidden></span></button>
      <div class="pz-items" role="group" aria-label="${T('옷 목록', 'Clothes')}"></div>
    </div>
    <p class="pz-hint" role="status"></p></div>`;
  const $ = s => app.querySelector(s);
  const draw = () => { $('#pz-girl').innerHTML = princess(wear); $('#pz-pet').innerHTML = wear.friend >= 0 ? PET[wear.friend][2] : ''; };
  const items = () => {
    const list = CATS.find(c => c[0] === cat)[3];
    app.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === cat));
    $('.pz-items').innerHTML = list.map((x, i) => {
      const lock = NEED[i] > count, name = T(x[0], x[1]);
      return `<button type="button" data-i="${i}" class="${lock ? 'lock' : ''}" aria-pressed="${wear[cat] === i}" aria-label="${name}${lock ? T(`, 도장 ${NEED[i] - count}개 더`, `, ${NEED[i] - count} more stamps`) : ''}">${thumb(cat, i)}<small>${lock ? `🔒 ${T(`도장 ${NEED[i] - count}개 더`, `${NEED[i] - count} more`)}` : name}</small></button>`;
    }).join('');
  };
  const hint = () => {
    const next = NEED.find(n => n > count);
    $('.pz-hint').innerHTML = next === undefined ? T('🎉 모든 옷이 열렸어요!', '🎉 Everything is open!') : `${T(`도장 ${next - count}개 더 모으면 새 옷이 열려요.`, `${next - count} more stamps open new clothes.`)} <a href="#home">${T('도장 받으러 가기 →', 'Get stamps →')}</a>`;
  };
  const bubble = t => { $('#pz-say').textContent = t; $('#pz-say').hidden = false; clearTimeout(move); move = setTimeout(() => { $('#pz-say').hidden = true; }, 2500); };
  const animate = name => {
    const g = $('.pz-act');
    g.setAttribute('class', 'pz-act'); g.getBoundingClientRect(); g.setAttribute('class', 'pz-act ' + name);
    clearTimeout(act); act = setTimeout(() => g.setAttribute('class', 'pz-act'), 1200);
  };
  // 옷을 고르는 동안에는 가운데에 멈췄다가 다시 걷습니다.
  const stay = () => { $('.pz-stage').classList.add('stay'); clearTimeout(rest); rest = setTimeout(() => $('.pz-stage')?.classList.remove('stay'), 5000); };
  const soundLabel = () => { const name = sound() ? T('소리', 'Sound') : T('소리 꺼짐', 'Muted'); $('#pz-sound').innerHTML = `${sound() ? '🔊' : '🔇'}<span> ${name}</span>`; $('#pz-sound').setAttribute('aria-label', name); $('#pz-sound').setAttribute('aria-pressed', sound()); };
  $('.pz-cats').onclick = e => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.cat; items(); };
  $('.pz-items').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = Number(b.dataset.i);
    if (NEED[i] > count) return bubble(T(`도장 ${NEED[i] - count}개 더 모으면 입을 수 있어!`, `${NEED[i] - count} more stamps and I can wear it!`));
    wear[cat] = wear[cat] === i && OFF.includes(cat) ? -1 : i;
    save(); draw(); items(); stay(); animate('spin');
    $(`.pz-items [data-i="${i}"]`).focus({ preventScroll: true });
  };
  let turn = 0;
  $('#pz-stage').onclick = () => { const [name, ko, en] = HELLO[turn++ % HELLO.length]; animate(name); bubble(T(ko, en)); speak(T(ko, en)); };
  $('#pz-reset').onclick = () => { Object.assign(wear, START); save(); draw(); items(); stay(); animate('spin'); };
  $('#pz-sound').onclick = () => { store.set('sound', !sound()); hush(); soundLabel(); };
  // 태블릿·데스크톱에서는 스크롤 없이 한 화면에 들어오게 높이를 맞춥니다.
  const fit = () => {
    const room = $('.pz-room');
    if (!room) return;
    room.style.height = '';
    if (innerWidth >= 700) room.style.height = Math.max(380, innerHeight - (room.getBoundingClientRect().top + scrollY) - 52) + 'px';
  };
  addEventListener('resize', fit);
  draw(); items(); hint(); soundLabel(); save();
  const later = requestAnimationFrame(fit);
  if (fresh) { confetti(60); bubble(T('새 옷이 열렸어!', 'New clothes are open!')); }
  return () => { removeEventListener('resize', fit); cancelAnimationFrame(later); clearTimeout(act); clearTimeout(rest); clearTimeout(move); hush(); };
}

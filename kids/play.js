// 수학 놀이. 문제와 그림은 모두 기기에서 만듭니다(서버·외부 그림 없음).
// app.js 의 T, who, app, store, say, hush, effect, esc, listen, current, addStamp, myStamps, today 를 함께 씁니다.
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const nm = x => T(x[1], x[2]);
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b); // 받침이 있으면 a, 없으면 b
const opt = (html, label = html) => ({ html: String(html), label: String(label) });
// 정답(맨 앞)과 오답을 섞습니다. 같은 보기는 뺍니다.
const choose = (right, others) => {
  const list = [right];
  for (const o of others) if (list.length < 3 && !list.some(x => x.label === o.label)) list.push(o);
  const options = mix(list);
  return { options, answer: options.indexOf(right) };
};
const nums = (n, unit = '', min = 0) => choose(opt(n + unit), mix([-3, -2, -1, 1, 2, 3].map(d => n + d).filter(x => x >= min)).map(x => opt(x + unit)));

// ── 패턴 잇기
const SETS = [
  [['🔴', '빨강', 'red'], ['🔵', '파랑', 'blue'], ['🟡', '노랑', 'yellow'], ['🟢', '초록', 'green']],
  [['▲', '세모', 'triangle'], ['●', '동그라미', 'circle'], ['■', '네모', 'square'], ['★', '별', 'star']],
  [['🐶', '강아지', 'puppy'], ['🐱', '고양이', 'kitten'], ['🐰', '토끼', 'rabbit'], ['🐸', '개구리', 'frog']],
  [['🍎', '사과', 'apple'], ['🍌', '바나나', 'banana'], ['🍓', '딸기', 'strawberry'], ['🍇', '포도', 'grapes']]
];
function pattern(age) {
  const four = mix(pick(SETS)), unit = pick(age <= 4 ? ['AB'] : age === 5 ? ['AB', 'AAB', 'ABB', 'ABC'] : ['AAB', 'ABB', 'ABC', 'ABAC', 'AABB']);
  const seq = i => four['ABC'.indexOf(unit[i % unit.length])];
  // 규칙이 두 번 나온 뒤를 묻습니다. 6살부터는 가운데 빈칸도 나옵니다.
  const len = unit.length * 2 + rnd(unit.length), gap = age >= 6 && rnd(2) ? unit.length + rnd(unit.length) : len;
  const right = seq(gap), cells = [...Array(len + 1)].map((_, i) => i === gap ? '<b class="gap">?</b>' : `<span>${seq(i)[0]}</span>`).join('');
  const chip = x => opt(`<span class="sym">${x[0]}</span>`, nm(x));
  return {
    key: unit + right[1] + gap, q: gap === len ? ['다음에 올 것은 무엇일까요?', 'What comes next?'] : ['빈칸에 들어갈 것은 무엇일까요?', 'What goes in the gap?'],
    art: `<div class="seq" role="img" aria-label="${[...Array(len + 1)].map((_, i) => i === gap ? '?' : nm(seq(i))).join(', ')}">${cells}</div>`,
    ...choose(chip(right), mix(four.filter(x => x !== right)).map(chip)),
    hint: [`${[...unit].map((_, i) => seq(i)[1]).join(' → ')} 순서로 되풀이돼요.`, `It repeats: ${[...unit].map((_, i) => seq(i)[2]).join(' → ')}.`]
  };
}

// ── 길이·무게 비교
const PENCILS = [['#ffb14a', '주황 연필', 'orange pencil'], ['#7cc7ff', '파란 연필', 'blue pencil'], ['#8fe3b0', '초록 연필', 'green pencil'], ['#f58fd0', '분홍 연필', 'pink pencil']];
const HEAVY = [['🍓', '딸기', 'strawberry'], ['🍎', '사과', 'apple'], ['🍉', '수박', 'watermelon'], ['🚲', '자전거', 'bicycle'], ['🚗', '자동차', 'car']]; // 가벼운 것부터
const pencils = list => {
  const y = list.length * 40;
  return `<svg class="pic" viewBox="0 0 320 ${y + 50}" role="img" aria-label="${list.map(([p, n]) => `${nm(p)} ${n}`).join(', ')}">${list.map(([p, n], i) => `<path d="M10 ${6 + i * 40}h${n * 30 - 14}l14 13l-14 13h-${n * 30 - 14}z" fill="${p[0]}" stroke="#1d2150" stroke-width="2"/>`).join('')}
    <rect x="4" y="${y + 4}" width="312" height="40" rx="4" fill="#fff3bf" stroke="#1d2150" stroke-width="2"/>${[...Array(11)].map((_, i) => `<path d="M${10 + i * 30} ${y + 4}v13" stroke="#1d2150" stroke-width="2"/><text x="${10 + i * 30}" y="${y + 36}" font-size="15" text-anchor="${i > 9 ? 'end' : i ? 'middle' : 'start'}" ${i > 9 ? 'dx="5"' : i ? '' : 'dx="-4"'}>${i}</text>`).join('')}</svg>`;
};
// 저울: 무거운 쪽이 내려갑니다. tilt 1 이면 왼쪽이 무겁고, 0 이면 같습니다.
const scale = (l, r, tilt, label) => {
  const d = tilt * 16, pan = (x, y, s) => `<path d="M${x - 44} ${y}h88l-14 14h-60z" fill="#c9b4ff" stroke="#1d2150" stroke-width="2"/><text x="${x}" y="${y - 5}" text-anchor="middle" font-size="${s.length > 4 ? 17 : 34}">${s}</text>`;
  return `<svg class="pic" viewBox="0 0 280 130" role="img" aria-label="${label}"><path d="M140 50V116M104 118H176M60 ${50 + d}L220 ${50 - d}M60 ${50 + d}v22M220 ${50 - d}v22" stroke="#1d2150" stroke-width="4" fill="none" stroke-linecap="round"/>${pan(60, 72 + d, l)}${pan(220, 72 - d, r)}</svg>`;
};
function compare(age) {
  const chip = p => opt(`<i class="dot" style="background:${p[0]}"></i>${nm(p)}`, nm(p)), thing = x => opt(`${x[0]} ${nm(x)}`, nm(x));
  const kind = pick(age <= 5 ? ['long', 'heavy'] : age === 6 ? ['long', 'read', 'heavy', 'beads'] : ['read', 'diff', 'beads', 'chain']);
  if (kind === 'heavy' || kind === 'chain') {
    const three = mix([0, 1, 2, 3, 4]).slice(0, kind === 'chain' ? 3 : 2).sort((a, b) => a - b).map(i => HEAVY[i]), more = rnd(2);
    const say2 = (a, b) => T(`${josa(a[1], '이', '가')} ${b[1]}보다 무거워요`, `The ${a[2]} is heavier than the ${b[2]}`);
    if (kind === 'heavy') {
      const [a, b] = mix(three), aHeavy = three.indexOf(a) === 1, right = three[more];
      return { key: kind + a[1] + b[1] + more, q: more ? ['어느 것이 더 무거울까요?', 'Which one is heavier?'] : ['어느 것이 더 가벼울까요?', 'Which one is lighter?'], art: scale(a[0], b[0], aHeavy ? 1 : -1, say2(three[1], three[0])), options: [thing(a), thing(b)], answer: right === a ? 0 : 1, hint: ['무거운 쪽이 아래로 내려가요.', 'The heavier side goes down.'] };
    }
    const [lo, mid, hi] = three, right = more ? hi : lo;
    return { key: kind + lo[1] + mid[1] + hi[1] + more, q: more ? ['가장 무거운 것은 무엇일까요?', 'Which one is the heaviest?'] : ['가장 가벼운 것은 무엇일까요?', 'Which one is the lightest?'], art: scale(hi[0], mid[0], 1, say2(hi, mid)) + scale(lo[0], mid[0], -1, say2(mid, lo)), ...choose(thing(right), mix(three.filter(x => x !== right)).map(thing)), hint: [`두 저울에 모두 있는 ${josa(mid[1], '과', '와')} 비교해 봐요.`, `Compare both with the ${mid[2]}.`] };
  }
  if (kind === 'beads') {
    const n = 2 + rnd(age <= 6 ? 4 : 7), x = pick(HEAVY.slice(0, 2));
    return { key: kind + n + x[1], q: [`${josa(x[1], '은', '는')} 구슬 몇 개와 무게가 같을까요?`, `How many marbles weigh the same as the ${x[2]}?`], art: scale(x[0], '●'.repeat(n), 0, T(`${x[1]}, 구슬 ${n}개`, `${x[2]}, ${n} marbles`)).replace(/font-size="(17|34)">●+/, () => `font-size="${n > 5 ? 11 : 16}" fill="#3559c4">${'●'.repeat(n)}`), ...nums(n, T('개', ''), 1), hint: ['저울이 평평하면 무게가 같아요. 구슬을 세어 봐요.', 'A level scale means the same weight. Count the marbles.'] };
  }
  const [a, b] = mix(PENCILS), m = 3 + rnd(8), k = pick([3, 4, 5, 6, 7, 8, 9, 10].filter(x => Math.abs(x - m) >= (age <= 5 ? 2 : 1))), big = m > k ? a : b, small = m > k ? b : a;
  if (kind === 'read') return { key: kind + m, q: [`${josa(a[1], '은', '는')} 몇 칸일까요?`, `How many units long is the ${a[2]}?`], art: pencils([[a, m]]), ...nums(m, T('칸', ''), 1), hint: ['연필 끝이 닿은 자의 숫자를 읽어요.', 'Read the number at the tip of the pencil.'] };
  if (kind === 'diff') return { key: kind + m + k, q: [`${josa(big[1], '은', '는')} ${small[1]}보다 몇 칸 더 길까요?`, `How many units longer is the ${big[2]} than the ${small[2]}?`], art: pencils([[a, m], [b, k]]), ...nums(Math.abs(m - k), T('칸', ''), 1), hint: [`${Math.max(m, k)}에서 ${Math.min(m, k)}를 빼 봐요.`.replace(/(\d+)를/, (_, x) => x + ('013678'.includes(x.at(-1)) ? '을' : '를')), `Take ${Math.min(m, k)} away from ${Math.max(m, k)}.`] };
  const long = rnd(2);
  return { key: kind + m + k + long, q: long ? ['어느 것이 더 길까요?', 'Which one is longer?'] : ['어느 것이 더 짧을까요?', 'Which one is shorter?'], art: pencils([[a, m], [b, k]]), options: [chip(a), chip(b)], answer: (long ? big : small) === a ? 0 : 1, hint: ['왼쪽 끝은 같아요. 오른쪽 끝을 비교해 봐요.', 'The left ends match. Compare the right ends.'] };
}

// ── 시계 읽기
const HOUR = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두'];
const clockText = (h, m) => T(`${h}시${m ? ` ${m}분` : ''}`, m ? `${h}:${String(m).padStart(2, '0')}` : `${h} o'clock`);
const clockSay = (h, m) => T(`${HOUR[h]} 시${m ? ` ${m}분` : ''}`, m ? `${h} ${m < 10 ? 'oh ' : ''}${m}` : `${h} o'clock`);
const face = (h, m, label) => `<svg class="clock" viewBox="-110 -110 220 220" role="img" aria-label="${label}"><circle r="104" fill="#fff" stroke="#1d2150" stroke-width="6"/>${[...Array(60)].map((_, i) => `<path d="M0 -99v${i % 5 ? 5 : 10}" transform="rotate(${i * 6})" stroke="#1d2150" stroke-width="${i % 5 ? 1 : 3}"/>`).join('')}${[...Array(12)].map((_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${(76 * Math.sin(a)).toFixed(1)}" y="${(-76 * Math.cos(a) + 7).toFixed(1)}" text-anchor="middle" font-size="20">${i + 1}</text>`; }).join('')}
  <path class="hh" d="M0 0V-46" transform="rotate(${h * 30 + m / 2})" stroke="#e0305a" stroke-width="11" stroke-linecap="round"/><path class="mh" d="M0 0V-82" transform="rotate(${m * 6})" stroke="#3559c4" stroke-width="6" stroke-linecap="round"/><circle r="8" fill="#1d2150"/></svg>`;
const KEYS = () => `<p class="keys"><span class="badge">${T('짧은 빨간 바늘 = 시', 'Short red hand = hour')}</span> <span class="badge">${T('긴 파란 바늘 = 분', 'Long blue hand = minutes')}</span></p>`;
// 긴바늘 힌트: 30분, 5분 단위, 1분 단위에 맞춰 알려 줍니다.
const LONG = m => m === 30 ? ['긴바늘이 6에 있으면 30분이에요.', 'Long hand on 6 means 30 minutes.'] : m % 5 ? ['긴바늘은 큰 숫자 하나에 5분, 작은 눈금 하나에 1분이에요.', 'For the long hand, each number is 5 minutes and each small mark is 1 minute.'] : ['긴바늘은 숫자 하나에 5분이에요. 5씩 뛰어 세요.', 'For the long hand, each number is 5 minutes. Count by 5s.'];
function clock(age, n) {
  // 정각 → 30분 → 5분 → 1분. 한 번 하는 동안에도 뒤로 갈수록 조금 어려워집니다.
  const step = age <= 6 ? (n < 2 ? 60 : 30) : age === 7 ? (n < 2 ? 30 : 5) : age === 8 ? 5 : n < 2 ? 5 : 1;
  const h = 1 + rnd(12), m = step === 60 ? 0 : step === 30 ? (age <= 6 ? 30 : rnd(2) * 30) : step * (1 + rnd(60 / step - 1));
  const hint = [m ? `짧은바늘이 ${h}${'013678'.includes(String(h).at(-1)) ? '을' : '를'} 지났어요. ${LONG(m)[0]}` : `긴바늘이 12에 있으면 정각이에요. 짧은바늘은 ${h}에 있어요.`, m ? `The short hand is past ${h}. ${LONG(m)[1]}` : `Long hand on 12 means o'clock. The short hand is on ${h}.`];
  if (n % 2) return { key: 's' + h + m, q: [`바늘을 돌려 ${h}시${m ? ` ${m}분` : ''}${m ? '을' : '를'} 만들어요.`, `Turn the hands to ${clockText(h, m)}.`], speak: [`바늘을 돌려 ${HOUR[h]} 시${m ? ` ${m}분을` : '를'} 만들어요.`, `Turn the hands to ${clockSay(h, m)}.`], set: { h, m, step: step === 60 ? 30 : step } };
  const next = h % 12 + 1, prev = (h + 10) % 12 + 1, alt = step >= 30 ? (m ? 0 : 30) : (m + (step === 1 ? pick([1, 5, 10]) : 10)) % 60;
  return { key: 'r' + h + m, q: ['몇 시일까요?', 'What time is it?'], art: face(h, m, T('시계', 'Clock')) + KEYS(), ...choose(opt(clockText(h, m)), mix([[next, m], [prev, m], [h, alt]]).map(x => opt(clockText(...x)))), hint };
}
// 바늘 돌리기: 손가락과 마우스로 끌거나 단추로 움직입니다.
function clockSet(box, { h, m, step }, done) {
  let H = 12, M = 0, hold = null;
  box.innerHTML = face(H, M, T('바늘을 돌리는 시계', 'Clock with moving hands')) + KEYS() + `<div class="row turn"><button type="button" data-t="h">${T('시 +1', 'Hour +1')}</button><button type="button" data-t="m">${T(`분 +${step}`, `Min +${step}`)}</button><button type="button" class="on" data-t="ok">${T('다 맞췄어요', 'Done')}</button></div>`;
  const svg = box.querySelector('svg');
  const paint = () => {
    svg.querySelector('.hh').setAttribute('transform', `rotate(${H * 30 + M / 2})`);
    svg.querySelector('.mh').setAttribute('transform', `rotate(${M * 6})`);
  };
  const at = e => { const r = svg.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return { deg: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360, far: Math.hypot(x, y) / (r.width / 2) }; };
  const gapOf = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  const turn = deg => {
    if (hold === 'm') M = Math.round(deg / 6 / step) * step % 60;
    else H = (Math.round((deg - M / 2) / 30) + 11) % 12 + 1;
    paint();
  };
  svg.onpointerdown = e => {
    const p = at(e), a = gapOf(p.deg, (H * 30 + M / 2) % 360), b = gapOf(p.deg, M * 6);
    // 두 바늘이 겹치면 안쪽은 짧은바늘, 바깥쪽은 긴바늘을 잡습니다.
    hold = Math.abs(a - b) < 15 ? (p.far < 0.45 ? 'h' : 'm') : a < b ? 'h' : 'm';
    e.preventDefault();
    try { svg.setPointerCapture(e.pointerId); } catch {}
  };
  svg.onpointermove = e => { if (hold) turn(at(e).deg); };
  svg.onpointerup = svg.onpointercancel = () => { hold = null; };
  box.querySelector('.turn').onclick = e => {
    const t = e.target.closest('button')?.dataset.t;
    if (t === 'h') H = H % 12 + 1;
    if (t === 'm') M = (M + step) % 60;
    if (t === 'ok') return done(H === h && M === m, H !== h && M !== m ? T('두 바늘을 다시 봐요. 짧은바늘은 시, 긴바늘은 분이에요.', 'Check both hands. Short is hours, long is minutes.') : H !== h ? T(`긴바늘은 맞았어요! 짧은바늘을 ${h} 쪽으로 돌려요.`, `The long hand is right! Turn the short hand to ${h}.`) : T(m ? `짧은바늘은 맞았어요! ${LONG(m)[0]}` : '짧은바늘은 맞았어요! 정각이면 긴바늘이 12에 있어요.', m ? `The short hand is right! ${LONG(m)[1]}` : "The short hand is right! At o'clock the long hand is on 12."));
    paint();
  };
}

// ── 그래프 읽기
const TOPICS = [
  { name: ['우리 반이 좋아하는 과일', 'Fruit our class likes'], unit: ['명', 'children'], how: (x) => [`${josa(x[1], '을', '를')} 좋아하는 친구는 몇 명일까요?`, `How many children like ${x[3]}?`], list: [['🍎', '사과', 'apple', 'apples'], ['🍌', '바나나', 'banana', 'bananas'], ['🍓', '딸기', 'strawberry', 'strawberries'], ['🍇', '포도', 'grapes', 'grapes'], ['🍉', '수박', 'watermelon', 'watermelon']] },
  { name: ['농장에 사는 동물', 'Animals on the farm'], unit: ['마리', 'animals'], how: (x) => [`${josa(x[1], '은', '는')} 몇 마리일까요?`, `How many ${x[3]} are there?`], list: [['🐔', '닭', 'chicken', 'chickens'], ['🐷', '돼지', 'pig', 'pigs'], ['🐮', '소', 'cow', 'cows'], ['🐑', '양', 'sheep', 'sheep'], ['🦆', '오리', 'duck', 'ducks']] }
];
function graph(age) {
  const t = pick(TOPICS), items = mix(t.list).slice(0, age <= 7 ? 3 : 4), each = age <= 7 ? 1 : 2, bar = rnd(2);
  const vals = mix([1, 2, 3, 4, 5, 6].map(v => bar && age >= 9 ? v + rnd(2) * 4 : v * (bar ? 1 : each)).filter((v, i, a) => a.indexOf(v) === i)).slice(0, items.length);
  const rows = items.map((x, i) => [x, vals[i]]), u = T(t.unit[0], ''), tick = age >= 9 ? 2 : 1, top = Math.ceil(Math.max(...vals) / 2) * 2, H = 170, say2 = rows.map(([x, v]) => `${nm(x)} ${v}`).join(', ');
  const art = bar
    ? `<svg class="pic" viewBox="0 0 320 236" role="img" aria-label="${say2}">${[...Array(top / tick + 1)].map((_, i) => `<path d="M34 ${196 - i * tick * H / top}H314" stroke="${i ? '#d5d8ea' : '#1d2150'}"/><text x="26" y="${201 - i * tick * H / top}" text-anchor="end" font-size="14">${i * tick}</text>`).join('')}${rows.map(([x, v], i) => { const w = 280 / rows.length, cx = 34 + w * (i + .5); return `<path d="M${cx - 20} 196v-${v * H / top - 4}q0-4 4-4h32q4 0 4 4v${v * H / top - 4}z" fill="#3f7fe0"/><text x="${cx}" y="226" text-anchor="middle" font-size="25">${x[0]}</text>`; }).join('')}</svg>`
    : `<div class="picto" role="img" aria-label="${say2}">${rows.map(([x, v]) => `<div><b>${esc(nm(x))}</b><span>${x[0].repeat(v / each)}</span></div>`).join('')}</div>${each > 1 ? `<p class="keys"><span class="badge">${T(`그림 1개 = ${each}${t.unit[0]}`, `1 picture = ${each}`)}</span></p>` : ''}`;
  const sort = [...rows].sort((a, b) => b[1] - a[1]), thing = x => opt(`${x[0]} ${nm(x)}`, nm(x));
  const kind = pick(age <= 7 ? ['most', 'least', 'count'] : age === 8 ? ['most', 'count', 'diff'] : ['count', 'diff', 'sum']);
  const base = { art: `<p class="cap">${T(...t.name)}${bar && t.unit ? T(` (${t.unit[0]})`, '') : ''}</p>${art}` }, key = kind + say2 + bar;
  const read = bar ? ['막대 끝에서 왼쪽 숫자를 읽어요.', 'Look from the top of the bar to the number on the left.'] : each > 1 ? [`그림 1개가 ${each}${t.unit[0]}예요. ${each}씩 뛰어 세요.`.replace('명예요', '명이에요'), `Each picture is ${each}. Count by ${each}s.`] : ['그림을 하나씩 세어 봐요.', 'Count the pictures one by one.'];
  if (kind === 'most' || kind === 'least') {
    const right = kind === 'most' ? sort[0][0] : sort.at(-1)[0];
    return { ...base, key, q: kind === 'most' ? ['가장 많은 것은 무엇일까요?', 'Which one has the most?'] : ['가장 적은 것은 무엇일까요?', 'Which one has the fewest?'], ...choose(thing(right), mix(items.filter(x => x !== right)).map(thing)), hint: bar ? (kind === 'most' ? ['가장 높은 막대를 찾아봐요.', 'Find the tallest bar.'] : ['가장 낮은 막대를 찾아봐요.', 'Find the shortest bar.']) : kind === 'most' ? ['그림이 가장 긴 줄을 찾아봐요.', 'Find the longest row.'] : ['그림이 가장 짧은 줄을 찾아봐요.', 'Find the shortest row.'] };
  }
  const [a, b] = mix(rows).slice(0, 2).sort((x, y) => y[1] - x[1]);
  if (kind === 'count') return { ...base, key: key + a[0][1], q: t.how(a[0]), ...nums(a[1], u), hint: read };
  if (kind === 'diff') return { ...base, key: key + a[0][1] + b[0][1], q: [`${josa(a[0][1], '은', '는')} ${b[0][1]}보다 몇 ${t.unit[0]} 더 많을까요?`, `How many more for ${a[0][3]} than ${b[0][3]}?`], ...nums(a[1] - b[1], u), hint: [`${a[1]}에서 ${b[1]}만큼 빼 봐요.`, `Take ${b[1]} away from ${a[1]}.`] };
  const all = vals.reduce((x, y) => x + y);
  return { ...base, key, q: [`모두 몇 ${t.unit[0]}일까요?`, 'How many altogether?'], ...nums(all, u), hint: [`${vals.join(' + ')}를 더해 봐요.`.replace(/(\d+)를/, (_, x) => x + ('013678'.includes(x.at(-1)) ? '을' : '를')), `Add ${vals.join(' + ')}.`] };
}

export const GAMES = [
  { id: 'pattern', icon: '🔴', name: ['패턴 잇기', 'Patterns'], from: 3, to: 6, make: pattern },
  { id: 'compare', icon: '📏', name: ['길이·무게 비교', 'Length and weight'], from: 4, to: 8, make: compare },
  { id: 'clock', icon: '🕒', name: ['시계 읽기', 'Tell the time'], from: 6, to: 9, make: clock },
  { id: 'graph', icon: '📊', name: ['그래프 읽기', 'Read a graph'], from: 7, to: 13, make: graph }
];
const ROUNDS = 5;
const stampId = (g, me) => `play-${g.id}-${me.id}-${today()}`;

// 놀이 고르기: 나이에 맞는 놀이를 먼저 보여 줍니다.
export function menu(me) {
  const done = doneSet(), got = g => myStamps().some(x => x.id === stampId(g, me)), fits = g => me.age >= g.from && me.age <= g.to;
  const card = g => `<a href="#math/${g.id}" class="${fits(g) ? '' : 'other'} ${done.has('play:' + g.id) ? 'is-done' : ''}"><i aria-hidden="true">${g.icon}</i>${T(...g.name)}<small>${got(g) ? T('오늘 도장 ✓', 'Stamp earned ✓') : T(`${g.from}~${g.to}살`, `Ages ${g.from}-${g.to}`)}</small></a>`;
  const mine = GAMES.filter(fits), other = GAMES.filter(g => !fits(g));
  const band = bandOf(me.age), bank = MATH.bank(me.age), solved = bank.filter(q => done.has('math:' + q.id)).length;
  app.innerHTML = `<h1>${T('수학', 'Math')} <span class="badge">${T(...BANDS[band])}</span></h1>${bandTabs(band)}${me.age < 6 ? `<p>${T('👨‍👩‍👧 어른과 함께 해요.', '👨‍👩‍👧 Play with a grown-up.')}</p>` : ''}
    <a class="btn on bank ${solved === bank.length ? 'is-done' : ''}" href="#math/quiz">📘 ${T(`${BANDS[band][0]} 100문제 (${solved}/${bank.length})`, `${BANDS[band][1]}: 100 questions (${solved}/${bank.length})`)}</a>
    ${mine.length ? `<h2>${T(`${BANDS[band][0]}에게 맞는 놀이`, `Games for ${BANDS[band][1]}`)}</h2><div class="plays">${mine.map(card).join('')}</div>` : ''}
    ${other.length ? `<h2>${T('다른 단계 놀이', 'Games for other levels')}</h2><div class="plays">${other.map(card).join('')}</div>` : ''}`;
  app.querySelector('.bands').onclick = e => { const b = e.target.closest('[data-band]'); if (b) { mathPick = { id: me.id, band: b.dataset.band }; route(); } };
}

// 한 번에 5문제. 틀리면 힌트를 주고 다시 고르며, 점수는 깎지 않습니다. 돌려주는 함수는 화면을 나갈 때 부릅니다.
export function open(id, me) {
  const g = GAMES.find(x => x.id === id), seen = new Set();
  let n = 0, first = 0, wait = 0, shut = false;
  const next = () => { let q; for (let i = 0; i < 40; i++) { q = g.make(me.age, n); if (!seen.has(q.key)) break; } seen.add(q.key); return q; };
  const draw = () => {
    const q = next(), text = q.q[who === 'en' ? 1 : 0];
    let missed = false, over = false;
    app.innerHTML = `<h1>${T(...g.name)} <span class="badge">${n + 1} / ${ROUNDS}</span></h1>${me.age < 6 ? `<p>${T('👨‍👩‍👧 어른과 함께 해요.', '👨‍👩‍👧 Play with a grown-up.')}</p>` : ''}
      <div class="play"><div class="card quiz"><div id="ask">${esc(text)}</div>${listen('id="hear"', T('들려줘', 'Read it to me'))}${q.art || '<div id="set"></div>'}</div>
      <div>${q.options ? `<div class="answers ${q.options.length === 2 ? 'two' : ''}">${q.options.map((o, i) => `<button type="button" data-n="${i}" aria-label="${esc(o.label)}">${o.html}</button>`).join('')}</div>` : ''}<p id="result" role="status"></p></div></div>`;
    const result = document.getElementById('result'), ask = () => say((q.speak || q.q)[who === 'en' ? 1 : 0], who, 0.85);
    document.getElementById('hear').onclick = ask;
    if (me.age <= 5 && store.get('sfx', true)) ask();
    const good = () => {
      over = true;
      if (!missed) first++;
      effect('good');
      result.textContent = T('정답이에요! 🎉', 'Correct! 🎉');
      app.querySelectorAll('.play .answers button, .turn button').forEach(b => { b.disabled = true; });
      wait = setTimeout(() => { if (!shut) ++n < ROUNDS ? draw() : finish(); }, 1000);
    };
    const bad = hint => { missed = true; effect('bad'); result.textContent = T('💡 힌트: ', '💡 Hint: ') + hint; };
    if (q.set) clockSet(document.getElementById('set'), q.set, (ok, hint) => { if (!over) ok ? good() : bad(hint); });
    else app.querySelector('.answers').onclick = e => {
      const b = e.target.closest('button');
      if (!b || over) return;
      if (Number(b.dataset.n) === q.answer) { b.classList.add('right'); good(); }
      else { b.classList.add('wrong'); b.disabled = true; bad(q.hint[who === 'en' ? 1 : 0]); }
    };
  };
  const finish = () => {
    markDone('play:' + g.id);
    const fresh = addStamp(stampId(g, me), 'math', T(...g.name));
    app.innerHTML = `<h1>${T('참 잘했어요!', 'Well done!')}</h1><div class="card" style="text-align:center;font-size:calc(var(--h)*22px)"><div style="font-size:60px" aria-hidden="true">⭐</div>${fresh ? T('도장 1개를 받았어요.', 'You earned a stamp.') : T('오늘 이 놀이의 도장은 이미 받았어요.', "You already have today's stamp for this game.")}<br><small>${T(`한 번에 맞힌 문제 ${first} / ${ROUNDS}`, `First try: ${first} / ${ROUNDS}`)}</small></div>
      <div class="row" style="justify-content:center"><button type="button" id="again" class="on">${T('다시 5문제', '5 more')}</button><a class="btn" href="#math">${T('다른 놀이', 'Other games')}</a></div>`;
    document.getElementById('again').onclick = () => { n = first = 0; seen.clear(); hush(); draw(); scrollTo(0, 0); };
  };
  draw();
  return () => { shut = true; clearTimeout(wait); };
}

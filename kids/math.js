// 나이별 100문제 문제은행. 정해진 순서로 만들어지므로 언제 열어도 같은 문제은행입니다.
(() => {
const rng = seed => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const THINGS = [['🍎','사과','apple'],['🍌','바나나','banana'],['🍓','딸기','strawberry'],['🍊','귤','orange'],['🐶','강아지','puppy'],['🐱','고양이','kitten'],['🐰','토끼','rabbit'],['🐻','곰','bear'],['🐸','개구리','frog'],['🐥','병아리','chick'],['🐟','물고기','fish'],['🦋','나비','butterfly'],['🌷','꽃','flower'],['⭐','별','star'],['🎈','풍선','balloon'],['🚗','자동차','car'],['⚽','공','ball'],['🍪','과자','cookie'],['🦕','공룡','dinosaur'],['🤖','로봇','robot']];
const COLORS = [['🔴','빨강','red'],['🟠','주황','orange'],['🟡','노랑','yellow'],['🟢','초록','green'],['🔵','파랑','blue'],['🟣','보라','purple']];
const SHAPES = [['●','동그라미','circle'],['▲','세모','triangle'],['■','네모','square'],['★','별 모양','star'],['♥','하트','heart'],['◆','마름모','diamond']];
const same = v => ({ ko: String(v), en: String(v) });
const item = (ko, en, options, answer, hintKo, hintEn, show) => ({ q: { ko, en }, show: show || '', options, answer, hint: { ko: hintKo, en: hintEn } });

// 정답 하나와 서로 다른 오답 두 개. 순서는 문제마다 섞습니다.
function choices(r, right, others) {
  const list = [right];
  for (let guard = 0; list.length < 3 && guard < 500; guard++) {
    const o = others[Math.floor(r() * others.length)];
    if (!list.some(x => x.ko === o.ko)) list.push(o);
  }
  const at = Math.floor(r() * 3);
  list.splice(at, 0, list.shift());
  return [list, at];
}
const near = (n, min = 0) => [-10, -3, -2, -1, 1, 2, 3, 10].map(d => n + d).filter(x => x >= min).map(same);
const num = (r, ko, en, n, hintKo, hintEn, show, min) => item(ko, en, ...choices(r, same(n), near(n, min)), hintKo, hintEn, show);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const pairs = (a, b) => a.flatMap(x => b.map(y => [x, y]));

const count = (r, max, min = 1) => pairs(THINGS, range(min, max)).map(([t, n]) => num(r, '모두 몇 개일까요?', 'How many are there?', n, '손가락으로 하나씩 짚으며 세어 봐요.', 'Point and count one by one.', t[0].repeat(n), 1));
const find = (r, set, ko, en) => set.map(t => item(ko(t), en(t), ...choices(r, { ko: t[0], en: t[0] }, set.map(x => ({ ko: x[0], en: x[0] }))), '그림을 하나씩 살펴봐요.', 'Look at each picture.'));
const animals = r => find(r, THINGS, t => `'${t[1]}' 그림은 어느 것일까요?`, t => `Which one is the ${t[2]}?`);
const colors = r => find(r, COLORS, t => `${t[1]} 동그라미는 어느 것일까요?`, t => `Which circle is ${t[2]}?`);
const shapes = r => find(r, SHAPES, t => `${t[1]}는 어느 것일까요?`, t => `Which one is the ${t[2]}?`);
const more = (r, max) => pairs(THINGS, pairs(range(1, max), range(1, max)).filter(([a, b]) => a !== b)).map(([t, [a, b]]) => {
  const g = [t[0].repeat(a), t[0].repeat(b)], right = a > b ? 0 : 1;
  return item('어느 쪽이 더 많을까요?', 'Which group has more?', [{ ko: '위', en: 'Top' }, { ko: '아래', en: 'Bottom' }, { ko: '똑같아요', en: 'Same' }], right, '하나씩 짝을 지어 봐요.', 'Match them one by one.', g.join('\n'));
});
const bigger = (r, max) => pairs(range(1, max), range(1, max)).filter(([a, b]) => a !== b).map(([a, b]) => item(`${a}와 ${b} 중 더 큰 수는?`, `Which is bigger, ${a} or ${b}?`, ...choices(r, same(Math.max(a, b)), [same(Math.min(a, b)), ...range(1, Math.max(a, b) - 1).map(same), same(0)]), '수를 순서대로 말해 봐요.', 'Say the numbers in order.'));
const next = (r, max, step = 1) => range(1, max).map(n => num(r, `${n}, ${n + step}, ${n + 2 * step}, 다음 수는?`, `What comes next: ${n}, ${n + step}, ${n + 2 * step}, …?`, n + 3 * step, `${step}씩 커지고 있어요.`, `It goes up by ${step}.`));
const add = (r, list) => list.map(([a, b]) => num(r, `${a} + ${b} = ?`, `${a} + ${b} = ?`, a + b, '큰 수에서 이어 세어 봐요.', 'Count on from the bigger number.'));
const sub = (r, list) => list.map(([a, b]) => num(r, `${a} − ${b} = ?`, `${a} − ${b} = ?`, a - b, '큰 수에서 거꾸로 세어 봐요.', 'Count back from the bigger number.'));
const mul = (r, list) => list.map(([a, b]) => num(r, `${a} × ${b} = ?`, `${a} × ${b} = ?`, a * b, `${a}를 ${b}번 더해 봐요.`, `Add ${a}, ${b} times.`));
const div = (r, list) => list.map(([b, c]) => num(r, `${b * c} ÷ ${b} = ?`, `${b * c} ÷ ${b} = ?`, c, `${b} × ? = ${b * c}`, `${b} × ? = ${b * c}`));
const clock = (r, half) => range(1, 12).flatMap(h => (half ? [0, 1] : [0]).map(m => {
  const t = x => ({ ko: `${x}시${m ? ' 30분' : ''}`, en: `${x}:${m ? '30' : '00'}` });
  return item('시계는 몇 시일까요?', 'What time is it?', ...choices(r, t(h), range(1, 12).map(t)), '짧은 바늘을 먼저 봐요.', 'Look at the short hand first.', String.fromCodePoint((m ? 0x1F55C : 0x1F550) + h - 1));
}));
const part = r => pairs([2, 3, 4, 5, 10], range(2, 9)).map(([d, k]) => num(r, `${d * k}의 1/${d}은 얼마일까요?`, `What is 1/${d} of ${d * k}?`, k, `${d * k}를 ${d}묶음으로 똑같이 나눠 봐요.`, `Split ${d * k} into ${d} equal groups.`));
const fraction = r => [4, 5, 6, 7, 8, 9].flatMap(d => pairs(range(1, d - 2), range(1, d - 2)).filter(([a, b]) => a + b < d).map(([a, b]) => {
  const f = n => same(`${n}/${d}`);
  return item(`${a}/${d} + ${b}/${d} = ?`, `${a}/${d} + ${b}/${d} = ?`, ...choices(r, f(a + b), [...range(1, d).map(f), same(`${a + b}/${d * 2}`)]), '분모는 그대로 두고 분자끼리 더해요.', 'Keep the bottom number. Add the top numbers.');
}));
const story = r => pairs(range(3, 12), range(2, 9)).flatMap(([a, b]) => [
  num(r, `한 상자에 연필이 ${a}자루씩 있어요. ${b}상자에는 모두 몇 자루일까요?`, `Each box has ${a} pencils. How many pencils are in ${b} boxes?`, a * b, '곱셈으로 생각해 봐요.', 'Think of multiplication.'),
  num(r, `구슬 ${a * b}개를 ${b}명이 똑같이 나누면 한 명은 몇 개일까요?`, `${b} children share ${a * b} marbles equally. How many does each get?`, a, '나눗셈으로 생각해 봐요.', 'Think of division.')
]);

// 고학년(11~13살): 소수, 약수·배수, 넓이, 분모가 다른 분수, 백분율, 비, 방정식
const dec = n => same((n / 10).toFixed(1));
const decimal = r => pairs(range(11, 68), range(3, 29)).filter(([a, b]) => a % 10 && b % 10).flatMap(([a, b], i) => {
  const plus = i % 2 === 0 || a <= b, v = plus ? a + b : a - b, sign = plus ? '+' : '−';
  const q = `${(a / 10).toFixed(1)} ${sign} ${(b / 10).toFixed(1)} = ?`;
  return [item(q, q, ...choices(r, dec(v), [-10, -2, -1, 1, 2, 10].map(d => v + d).filter(x => x >= 0).map(dec)), '소수점의 자리를 맞춰 계산해요.', 'Line up the decimal points.')];
});
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a * b / gcd(a, b);
const multiple = r => pairs(range(4, 24), range(4, 24)).filter(([a, b]) => a < b && gcd(a, b) > 1).flatMap(([a, b]) => [
  num(r, `${a}와 ${b}의 최대공약수는?`, `What is the greatest common factor of ${a} and ${b}?`, gcd(a, b), '두 수를 모두 나눌 수 있는 가장 큰 수예요.', 'The biggest number that divides both.', '', 1),
  num(r, `${a}와 ${b}의 최소공배수는?`, `What is the least common multiple of ${a} and ${b}?`, lcm(a, b), '두 수의 배수 중 처음으로 같은 수예요.', 'The first number that is a multiple of both.', '', 1)
]);
const area = r => pairs(range(4, 19), range(4, 14)).flatMap(([a, b]) => [
  num(r, `가로 ${a}cm, 세로 ${b}cm인 직사각형의 넓이는 몇 ㎠일까요?`, `A rectangle is ${a} cm by ${b} cm. What is its area in cm²?`, a * b, '가로와 세로를 곱해요.', 'Multiply the width by the height.'),
  ...(a * b % 2 ? [] : [num(r, `밑변 ${a}cm, 높이 ${b}cm인 삼각형의 넓이는 몇 ㎠일까요?`, `A triangle has base ${a} cm and height ${b} cm. What is its area in cm²?`, a * b / 2, '밑변 × 높이를 2로 나눠요.', 'Base times height, divided by 2.')])
]);
const frac = (n, d) => { const g = gcd(n, d); return same(d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`); };
const unlike = r => pairs([2, 3, 4, 5, 6, 8], [2, 3, 4, 5, 6, 8]).filter(([p, q]) => p < q).flatMap(([p, q]) => pairs(range(1, p - 1), range(1, q - 1)).map(([a, b]) => {
  const n = a * q + b * p, d = p * q, right = frac(n, d), text = `${a}/${p} + ${b}/${q} = ?`;
  const others = [frac(a + b, p + q), ...[-2, -1, 1, 2].map(k => frac(Math.max(1, n + k), d))].filter(o => o.ko !== right.ko);
  return item(text, text, ...choices(r, right, others), '분모를 같게 만든 뒤 더해요.', 'Make the bottom numbers the same first.');
}));
const percent = r => pairs([10, 20, 25, 30, 40, 50, 60, 75, 80], range(2, 24).map(x => x * 20)).map(([p, n]) => num(r, `${n}의 ${p}%는 얼마일까요?`, `What is ${p}% of ${n}?`, n * p / 100, `${n} × ${p} ÷ 100 으로 계산해요.`, `Work out ${n} × ${p} ÷ 100.`));
const ratio = r => pairs(pairs(range(1, 7), range(2, 9)).filter(([a, b]) => a !== b && gcd(a, b) === 1), range(2, 9)).map(([[a, b], k]) => num(r, `${a} : ${b} = ${a * k} : ?`, `${a} : ${b} = ${a * k} : ?`, b * k, `앞의 수가 ${k}배가 되었어요.`, `The first number was multiplied by ${k}.`));
const equation = r => pairs(range(2, 9), pairs(range(2, 15), range(1, 30))).filter((_, i) => i % 7 === 0).map(([a, [x, b]]) => num(r, `${a} × □ + ${b} = ${a * x + b} 일 때 □는?`, `${a} × □ + ${b} = ${a * x + b}. What is □?`, x, `먼저 ${b}를 빼고 ${a}로 나눠요.`, `Subtract ${b}, then divide by ${a}.`));

const PLAN = {
  1: r => [[animals(r), 20], [colors(r), 6], [shapes(r), 6], [count(r, 4), 68]],
  2: r => [[count(r, 6), 60], [more(r, 4), 40]],
  3: r => [[count(r, 8, 3), 45], [more(r, 6), 45], [shapes(r), 6], [colors(r), 4]],
  4: r => [[count(r, 10, 4), 40], [bigger(r, 10), 40], [next(r, 20), 20]],
  5: r => [[add(r, pairs(range(1, 9), range(1, 9)).filter(([a, b]) => a + b <= 10)), 45], [bigger(r, 20), 30], [next(r, 40, 2), 25]],
  6: r => [[add(r, pairs(range(2, 19), range(2, 19)).filter(([a, b]) => a + b > 10 && a + b <= 20)), 40], [sub(r, pairs(range(5, 20), range(1, 10)).filter(([a, b]) => a > b)), 48], [clock(r), 12]],
  7: r => [[add(r, pairs(range(11, 89), range(11, 89)).filter(([a, b]) => a + b <= 100)), 38], [sub(r, pairs(range(21, 99), range(11, 79)).filter(([a, b]) => a > b)), 38], [clock(r, true), 24]],
  8: r => [[mul(r, pairs(range(2, 9), range(1, 9))), 55], [div(r, pairs(range(2, 9), range(2, 9))), 45]],
  9: r => [[mul(r, pairs(range(12, 49), range(2, 9))), 35], [div(r, pairs(range(2, 9), range(11, 25))), 35], [part(r), 30]],
  10: r => [[mul(r, pairs(range(11, 39), range(11, 29))), 30], [fraction(r), 30], [story(r), 40]],
  11: r => [[decimal(r), 35], [multiple(r), 35], [area(r), 30]],
  12: r => [[decimal(r), 20], [unlike(r), 25], [percent(r), 30], [area(r), 25]],
  13: r => [[percent(r), 25], [ratio(r), 25], [equation(r), 25], [unlike(r), 25]]
};

const cache = {};
function bank(age) {
  if (cache[age]) return cache[age];
  const r = rng(1000 + age * 97), seen = new Set(), out = [];
  const key = q => q.q.ko + '|' + q.show;
  for (const [list, n] of PLAN[age](r)) {
    const mixed = list.map(q => [r(), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    let taken = 0;
    for (const q of mixed) {
      if (taken === n) break;
      if (seen.has(key(q))) continue;
      seen.add(key(q));
      out.push({ ...q, id: `${age}-${out.length}` });
      taken++;
    }
  }
  return cache[age] = out;
}
// 최근에 푼 문제를 빼고 무작위로 고릅니다.
function pick(age, recent, n = 5) {
  const all = bank(age);
  let pool = all.filter(q => !recent.includes(q.id));
  if (pool.length < n) pool = all;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, n);
}
globalThis.MATH = { bank, pick };
})();

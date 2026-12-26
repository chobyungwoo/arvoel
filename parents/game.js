// 보호자용 킬링타임 게임 3개. 그림은 이모지·도형, 소리는 기기에서 만듭니다. 내 최고 점수는 이 기기에, 오늘 10위 안에 든 점수와 이름만 서버에 이틀 동안 둡니다.
const $ = id => document.getElementById(id);
const load = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
let en = (new URLSearchParams(location.search).get('lang') || load('lang', 'ko')) === 'en';
const T = (ko, e) => en ? e : ko;
const W = 360, H = 560, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const GAMES = {
  poop: { icon: '💩', name: ['똥 피하기', 'Poop Dodge'], how: ['좌우로 움직여 똥을 피하세요.', 'Move left and right. Dodge the poop.'] },
  meteor: { icon: '☄️', name: ['운석 피하기', 'Meteor Dodge'], how: ['사방에서 오는 운석을 피하세요.', 'Meteors come from every side. Dodge them.'] },
  tower: { icon: '🏗️', name: ['탑 쌓기', 'Stack Tower'], how: ['때맞춰 눌러 블록을 쌓으세요.', 'Tap at the right moment to stack.'] }
};
let id = null, S = null, mode = 'menu', ctx = null, raf = 0, prev = 0, endAt = 0, muted = load('arv-game-mute', '') === '1', audio = null;
const keys = {};

function beep(freq, len = .08, type = 'square', to = freq) {
  if (muted) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(audio.destination); o.start(); o.stop(t + len);
  } catch {}
}
const best = () => Number(load('arv-game-' + id, 0)) || 0;
const pop = (text, x, y) => S.pops.push({ text, x, y, t: .8 });

function reset() {
  S = { t: 0, score: 0, best: best(), pops: [], obs: [], next: .6, gift: rnd(12, 18), shield: false, safe: 0,
    x: W / 2, y: id === 'poop' ? H - 46 : H / 2, blocks: [{ x: 90, w: 180 }], cur: { x: 0, w: 180 }, dir: 1, combo: 0, cam: 0, cuts: [] };
}

// 처음 10초는 천천히, 그 뒤로 점점 빨라집니다.
const level = () => S.t < 10 ? S.t / 20 : Math.min(3.5, .5 + (S.t - 10) / 22);

function dodge(dt) {
  const lv = level(), sky = id === 'poop';
  const dx = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0), dy = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
  move(dx * 330 * dt, dy * 330 * dt);
  S.score += dt * 10; S.safe -= dt; S.next -= dt; S.gift -= dt;
  if (S.next <= 0) { S.next = Math.max(.15, .8 / (1 + lv)) * rnd(.7, 1.3); spawn(lv, sky, false); }
  if (S.gift <= 0) { S.gift = rnd(16, 24); if (!S.shield) spawn(0, sky, true); }
  S.obs = S.obs.filter(o => {
    o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * 2;
    const d = Math.hypot(o.x - S.x, o.y - S.y), hit = o.r * .68 + 11; // 그림보다 작은 충돌 범위
    if (o.gift) {
      if (d < o.r + 18) { S.shield = true; pop(T('방패!', 'Shield!'), S.x, S.y - 30); beep(500, .2, 'sine', 1000); return false; }
    } else if (d < hit && S.safe <= 0) {
      if (!S.shield) { over(); return true; }
      S.shield = false; S.safe = 1.2; beep(300, .2, 'triangle', 150); return false;
    } else if (S.safe <= 0 && d < hit + 13) o.near = true;
    const gone = sky ? o.y > H - 16 : o.x < -50 || o.x > W + 50 || o.y < -50 || o.y > H + 50;
    if (o.near && (gone || d > hit + 13)) { o.near = false; S.score += 20; pop(T('아슬아슬 +20', 'Close! +20'), S.x, S.y - 30); beep(880, .06); }
    return !gone;
  });
}
function spawn(lv, sky, gift) {
  const r = gift ? 15 : sky ? rnd(14, 20) : rnd(12, 24), v = 135 + lv * 62 + rnd(-20, 40);
  const o = { r, gift, a: 0, vx: 0, vy: v, x: rnd(20, W - 20), y: -30 };
  if (sky) { if (!gift && Math.random() < .28) o.x = clamp(S.x + rnd(-25, 25), 16, W - 16); }
  else {
    const side = Math.floor(rnd(0, 4));
    [o.x, o.y] = side === 0 ? [rnd(0, W), -30] : side === 1 ? [rnd(0, W), H + 30] : side === 2 ? [-30, rnd(0, H)] : [W + 30, rnd(0, H)];
    const a = Math.atan2(S.y + rnd(-110, 110) - o.y, S.x + rnd(-110, 110) - o.x), k = gift ? 90 : v * .85;
    o.vx = Math.cos(a) * k; o.vy = Math.sin(a) * k;
  }
  S.obs.push(o);
}
function move(dx, dy) {
  S.x = clamp(S.x + dx, 18, W - 18);
  if (id === 'meteor') S.y = clamp(S.y + dy, 18, H - 18);
}

function tower(dt) {
  const c = S.cur, v = Math.min(350, 125 + S.blocks.length * 6);
  c.x += S.dir * v * dt;
  if (c.x < 0) { c.x = 0; S.dir = 1; } else if (c.x + c.w > W) { c.x = W - c.w; S.dir = -1; }
  S.cam += (Math.max(0, S.blocks.length - 9) * 28 - S.cam) * Math.min(1, dt * 8);
  S.cuts = S.cuts.filter(k => (k.v += 900 * dt, k.y += k.v * dt, k.y < H + 60));
}
const blockY = i => H - 40 - i * 28 + S.cam;
function drop() {
  const c = S.cur, p = S.blocks.at(-1), n = S.blocks.length, off = c.x - p.x;
  let x = Math.max(c.x, p.x), w = Math.min(c.x + c.w, p.x + p.w) - x;
  if (w <= 0) { S.cuts.push({ x: c.x, w: c.w, y: blockY(n), v: 0, n }); return over(); }
  if (Math.abs(off) < 6) {
    S.combo++; x = p.x; w = p.w;
    if (S.combo % 5 === 0) { w = Math.min(180, w + 16); x = clamp(x - 8, 0, W - w); }
    S.score += 10 + S.combo * 5; pop(T(`딱! 콤보 ${S.combo}`, `Perfect x${S.combo}`), x + w / 2, blockY(n) - 14); beep(440 * 2 ** (Math.min(12, S.combo) / 12), .12, 'triangle');
  } else {
    S.combo = 0; S.score += 10; beep(220, .07);
    S.cuts.push({ x: off > 0 ? x + w : c.x, w: c.w - w, y: blockY(n), v: 0, n });
  }
  S.blocks.push({ x, w });
  S.dir = n % 2 ? -1 : 1; S.cur = { w, x: S.dir > 0 ? 0 : W - w };
}

function step(dt) {
  S.t += dt;
  id === 'tower' ? tower(dt) : dodge(dt);
  S.pops = S.pops.filter(p => (p.t -= dt, p.y -= 30 * dt, p.t > 0));
}

function draw() {
  const c = ctx.canvas, k = c.clientWidth / W * (window.devicePixelRatio || 1), w = Math.round(W * k), h = Math.round(H * k);
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = { poop: '#cdeeff', meteor: '#141c33', tower: '#e6f7ee' }[id]; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const emoji = (t, x, y, size) => { ctx.font = `${size}px sans-serif`; ctx.fillStyle = '#000'; ctx.fillText(t, x, y); };
  const box = (x, y, bw, n) => { ctx.fillStyle = `hsl(${n * 14 % 360} 75% 62%)`; ctx.fillRect(x, y, bw, 26); };
  if (id === 'tower') {
    S.blocks.forEach((b, i) => { const y = blockY(i); if (y < H + 30) box(b.x, y, b.w, i); });
    S.cuts.forEach(b => box(b.x, b.y, b.w, b.n));
    if (mode !== 'over') box(S.cur.x, blockY(S.blocks.length), S.cur.w, S.blocks.length);
  } else {
    if (id === 'poop') { ctx.fillStyle = '#7ccf8a'; ctx.fillRect(0, H - 26, W, 26); }
    else { ctx.fillStyle = '#ffffff66'; for (let i = 0; i < 40; i++) ctx.fillRect(i * 97 % W, (i * 53 + S.t * 12) % H, 2, 2); }
    S.obs.forEach(o => {
      if (o.gift) return emoji('🛡️', o.x, o.y, 28);
      if (id === 'poop') return emoji('💩', o.x, o.y, o.r * 2);
      ctx.fillStyle = '#b98a63'; ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, 7); ctx.fill();
      ctx.fillStyle = '#7d583b'; ctx.beginPath(); ctx.arc(o.x + Math.cos(o.a) * o.r * .45, o.y + Math.sin(o.a) * o.r * .45, o.r * .28, 0, 7); ctx.fill();
    });
    if (S.safe <= 0 || Math.floor(S.t * 12) % 2) emoji(mode === 'over' ? '😵' : id === 'poop' ? '😎' : '🛸', S.x, S.y, 34);
    if (S.shield) { ctx.strokeStyle = '#2f9bff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(S.x, S.y, 25, 0, 7); ctx.stroke(); }
  }
  const ink = id === 'meteor' ? '#fff' : '#141c33';
  ctx.fillStyle = ink; ctx.font = '800 30px sans-serif'; ctx.fillText(Math.floor(S.score), W / 2, 30);
  ctx.font = '600 13px sans-serif'; const left = S.best - Math.floor(S.score);
  ctx.fillText(!S.best ? '' : left > 0 ? T(`최고 기록까지 ${left}점`, `${left} to your best`) : T('최고 기록 갱신 중!', 'New best!'), W / 2, 54);
  ctx.font = '800 15px sans-serif'; S.pops.forEach(p => ctx.fillText(p.text, clamp(p.x, 55, W - 55), p.y));
}

function frame(now) {
  raf = 0;
  if (!ctx || !S) return;
  const dt = Math.min(.04, (now - prev) / 1000 || 0); prev = now;
  if (mode === 'play') step(dt);
  if (ctx) draw();
  if (mode === 'play') raf = requestAnimationFrame(frame);
}
const run = () => { prev = performance.now(); if (!raf) raf = requestAnimationFrame(frame); };

function panel(html, label) {
  const o = $('over'); o.hidden = !html;
  if (html) { o.innerHTML = `${html}<button type="button" id="go">${label}</button>`; $('go').focus({ preventScroll: true }); }
}
function begin() { if (mode !== 'pause') reset(); mode = 'play'; panel(''); beep(520, .1, 'sine', 780); run(); }
function pause() {
  if (mode !== 'play') return;
  mode = 'pause'; for (const k in keys) delete keys[k];
  panel(`<b>${T('잠깐 멈췄어요', 'Paused')}</b>`, T('이어서 하기', 'Resume'));
}
function over() {
  mode = 'over'; endAt = performance.now(); beep(320, .4, 'sawtooth', 60);
  const s = Math.floor(S.score), old = S.best, isBest = s > old;
  if (isBest) save('arv-game-' + id, s);
  panel(`<b>${isBest ? '🎉 ' + T('최고 기록!', 'New best!') : T('아깝다!', 'So close!')}<br>${s}${T('점', '')}</b><span>${isBest ? T(`이전 기록 ${old}점`, `Previous ${old}`) : T(`최고 기록까지 ${old - s + 1}점`, `${old - s + 1} more to beat your best`)}</span>`, T('한 번 더', 'Again'));
  draw();
  if (s) offer(s);
}
// 오늘의 순위(한국 시간). 저장소를 아끼려고 오늘 내 최고점이 10위 안에 들 때만 보냅니다.
let ranks = null, ranksAt = 0;
const kst = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const mine = () => { try { const x = JSON.parse(load('arv-game-day-' + id, '')); if (x.d === kst()) return x; } catch {} return { d: kst(), s: 0, sent: 0 }; };
const keep = x => save('arv-game-day-' + id, JSON.stringify(x));
const nick = () => load('arv-game-nick', null);
const myId = () => { let u = load('arv-game-id', ''); if (!/^[0-9a-f]{16}$/.test(u)) { u = [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join(''); save('arv-game-id', u); } return u; };
function board() {
  const k = myId().slice(0, 6), x = mine(), list = (ranks?.day === kst() ? ranks[id] : []).filter(r => r.k !== k || !x.sent), sc = x.sent;
  if (sc) { const at = list.findIndex(r => r.s < sc); list.splice(at < 0 ? list.length : at, 0, { n: nick() || '', s: sc, me: true }); }
  return list.slice(0, 10);
}
async function showRank() {
  if (!ranks || ranks.day !== kst() || Date.now() - ranksAt > 300000) {
    try { const r = await fetch('/api/log?rank=game'); if (!r.ok) throw 0; ranks = await r.json(); ranksAt = Date.now(); } catch { ranks = null; }
  }
  const box = $('rank');
  if (!box || !id) return;
  box.hidden = !ranks;
  if (!ranks) return;
  const list = board();
  box.innerHTML = `<h2>🏆 ${T('오늘의 순위', "Today's ranking")}</h2>${list.length ? `<ol>${list.map((r, i) => `<li class="${r.me ? 'me' : ''}"><b>${['🥇', '🥈', '🥉'][i] ?? i + 1}</b><span>${esc(r.n || T('손님', 'Guest'))}</span><em>${r.s}</em></li>`).join('')}</ol>` : `<p>${T('아직 기록이 없어요. 1위에 도전하세요!', 'No scores yet. Take first place!')}</p>`}${nick() === null ? '' : `<button type="button" id="rename">${T('이름 바꾸기', 'Change name')}</button>`}`;
  if ($('rename')) $('rename').onclick = () => { const v = prompt(T('순위표에 보일 이름(8자까지). 진짜 이름은 쓰지 마세요.', 'Name for the ranking (up to 8 letters). Do not use your real name.'), nick() || ''); if (v === null) return; save('arv-game-nick', v.trim().slice(0, 8)); const x = mine(); if (x.sent) submit(x.sent); showRank(); };
}
const canRank = s => { if (ranks?.day !== kst()) return false; const l = ranks[id].filter(r => r.k !== myId().slice(0, 6)); return l.length < 10 || s > l[9].s; };
async function submit(s) {
  const g = id;
  try {
    const r = await fetch('/api/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'game', g, s, id: myId(), nick: nick() || '' }) });
    if (!r.ok) return false;
    if (g === id) { keep({ ...mine(), sent: s }); showRank(); }
    return true;
  } catch { return false; }
}
function offer(s) {
  const x = mine();
  if (s > x.s) { x.s = s; keep(x); }
  if (x.s <= x.sent || !canRank(x.s)) return;
  if (nick() !== null) return submit(x.s);
  $('go').insertAdjacentHTML('beforebegin', `<form id="join"><label for="nick">${T('오늘 10위 안이에요! 이름을 남길까요?', 'Top 10 today! Leave a name?')}</label><div><input id="nick" maxlength="8" autocomplete="off" placeholder="${T('비우면 손님', 'Blank = Guest')}"><button>${T('올리기', 'Submit')}</button></div><small>${T('누구나 볼 수 있어요. 진짜 이름은 쓰지 마세요.', 'Anyone can see it. Do not use your real name.')}</small></form>`);
  $('join').onsubmit = async e => {
    e.preventDefault();
    save('arv-game-nick', $('nick').value.trim().slice(0, 8));
    const f = $('join'); f.querySelector('button').disabled = true;
    f.textContent = await submit(x.s) ? T('순위에 올렸어요!', 'You are on the board!') : T('지금은 올릴 수 없어요.', 'Could not submit right now.');
  };
}
// 끝나자마자 잘못 눌러 바로 시작되지 않게 잠깐 기다립니다.
function press() {
  if (mode === 'play') { if (id === 'tower') drop(); }
  else if (mode !== 'over' || performance.now() - endAt > 450) begin();
}

function page() {
  const h = location.hash.slice(1); id = GAMES[h] ? h : null; mode = 'menu'; ctx = null;
  document.documentElement.lang = en ? 'en' : 'ko'; document.title = T('게임 | 아르볼', 'Games | Arvoel');
  $('logo').href = $('news').href = T('/parents/?lang=ko', '/parents/en/'); $('news').textContent = T('📰 뉴스로', '📰 News');
  $('mute').textContent = muted ? '🔇' : '🔊'; $('mute').ariaLabel = muted ? T('소리 켜기', 'Sound on') : T('소리 끄기', 'Sound off'); $('lang').textContent = T('Eng.', '한글');
  const n = +en;
  if (!id) {
    $('app').innerHTML = `<h1>${T('🎮 잠깐 쉬어 가는 게임', '🎮 Quick break games')}</h1><div class="pick">${Object.entries(GAMES).map(([k, g]) => `<a href="#${k}"><i>${g.icon}</i><b>${g.name[n]}</b>${g.how[n]}<br><small>${T('최고', 'Best')} ${Number(load('arv-game-' + k, 0)) || 0}</small></a>`).join('')}</div>`;
    return;
  }
  $('app').innerHTML = `<nav class="tabs">${Object.entries(GAMES).map(([k, g]) => `<a href="#${k}" class="${k === id ? 'on' : ''}">${g.name[n]}</a>`).join('')}</nav><div class="stage"><canvas aria-label="${GAMES[id].name[n]}"></canvas><div class="over" id="over"></div></div><section class="rank" id="rank" hidden></section>`;
  showRank();
  ctx = document.querySelector('canvas').getContext('2d'); reset(); mode = 'ready';
  panel(`<b>${GAMES[id].icon} ${GAMES[id].name[n]}</b><span>${GAMES[id].how[n]}</span><small>${id === 'tower' ? T('화면 누르기 · 스페이스키', 'Tap · Space') : T('손가락 끌기 · 마우스 · 방향키', 'Drag · Mouse · Arrow keys')}</small>`, T('시작', 'Start'));
  draw();
  const st = document.querySelector('.stage'); let last = null;
  st.onpointerdown = e => { last = [e.clientX, e.clientY]; if (e.pointerType !== 'mouse' && !e.target.closest('form')) st.setPointerCapture(e.pointerId); if (mode === 'play' || !e.target.closest('button,form')) press(); };
  st.onpointerup = st.onpointercancel = () => { last = null; };
  st.onpointermove = e => {
    if (mode !== 'play' || id === 'tower') return;
    const r = st.getBoundingClientRect(), k = W / r.width;
    if (e.pointerType === 'mouse') move((e.clientX - r.left) * k - S.x, (e.clientY - r.top) * k - S.y);
    else if (last) { move((e.clientX - last[0]) * k * 1.3, (e.clientY - last[1]) * k * 1.3); last = [e.clientX, e.clientY]; }
  };
  $('over').onclick = e => { if (e.target.id === 'go') press(); };
}

addEventListener('keydown', e => {
  if (e.target.closest?.('input') || !id || document.documentElement.classList.contains('gated')) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === ' ') { if (e.target.closest?.('a,button:not(#go)')) return; e.preventDefault(); if (!e.repeat) press(); }
  else if (k === 'Escape' || k === 'p') pause();
  else { if (k.startsWith('Arrow') && mode === 'play') e.preventDefault(); keys[k] = true; }
});
addEventListener('keyup', e => { if (e.key === ' ' && e.target.id === 'go') e.preventDefault(); delete keys[e.key.length === 1 ? e.key.toLowerCase() : e.key]; });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('blur', pause); addEventListener('hashchange', page); addEventListener('resize', () => { if (ctx) draw(); });
$('mute').onclick = () => { muted = !muted; save('arv-game-mute', muted ? '1' : ''); $('mute').textContent = muted ? '🔇' : '🔊'; $('mute').ariaLabel = muted ? T('소리 켜기', 'Sound on') : T('소리 끄기', 'Sound off'); $('mute').blur(); };
$('lang').onclick = () => { en = !en; save('lang', en ? 'en' : 'ko'); history.replaceState(null, '', location.pathname + location.hash); page(); };
page();

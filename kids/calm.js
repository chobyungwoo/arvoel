// 쉼터의 물멍·불멍. 그림과 소리는 모두 기기에서 직접 만듭니다(외부 그림·음원 없음).
// app.js 의 T, store, app, say, hush, addStamp, today, myStamps, current, myBand, esc 를 함께 씁니다.
const NEED = 180; // 도장을 받는 시간(초)
export const ITEMS = {
  sea: [['shrimp', 5, '🦐', '새우', 'Shrimp'], ['coral', 10, '🪸', '산호', 'Coral'], ['puffer', 15, '🐡', '복어', 'Puffer fish'], ['castle', 20, '🏰', '모래성', 'Sandcastle'], ['turtle', 35, '🐢', '거북이', 'Turtle'], ['chest', 45, '🧰', '보물상자', 'Treasure'], ['octopus', 50, '🐙', '문어', 'Octopus'], ['ship', 60, '⛵', '가라앉은 배', 'Sunken ship'], ['whale', 80, '🐋', '아기 고래', 'Baby whale'], ['volcano', 100, '🌋', '거품 화산', 'Bubble volcano']],
  fire: [['meteor', 5, '🌠', '별똥별', 'Shooting stars'], ['tent', 15, '⛺', '텐트', 'Tent'], ['marsh', 25, '🍡', '마시멜로', 'Marshmallow'], ['aurora', 40, '🌌', '오로라', 'Aurora'], ['snow', 60, '❄️', '눈 오는 밤', 'Snowy night']]
};
const rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;

function sea(on) {
  // [몸 색, 지느러미 색, 크기, 높이 비율, 무늬]
  const KINDS = [['#ff8a3d', '#e2521f', 1.2, 0.62, 'band'], ['#ffd23f', '#3a4a86', 1.1, 1, 'band'], ['#4aa3ff', '#ffd23f', 1.1, 0.6, ''], ['#5fe3ff', '#ff4d6d', 0.6, 0.4, 'line'], ['#ff8fc4', '#fff0a8', 1, 0.7, 'dot'], ['#a78bff', '#ffb7e2', 0.9, 0.62, ''], ['#5fd08a', '#ff9d5c', 0.85, 0.55, 'line']];
  const fish = [0, 1, 2, 3, 3, 4, 5, 6].map(k => ({ k: KINDS[k], x: rnd(0.1, 0.9), y: rnd(0.15, 0.65), vx: rnd(-1, 1), vy: 0, face: Math.random() < 0.5 ? 1 : -1, sp: rnd(0.035, 0.075), t: rnd(0, 9), a: rnd(0, TAU) }));
  const bubbles = Array.from({ length: 22 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(2, 7), s: rnd(0.04, 0.1) }));
  let food = [], call = null, sky;
  const swim = (c, e, x, y, s, flip) => { c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.font = `${s}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(e, 0, 0); c.restore(); };
  function one(c, f, u, time) {
    const [body, fin, size, tall, mark] = f.k, wag = Math.sin(time * (5 + f.fast * 6) + f.t), L = 34, H = L * tall;
    c.save(); c.translate(f.px, f.py);
    // 돌 때 몸이 얇아졌다가 반대로 펴져 부드럽게 방향이 바뀝니다.
    c.scale(u * size * (Math.abs(f.face) < 0.15 ? 0.15 * Math.sign(f.face || 1) : f.face), u * size); c.rotate(f.vy * 0.5);
    c.fillStyle = fin;
    c.beginPath(); c.moveTo(-L * 0.8, 0); c.quadraticCurveTo(-L * 1.2, -4, -L * 1.6, -16 + wag * 9); c.quadraticCurveTo(-L * 1.35, wag * 5, -L * 1.6, 16 + wag * 9); c.quadraticCurveTo(-L * 1.2, 4, -L * 0.8, 0); c.fill();
    c.beginPath(); c.moveTo(-14, -H * 0.7); c.quadraticCurveTo(-6 + wag * 2, -H * 1.7, -20 + wag * 4, -H * 1.6); c.lineTo(16, -H * 0.75); c.fill();
    c.beginPath(); c.moveTo(-10, H * 0.7); c.quadraticCurveTo(-8 - wag * 2, H * 1.5, -20 - wag * 3, H * 1.45); c.lineTo(10, H * 0.75); c.fill();
    c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, L, H, 0, 0, TAU); c.fill();
    c.save(); c.clip(); c.fillStyle = mark === 'band' && fin !== '#3a4a86' ? '#fff' : fin;
    if (mark === 'band') for (const x of [-20, 0, 15]) c.fillRect(x - 3, -40, 6, 80);
    if (mark === 'line') c.fillRect(-40, -2, 56, 5);
    if (mark === 'dot') for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-22 + i * 6, (i % 3 - 1) * 11, 3, 0, TAU); c.fill(); }
    c.fillStyle = '#ffffff30'; c.fillRect(-40, -H, 80, H * 0.55); c.restore();
    c.fillStyle = fin; c.save(); c.translate(4, H * 0.25); c.rotate(0.5 + wag * 0.35); c.beginPath(); c.ellipse(-7, 0, 9, 4.5, 0, 0, TAU); c.fill(); c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(20, -4, 6, 0, TAU); c.fill(); c.fillStyle = '#14183c'; c.beginPath(); c.arc(21.5, -4, 3.6, 0, TAU); c.fill();
    c.restore();
  }
  return {
    size() { sky = null; },
    tap(x, y) { for (let i = 0; i < 6; i++) food.push({ x: x + rnd(-0.05, 0.05), y: y + rnd(-0.02, 0.02), life: 14 }); food = food.slice(-30); call = { x, y, until: 5 }; },
    draw(c, W, H, dt, time) {
      const u = Math.min(W, H * 0.9) / 420, floor = H * 0.8;
      if (!sky) { sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7fe0ee'); sky.addColorStop(0.4, '#2fa9cf'); sky.addColorStop(1, '#10508a'); }
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffffff14';
      for (let i = 0; i < 5; i++) { const x = W * (i / 4) + Math.sin(time * 0.3 + i * 2) * W * 0.06, w = W * (0.07 + 0.03 * Math.sin(time * 0.5 + i)); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w * 2 - W * 0.12, floor); c.lineTo(x - W * 0.16, floor); c.fill(); }
      if (on('whale')) swim(c, '🐋', W * (1.3 - (time * 0.012) % 1.6), H * 0.24 + Math.sin(time * 0.4) * 10, 110 * u);
      c.fillStyle = '#dcc088'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, floor); c.quadraticCurveTo(W * 0.4, floor - 16 * u, W, floor + 6 * u); c.lineTo(W, H); c.fill();
      for (const [at, color, n, h] of [[0.08, '#2f9e6a', 5, 0.34], [0.92, '#58b56a', 5, 0.28], [0.7, '#c2558c', 3, 0.13]]) for (let i = 0; i < n; i++) {
        const x = W * at + (i - n / 2) * 15 * u, top = floor - H * h * (0.65 + (i * 37 % 10) / 28), s = Math.sin(time * 0.9 + i + at * 9) * 16 * u;
        c.fillStyle = color; c.beginPath(); c.moveTo(x - 6 * u, floor + 14 * u); c.quadraticCurveTo(x - 9 * u - s * 0.4, (floor + top) / 2, x + s, top); c.quadraticCurveTo(x + 11 * u - s * 0.4, (floor + top) / 2, x + 6 * u, floor + 14 * u); c.fill();
      }
      const y = floor + 34 * u;
      if (on('ship')) { c.save(); c.translate(W * 0.5, y - 8 * u); c.rotate(-0.25); swim(c, '⛵', 0, 0, 84 * u); c.restore(); }
      if (on('volcano')) swim(c, '🌋', W * 0.84, y, 62 * u);
      if (on('castle')) swim(c, '🏰', W * 0.27, y, 62 * u);
      if (on('coral')) swim(c, '🪸', W * 0.14, y + 6 * u, 50 * u);
      if (on('chest')) swim(c, '🧰', W * 0.66, y + 12 * u, 38 * u);
      if (on('octopus')) swim(c, '🐙', W * 0.42 + Math.sin(time * 0.4) * 14 * u, y + 10 * u + Math.sin(time * 1.5) * 3 * u, 46 * u);
      if (on('shrimp')) swim(c, '🦐', W * (0.5 + 0.3 * Math.sin(time * 0.1)), y + 26 * u + Math.abs(Math.sin(time * 5)) * -3 * u, 24 * u, Math.cos(time * 0.1) > 0);
      if (on('turtle')) swim(c, '🐢', W * ((time * 0.02) % 1.4 - 0.2), H * 0.5 + Math.sin(time * 0.7) * 22 * u, 52 * u, true);
      if (on('puffer')) swim(c, '🐡', W * (0.5 + 0.35 * Math.sin(time * 0.17 + 2)), H * 0.36 + Math.sin(time * 0.9) * 14 * u, 44 * u, Math.cos(time * 0.17 + 2) > 0);
      if (call && (call.until -= dt) < 0) call = null;
      food = food.filter(p => (p.life -= dt) > 0);
      c.fillStyle = '#ffcf6b';
      for (const p of food) { p.y = Math.min(0.82, p.y + dt * 0.035); c.beginPath(); c.arc(p.x * W, p.y * H, 4 * u, 0, TAU); c.fill(); }
      fish.forEach((f, i) => {
        // 먹이가 있으면 가까운 것으로, 없으면 제각각 헤엄칩니다.
        const goal = food.length ? food.reduce((b, p) => Math.hypot(p.x - f.x, p.y - f.y) < Math.hypot(b.x - f.x, b.y - f.y) ? p : b) : call;
        let wx, wy;
        if (goal) { const dx = goal.x + Math.sin(i * 2) * 0.05 - f.x, dy = goal.y + Math.cos(i * 2) * 0.04 - f.y, d = Math.hypot(dx, dy) || 1; wx = dx / d * Math.min(1, d * 12); wy = dy / d * Math.min(1, d * 12); if (food.includes(goal) && Math.hypot(goal.x - f.x, goal.y - f.y) < 0.07) goal.life = 0; }
        else { f.a += rnd(-1, 1) * dt * 1.6; if (f.x < 0.1) f.a = 0; if (f.x > 0.9) f.a = Math.PI; wx = Math.cos(f.a); wy = Math.sin(f.a) * 0.45 + (f.y < 0.14 ? 0.6 : f.y > 0.7 ? -0.6 : 0); }
        const ease = Math.min(1, dt * 1.8);
        f.vx += (wx - f.vx) * ease; f.vy += (wy - f.vy) * ease; f.fast = goal ? 1 : 0.2;
        f.x += f.vx * f.sp * (goal ? 3.2 : 1) * dt; f.y += f.vy * f.sp * (goal ? 3.2 : 1) * dt * 0.8;
        if (Math.abs(f.vx) > 0.12) f.face += (Math.sign(f.vx) - f.face) * Math.min(1, dt * 4);
        f.px = f.x * W; f.py = f.y * H + Math.sin(time + f.t) * 5 * u; one(c, f, u, time);
      });
      c.strokeStyle = '#ffffffa0'; c.lineWidth = 1.5;
      for (const b of bubbles) { b.y -= b.s * dt; if (b.y < -0.02) { b.y = 0.84; b.x = on('volcano') && Math.random() < 0.6 ? 0.84 : rnd(0, 1); } c.beginPath(); c.arc(b.x * W + Math.sin(time * 2 + b.r * 9) * 6, b.y * H, b.r * u, 0, TAU); c.stroke(); }
    }
  };
}

function fire(on) {
  const stars = Array.from({ length: 90 }, () => [Math.random(), Math.random() * 0.55, rnd(0.6, 1.8), rnd(0, 9)]);
  const flakes = Array.from({ length: 50 }, () => [Math.random(), Math.random(), rnd(1, 3)]);
  // 불꽃은 둥근 빛 알갱이를 계속 무작위로 만들어 겹칩니다. 그래서 같은 모양이 반복되지 않습니다.
  const glow = color => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${color},.9)`); g.addColorStop(0.5, `rgba(${color},.35)`); g.addColorStop(1, `rgba(${color},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; };
  const HOT = glow('255,190,70'), RED = glow('255,80,20'), SMOKE = glow('150,150,175');
  let parts = [], sparks = [], smoke = [], due = 0, wind = 0, shot = null, burst = 0;
  return {
    size() {},
    tap() { burst = 0.6; },
    draw(c, W, H, dt, time) {
      const u = Math.min(W, H * 0.9) / 420, x = W / 2, y = H * 0.7;
      c.fillStyle = '#141640'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff';
      for (const [a, b, r, p] of stars) { c.globalAlpha = 0.5 + 0.4 * Math.sin(time + p); c.fillRect(a * W, b * H, r * 1.4, r * 1.4); }
      c.globalAlpha = 1;
      if (on('aurora')) for (let k = 0; k < 3; k++) { c.strokeStyle = ['#5dffc022', '#7ab8ff22', '#c58bff22'][k]; c.lineWidth = 50 * u; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(W * i / 12, H * (0.16 + k * 0.07) + Math.sin(i * 0.7 + time * 0.25 + k) * 26 * u); c.stroke(); }
      c.fillStyle = '#fff1b8'; c.beginPath(); c.arc(W * 0.82, H * 0.17, 20 * u, 0, TAU); c.fill();
      if (on('meteor')) { if (!shot && Math.random() < dt / 5) shot = { x: rnd(0.2, 0.9), y: rnd(0.05, 0.25), t: 0 }; if (shot) { shot.t += dt; const sx = (shot.x - shot.t * 0.35) * W, sy = (shot.y + shot.t * 0.18) * H; c.strokeStyle = `rgba(255,255,230,${Math.max(0, 1 - shot.t)})`; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + 50 * u, sy - 26 * u); c.stroke(); if (shot.t > 1) shot = null; } }
      c.fillStyle = '#1c1b3f';
      for (let i = 0; i < 12; i++) { const a = W * i / 11, h = (90 + (i * 53) % 60) * u; c.beginPath(); c.moveTo(a, H * 0.64 - h); c.lineTo(a + 34 * u, H * 0.65); c.lineTo(a - 34 * u, H * 0.65); c.fill(); }
      c.fillStyle = on('snow') ? '#8d96bd' : '#2a2033'; c.fillRect(0, H * 0.64, W, H);
      if (on('tent')) { c.font = `${92 * u}px sans-serif`; c.textAlign = 'center'; c.fillText('⛺', W * 0.2, H * 0.69); }
      wind += (rnd(-1, 1) - wind * 0.6) * dt * 2; burst = Math.max(0, burst - dt);
      const power = 1 + Math.sin(time * 0.7) * 0.12 + Math.sin(time * 1.9) * 0.08 + burst;
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3 * power; const r = 260 * u * (1 + Math.sin(time * 9) * 0.015); c.drawImage(RED, x - r, y - 40 * u - r, r * 2, r * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#5d596b'; for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(x + i * 25 * u, y + (34 - Math.abs(i) * 3) * u, 15 * u, 11 * u, 0, 0, TAU); c.fill(); }
      for (const s of [-1, 1]) { c.save(); c.translate(x, y + 15 * u); c.rotate(s * 0.24); c.fillStyle = '#5a3018'; c.fillRect(-80 * u, -11 * u, 160 * u, 22 * u); for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,${80 + i * 14},30,${0.5 + 0.4 * Math.sin(time * 1.6 + i * 2 + s)})`; c.fillRect((-42 + i * 14) * u, (-5 + (i % 3) * 4) * u, 10 * u, 4 * u); } c.restore(); }
      // 연기 → 불꽃 → 불티
      if (Math.random() < dt * 3) smoke.push({ x: rnd(-14, 14), y: -130, t: 0 });
      smoke = smoke.filter(p => (p.t += dt / 6) < 1);
      for (const p of smoke) { p.y -= dt * 42; p.x += wind * dt * 16; c.globalAlpha = 0.13 * Math.sin(p.t * Math.PI); const s = (36 + p.t * 60) * u; c.drawImage(SMOKE, x + p.x * u - s, y + p.y * u - s, s * 2, s * 2); }
      for (due += dt * 75 * power; due > 1; due--) parts.push({ x: rnd(-46, 46), y: rnd(-4, 14), t: 0, life: rnd(0.6, 1.25), s: rnd(20, 38), v: rnd(100, 175) });
      parts = parts.filter(p => (p.t += dt / p.life) < 1).slice(-160);
      c.globalCompositeOperation = 'lighter';
      for (const p of parts) { p.y -= p.v * power * dt; p.x += (-p.x * 1.5 + wind * 34) * dt; const s = p.s * (1 - p.t * 0.75) * u; c.globalAlpha = 0.55 * (1 - p.t); c.drawImage(p.t < 0.35 ? HOT : RED, x + p.x * u - s, y + p.y * u - s * 1.3, s * 2, s * 2.6); }
      if (Math.random() < dt * (5 + burst * 60)) sparks.push({ x: rnd(-30, 30), y: -40, t: 0, v: rnd(60, 130), w: rnd(0, 9) });
      sparks = sparks.filter(p => (p.t += dt / 2.6) < 1);
      c.fillStyle = '#ffb45a';
      for (const p of sparks) { p.y -= p.v * dt; p.x += (Math.sin(time * 4 + p.w) * 22 + wind * 24) * dt; c.globalAlpha = 1 - p.t; c.beginPath(); c.arc(x + p.x * u, y + p.y * u, 1.9 * u, 0, TAU); c.fill(); }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      if (on('marsh')) for (const s of [-1, 1]) { c.strokeStyle = '#a5764a'; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(x + s * 150 * u, y + 40 * u); c.lineTo(x + s * 66 * u, y - 46 * u); c.stroke(); c.fillStyle = '#fff3e2'; c.beginPath(); c.roundRect(x + s * 66 * u - 12 * u, y - 60 * u, 24 * u, 20 * u, 7 * u); c.fill(); }
      if (on('snow')) { c.fillStyle = '#ffffffcc'; for (const f of flakes) { f[1] = (f[1] + dt * 0.03 * f[2]) % 1; c.beginPath(); c.arc((f[0] + Math.sin(time * 0.5 + f[2] * 5) * 0.02) * W, f[1] * H, f[2] * u, 0, TAU); c.fill(); } }
    }
  };
}

// 소리: 길이가 다른 잡음 두 개를 이음매 없이 되풀이하고, 기포·장작 튀는 소리는 무작위로 냅니다.
function sound(kind) {
  let ctx, out, next = 0;
  const noise = (seconds, freq, type, volume) => {
    const rate = ctx.sampleRate, n = seconds * rate | 0, fade = rate / 2 | 0, raw = new Float32Array(n + fade), b = ctx.createBuffer(1, n, rate), d = b.getChannelData(0);
    let v = 0;
    for (let i = 0; i < raw.length; i++) raw[i] = (v = (v + 0.02 * rnd(-1, 1)) / 1.02) * 3.5;
    for (let i = 0; i < n; i++) d[i] = i < fade ? raw[i] * Math.sqrt(i / fade) + raw[n + i] * Math.sqrt(1 - i / fade) : raw[i];
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; s.loop = true; f.type = type; f.frequency.value = freq; g.gain.value = volume;
    s.connect(f).connect(g).connect(out); s.start();
  };
  function blip() {
    const t = ctx.currentTime + 0.02, g = ctx.createGain(); g.connect(out);
    if (kind === 'sea') {
      const o = ctx.createOscillator(), f = rnd(280, 700); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2, t + 0.09);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(rnd(0.03, 0.09), t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(g); o.start(t); o.stop(t + 0.14);
    } else {
      const len = rnd(0.01, 0.05), b = ctx.createBuffer(1, ctx.sampleRate * len | 0, ctx.sampleRate), d = b.getChannelData(0), s = ctx.createBufferSource();
      for (let i = 0; i < d.length; i++) d[i] = rnd(-1, 1) * (1 - i / d.length) ** 3;
      g.gain.value = rnd(0.08, 0.4); s.buffer = b; s.connect(g); s.start(t);
    }
  }
  return {
    start() {
      try {
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
        if (!ctx) {
          ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
          if (kind === 'sea') { noise(7.3, 420, 'lowpass', 0.6); noise(11.1, 900, 'bandpass', 0.35); } else { noise(7.3, 260, 'lowpass', 0.6); noise(11.1, 1600, 'bandpass', 0.5); }
        }
        ctx.resume().catch(() => {});
      } catch {}
    },
    tick(volume, time) { if (!ctx) return; out.gain.setTargetAtTime(volume, ctx.currentTime, 0.25); if (ctx.state === 'running' && time > next) { blip(); next = time + (kind === 'sea' ? rnd(0.1, 1.1) : rnd(0.03, 0.6)); } },
    pause() { ctx?.suspend().catch(() => {}); },
    stop() { ctx?.close().catch(() => {}); ctx = null; }
  };
}

export function open(kind) {
  const pid = current()?.id || 'guest', lang0 = who, timeKey = `calm-${pid}-${kind}`, decoKey = 'deco-' + pid, stampId = `calm-${kind}-${pid}-`;
  const prefs = { vol: 0.6, on: true, min: 10, ...store.get('calm', {}) }, deco = () => store.get(decoKey, []);
  const count = () => myStamps().length, open_ = i => count() >= i[1];
  let active = new Set(); // 열린 것은 바로 나타나고, 끈 것만 기억합니다.
  const refresh = () => { active = new Set(ITEMS[kind].filter(i => open_(i) && !deco().includes(i[0])).map(i => i[0])); };
  refresh();
  const saved = store.get(timeKey, {});
  let watched = saved.d === today() ? saved.s : 0, day = today(), left = prefs.min * 60, dark = 0, ended = false, idle = 0, dead = false;
  const name = kind === 'sea' ? T('물멍', 'Fish tank') : T('불멍', 'Campfire');
  app.innerHTML = `<div class="calm" role="group" aria-label="${name}"><canvas aria-label="${name}"></canvas><div class="calm-dark"></div>
    <div class="calm-bar top"><button type="button" data-a="exit">✕ ${T('나가기', 'Exit')}</button><button type="button" data-a="timer"></button><button type="button" data-a="full" aria-label="${T('전체화면', 'Full screen')}">⛶</button></div>
    <p class="calm-cap" role="status" hidden></p>
    <div class="calm-bar low"><span class="goal"></span><span class="vol"><button type="button" data-a="mute"></button><input type="range" min="0" max="100" value="${prefs.vol * 100}" aria-label="${T('소리 크기', 'Volume')}"></span><button type="button" data-a="story">📖 ${T('이야기', 'Story')}</button><button type="button" data-a="deco">🎁 ${T('꾸미기', 'Decorate')}</button></div>
    <div class="calm-sheet" hidden></div></div>`;
  const box = app.querySelector('.calm'), $ = s => box.querySelector(s), canvas = $('canvas'), c = canvas.getContext('2d'), sheet = $('.calm-sheet'), cap = $('.calm-cap');
  const scene = (kind === 'sea' ? sea : fire)(k => active.has(k)), audio = sound(kind), slow = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.2 : 1;
  let scale = Math.min(devicePixelRatio || 1, 2), W, H, frame = 0, last = 0, time = 0, cost = 16, frames = 0;
  const size = () => { W = box.clientWidth; H = box.clientHeight; canvas.width = W * scale; canvas.height = H * scale; scene.size(); };
  const paint = dt => { c.setTransform(scale, 0, 0, scale, 0, 0); scene.draw(c, W, H, dt, time); };

  // 이야기: 한 문장씩 읽고 화면에도 보여줍니다. 목소리가 없는 기기에서는 글만 넘어갑니다.
  let story = null, guard;
  const quiet = () => { story = null; clearTimeout(guard); hush(); cap.hidden = true; };
  const line = () => {
    if (!story || dead) return;
    const { l, i } = story, s = l.levels.easy[i];
    if (!s || ended) return quiet();
    cap.hidden = false; cap.innerHTML = `<small>📖 ${esc(l.title)}</small>${esc(s)}`;
    let gone = false;
    const next = () => { if (gone || story?.l !== l || story.i !== i) return; gone = true; clearTimeout(guard); story.i++; guard = setTimeout(line, 700); };
    say(s, l.lang, 0.85, next);
    clearTimeout(guard); guard = setTimeout(next, 4000 + s.length * 260);
  };

  const label = () => {
    $('[data-a=timer]').textContent = `⏱ ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
    $('[data-a=mute]').textContent = prefs.on ? '🔊' : '🔇'; $('[data-a=mute]').setAttribute('aria-label', prefs.on ? T('소리 끄기', 'Mute') : T('소리 켜기', 'Unmute'));
    const got = myStamps().some(x => x.id === stampId + today()), s = Math.min(NEED, Math.floor(watched));
    $('.goal').textContent = got ? T('★ 오늘 도장을 받았어요', "★ Today's stamp earned") : `★ ${T('오늘의 도장', "Today's stamp")} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} / 3:00`;
  };
  const keep = () => store.set(timeKey, { d: day, s: Math.round(watched) });
  // 보이는 동안의 시간만 셉니다.
  function second(dt) {
    if (ended) return;
    if (day !== today()) { day = today(); watched = 0; }
    const before = watched;
    watched = Math.min(NEED, watched + dt); left = Math.max(0, left - dt);
    if (Math.floor(before / 5) !== Math.floor(watched / 5)) keep();
    if (before < NEED && watched >= NEED) { keep(); markDone('rest:' + kind); addStamp(stampId + day, 'rest', kind === 'sea' ? T('물멍 3분', 'Fish tank 3 min') : T('불멍 3분', 'Campfire 3 min')); refresh(); }
    if (!left) { ended = true; show(''); }
  }
  let shown = '';
  function loop(now) {
    if (dead) return;
    frame = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000);
    if (now - last < 15) return;
    // 느린 기기에서는 해상도를 낮춰 부드러움을 지킵니다.
    cost = cost * 0.95 + (now - last) * 0.05;
    if (++frames > 90 && cost > 26 && scale > 1) { scale = Math.max(1, scale * 0.75); frames = 0; cost = 16; size(); }
    last = now; second(dt);
    if (ended) { dark = Math.min(1, dark + dt / 20); $('.calm-dark').style.opacity = dark * 0.95; if (dark >= 1 && sheet.hidden) done(); }
    if (dark < 1) { time += dt * slow; paint(dt * slow); }
    audio.tick(prefs.on ? prefs.vol * (story ? 0.3 : 1) * (1 - dark) : 0, now / 1000);
    idle += dt; box.classList.toggle('idle', idle > 6 && sheet.hidden);
    const key = `${Math.floor(left)}|${Math.floor(watched)}`; if (key !== shown) { shown = key; label(); }
  }
  let lock = null;
  const awake = async () => { try { lock = await navigator.wakeLock?.request('screen'); if (dead || document.hidden) lock?.release(); } catch {} };
  const run = () => { cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(loop); audio.start(); awake(); };
  const seen = () => { if (document.hidden) { cancelAnimationFrame(frame); audio.pause(); clearTimeout(guard); hush(); keep(); } else { run(); if (story) line(); } };

  function show(html) { sheet.innerHTML = html && `<div class="card"><button type="button" class="calm-x" data-a="close" aria-label="${T('닫기', 'Close')}">✕</button>${html}</div>`; sheet.hidden = !html; idle = 0; sheet.querySelector('button')?.focus({ preventScroll: true }); }
  function done() { quiet(); audio.pause(); lock?.release().catch(() => {}); document.body.dataset.calm = 'done'; show(`<h2>🌙 ${T('잘 쉬었어요', 'Nice rest')}</h2><div class="row"><button type="button" class="on" data-a="exit">${T('나가기', 'Exit')}</button><button type="button" data-min="${prefs.min}">${T('조금 더 쉬기', 'Rest more')}</button></div>`); }
  const tales = lang => window.STORIES.filter(l => l.lang === lang && l.band === myBand());
  const storySheet = lang => show(`<h2>📖 ${T('어떤 이야기를 들을까요?', 'Which story?')}</h2><div class="row"><button type="button" data-lang="ko" class="${lang === 'ko' ? 'on' : ''}">한글</button><button type="button" data-lang="en" class="${lang === 'en' ? 'on' : ''}">English</button>${story ? `<button type="button" data-a="quiet">⏹ ${T('그만 듣기', 'Stop')}</button>` : ''}</div><div class="calm-list">${tales(lang).map(l => `<button type="button" data-tale="${l.id}">${l.pic || '📖'} ${esc(l.title)}</button>`).join('')}</div>`);
  const decoSheet = () => { const n = count(), next = ITEMS[kind].find(i => n < i[1]); show(`<h2>🎁 ${name} ${T('꾸미기', 'decorations')}</h2><p>${T(`지금 도장 ${n}개`, `${n} stamps`)}${next ? T(` · 다음 선물까지 ${next[1] - n}개`, ` · ${next[1] - n} to the next gift`) : ''}<br><small>${T('도장은 줄어들지 않아요.', 'You keep all your stamps.')}</small></p><div class="calm-items">${ITEMS[kind].map(i => `<button type="button" data-item="${i[0]}" ${open_(i) ? `aria-pressed="${active.has(i[0])}"` : 'disabled'}><i>${i[2]}</i>${T(i[3], i[4])}<small>${open_(i) ? active.has(i[0]) ? T('사용 중', 'On') : T('꺼짐', 'Off') : `🔒 ${T(`도장 ${i[1]}개`, `${i[1]} stamps`)}`}</small></button>`).join('')}</div>`); };
  box.onclick = e => {
    idle = 0; if (!ended || dark < 1) audio.start();
    const b = e.target.closest('button');
    if (!b) { if (e.target === sheet) { if (dark < 1) show(''); } else if (e.target === canvas || e.target.className === 'calm-dark') { const r = canvas.getBoundingClientRect(); if (!ended) scene.tap((e.clientX - r.left) / r.width, Math.min(0.75, (e.clientY - r.top) / r.height)); } return; }
    const { a, min, tale, item, lang } = b.dataset;
    if (a === 'exit') location.hash = '#rest';
    else if (a === 'close') { if (dark >= 1) location.hash = '#rest'; else show(''); }
    else if (a === 'timer') show(`<h2>⏱ ${T('얼마나 쉴까요?', 'How long?')}</h2><div class="row">${[5, 10, 15].map(m => `<button type="button" data-min="${m}" class="${m === prefs.min ? 'on' : ''}">${T(m + '분', m + ' min')}</button>`).join('')}</div>`);
    else if (a === 'mute') { prefs.on = !prefs.on; store.set('calm', prefs); label(); }
    else if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }
    else if (a === 'story') storySheet(story?.l.lang || lang0);
    else if (a === 'deco') decoSheet();
    else if (a === 'quiet') { quiet(); show(''); }
    else if (min) { prefs.min = Number(min); store.set('calm', prefs); left = prefs.min * 60; ended = false; dark = 0; $('.calm-dark').style.opacity = 0; document.body.dataset.calm = 'on'; audio.start(); awake(); show(''); label(); }
    else if (lang) storySheet(lang);
    else if (tale) { quiet(); story = { l: window.STORIES.find(l => l.id === tale), i: 0 }; show(''); line(); }
    else if (item) { store.set(decoKey, active.has(item) ? [...deco(), item] : deco().filter(x => x !== item)); refresh(); decoSheet(); box.querySelector(`[data-item=${item}]`)?.focus(); }
  };
  $('input').oninput = e => { idle = 0; prefs.vol = e.target.value / 100; prefs.on = prefs.vol > 0; store.set('calm', prefs); label(); };
  box.onpointermove = box.onkeydown = () => { idle = 0; };
  const esc_ = e => { if (e.key === 'Escape' && !sheet.hidden && dark < 1) show(''); };
  addEventListener('keydown', esc_); addEventListener('resize', size); document.addEventListener('visibilitychange', seen);
  if (!document.documentElement.requestFullscreen) $('[data-a=full]').hidden = true; // 아이폰은 이미 화면을 가득 채웁니다.
  size(); paint(0.016); label(); if (!document.hidden) run();
  const leave = () => { dead = true; cancelAnimationFrame(frame); quiet(); keep(); audio.stop(); lock?.release().catch(() => {}); removeEventListener('keydown', esc_); removeEventListener('resize', size); document.removeEventListener('visibilitychange', seen); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  return leave;
}

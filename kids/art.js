// 미술: 자유 그리기와 색칠하기. 그림은 서버로 보내지 않고, 저장을 누르면 이 기기에 내려받습니다.
// app.js 의 T, app, addStamp, today, current 를 함께 씁니다. 밑그림은 모두 직접 만든 도형입니다.
const COLORS = [['#ef4056', '빨강', 'red'], ['#ff9a3d', '주황', 'orange'], ['#ffd93b', '노랑', 'yellow'], ['#3fbc6a', '초록', 'green'], ['#3f8cf0', '파랑', 'blue'], ['#9a5fe0', '보라', 'purple'], ['#ff8fc0', '분홍', 'pink'], ['#4a3428', '갈색', 'brown']];
const SIZES = [8, 18, 36], W = 1200, H = 900;
// f 는 색칠할 칸, 나머지는 색칠하지 않는 선(눈·입)입니다.
const f = d => `<path class="f" d="${d}"/>`, ball = (x, y, rx, ry = rx) => f(`M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`);
const dot = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1d2150" stroke="#fff" stroke-width="2.5"/>`, line = d => `<path d="${d}" fill="none"/>`;
export const PAGES_ART = [
  { name: ['아르', 'Ar'], icon: '🦖', body: f('M150 215Q80 250 40 215Q70 212 88 180Q110 150 150 165z') + f('M172 62l-26-18 4 34zM150 92l-30-8 14 30z') + f('M150 150Q150 120 200 120T262 170V240Q262 268 205 268T145 235z') + ball(208, 208, 34, 46) + f('M150 100Q150 40 215 40Q290 40 296 92Q298 134 230 136Q150 138 150 100z') + f('M160 250h40v26q0 8-8 8h-32q-10 0-10-10z') + f('M212 250h40l10 24q0 10-10 10h-32q-8 0-8-8z') + f('M250 165q34-6 36 14t-34 14z') + dot(222, 78, 7) + dot(266, 78, 7) + line('M215 108q30 18 62-4') },
  { name: ['보', 'Vo'], icon: '🤖', body: line('M200 52V34') + ball(200, 24, 12) + f('M118 72h18v36h-18q-10 0-10-18t10-18zM282 72h-18v36h18q10 0 10-18t-10-18z') + f('M158 50h84q26 0 26 26v32q0 26-26 26h-84q-26 0-26-26V76q0-26 26-26z') + f('M166 66h68q18 0 18 18v18q0 18-18 18h-68q-18 0-18-18V84q0-18 18-18z') + f('M136 156l-32 44 18 14 26-34zM264 156l32 44-18 14-26-34z') + f('M152 142h96q14 0 14 14v66q0 14-14 14h-96q-14 0-14-14v-66q0-14 14-14z') + f('M200 214q-30-20-24-38q10-16 24 0q14-16 24 0q6 18-24 38z') + f('M156 236h34v36h-44q0-20 10-20z') + f('M210 236h34v16q10 0 10 20h-44z') + dot(178, 90, 7) + dot(222, 90, 7) + line('M184 104q16 10 32 0') },
  { name: ['엘', 'El'], icon: '👸', body: f('M142 90Q140 34 200 34T258 90Q262 140 276 170H124Q138 140 142 90z') + ball(200, 98, 40, 44) + f('M160 52l-6-36 24 16 22-26 22 26 24-16-6 36z') + f('M172 150h56l16 40h-88z') + f('M156 190h88l44 88H112z') + f('M122 256h156l11 24H111z') + f('M172 150q-34 2-40 34l20 8 14-22zM228 150q34 2 40 34l-20 8-14-22z') + dot(184, 96) + dot(216, 96) + line('M186 116q14 12 28 0') },
  { name: ['물고기', 'Fish'], icon: '🐠', body: f('M20 284Q36 230 20 190Q58 220 48 284zM340 284q-12-50 8-86q26 40 14 86z') + f('M278 150l74-52q-14 52 0 104z') + f('M150 84q50-50 100-6l-16 26h-70z') + f('M170 214q26 40 64 32l-10-40z') + f('M60 150Q100 80 180 80T290 150Q260 220 180 220T60 150z') + f('M170 80h36q24 70 0 139h-36q24-70 0-139z') + ball(56, 80, 14) + ball(84, 44, 9) + dot(106, 136, 8) + line('M76 166q14 12 28 2') }
];
const kept = {}; // 언어를 바꿔도 그리던 그림이 남도록, 사이트를 닫기 전까지만 기억합니다.

export function open() {
  const me = current(), id = me?.id || 'guest', mine = kept[id] ||= { page: '', strokes: [], fills: {} };
  let color = COLORS[4][0], size = SIZES[1], erase = false;
  app.innerHTML = `<h1>${T('미술', 'Art')}</h1>${me && me.age < 6 ? `<p>${T('👨‍👩‍👧 어른과 함께 해요.', '👨‍👩‍👧 Play with a grown-up.')}</p>` : ''}
    <div class="row pages" role="group" aria-label="${T('놀이 고르기', 'Choose')}"><button type="button" data-p="">✏️ ${T('자유 그리기', 'Draw')}</button>${PAGES_ART.map((p, i) => `<button type="button" data-p="${i}">${p.icon} ${T(...p.name)}</button>`).join('')}</div>
    <div class="easel"></div>
    <div class="paints" role="group" aria-label="${T('색', 'Colours')}">${COLORS.map(c => `<button type="button" data-c="${c[0]}" style="background:${c[0]}" aria-label="${T(c[1], c[2])}"></button>`).join('')}</div>
    <div class="row brush"><span class="sizes">${SIZES.map((s, i) => `<button type="button" data-s="${s}" aria-label="${T(['가늘게', '보통', '굵게'][i], ['Thin', 'Medium', 'Thick'][i])}"><i style="width:${8 + i * 8}px;height:${8 + i * 8}px"></i></button>`).join('')}</span><button type="button" data-a="erase">🧽 ${T('지우개', 'Eraser')}</button><button type="button" data-a="undo">↩ ${T('되돌리기', 'Undo')}</button><button type="button" data-a="clear">🗑 ${T('모두 지우기', 'Clear')}</button><button type="button" class="on" data-a="save">💾 ${T('저장', 'Save')}</button></div>
    <p class="art-msg" role="status"></p>`;
  const $ = s => app.querySelector(s), say = t => { $('.art-msg').textContent = t; };
  const stamp = title => addStamp(`art-${id}-${today()}`, 'art', title);
  const filled = () => mine.fills[mine.page] ||= [];
  let g;
  const stroke = (s, from = 0) => {
    g.strokeStyle = g.fillStyle = s.c; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round';
    if (s.pts.length === 1) { g.beginPath(); g.arc(...s.pts[0], s.w / 2, 0, 7); g.fill(); return; }
    g.beginPath(); g.moveTo(...s.pts[Math.max(0, from - 1)]);
    for (let i = Math.max(1, from); i < s.pts.length; i++) g.lineTo(...s.pts[i]);
    g.stroke();
  };
  const since = () => mine.strokes.slice(mine.strokes.findLastIndex(s => s.clear) + 1);
  const redraw = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); since().forEach(s => stroke(s)); };
  const paint = () => { const now = {}; filled().forEach(([n, c]) => { now[n] = c; }); app.querySelectorAll('.easel .f').forEach((p, n) => p.setAttribute('fill', now[n] || '#fff')); return now; };
  const tools = () => {
    app.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', !erase && b.dataset.c === color));
    app.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.s) === size));
    const e = $('[data-a=erase]'); e.setAttribute('aria-pressed', erase); e.classList.toggle('on', erase);
    $('.sizes').hidden = mine.page !== '';
    app.querySelectorAll('[data-p]').forEach(b => { b.classList.toggle('on', b.dataset.p === mine.page); b.setAttribute('aria-pressed', b.dataset.p === mine.page); });
  };
  const marks = () => { const done = doneSet(); app.querySelectorAll('[data-p]').forEach(b => { const i = b.dataset.p; b.classList.toggle('is-done', doneNamed(done, 'art', i === '' ? 'free' : i, i === '' ? FREE_ART : PAGES_ART[i].name)); }); };
  const show = () => {
    const free = mine.page === '';
    $('.easel').innerHTML = free ? `<canvas width="${W}" height="${H}" role="img" aria-label="${T('그림판', 'Drawing board')}"></canvas>` : `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" stroke="#1d2150" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${PAGES_ART[mine.page].body}</svg>`;
    if (free) { g = $('canvas').getContext('2d'); redraw(); board($('canvas')); say(T('손가락이나 마우스로 그려요.', 'Draw with a finger or mouse.')); }
    else {
      app.querySelectorAll('.easel .f').forEach((p, n) => { p.dataset.n = n; p.setAttribute('tabindex', 0); p.setAttribute('role', 'button'); p.setAttribute('aria-label', T(`${n + 1}번 칸`, `Part ${n + 1}`)); });
      paint(); say(T('색을 고르고 칸을 콕 눌러요.', 'Pick a colour and tap a part.'));
    }
    tools();
    marks();
  };
  const board = cv => {
    let now = null, finger = null;
    const at = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * W), Math.round((e.clientY - r.top) / r.height * H)]; };
    cv.onpointerdown = e => {
      if (now || e.button) return; // 두 번째 손가락과 오른쪽 단추는 무시합니다.
      e.preventDefault(); finger = e.pointerId;
      try { cv.setPointerCapture(finger); } catch {}
      now = { c: erase ? '#ffffff' : color, w: size * (erase ? 2 : 1), pts: [at(e)] };
      mine.strokes.push(now); stroke(now);
    };
    cv.onpointermove = e => {
      if (!now || e.pointerId !== finger) return;
      const from = now.pts.length;
      for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) now.pts.push(at(x));
      stroke(now, from);
    };
    cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === finger) now = finger = null; };
  };
  const fill = p => {
    const n = Number(p.dataset.n), was = paint();
    if ((was[n] || '') === (erase ? '' : color)) return;
    filled().push([n, erase ? '' : color]);
    const now = paint(), all = app.querySelectorAll('.easel .f').length, done = Object.values(now).filter(Boolean).length;
    if (done < all) return say(T(`${done} / ${all}칸 칠했어요.`, `${done} / ${all} parts done.`));
    markDone('art:' + mine.page);
    const fresh = stamp(T(...PAGES_ART[mine.page].name));
    marks();
    say(fresh ? T('다 칠했어요! 🎉 도장 1개를 받았어요.', 'All done! 🎉 You earned a stamp.') : T('다 칠했어요! 🎉', 'All done! 🎉'));
  };
  $('.easel').onclick = e => { const p = e.target.closest('.f'); if (p) fill(p); };
  $('.easel').onkeydown = e => { const p = e.target.closest?.('.f'); if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fill(p); } };
  const download = cv => new Promise(ok => cv.toBlob(b => {
    if (!b) return ok(false);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = `arvoel-art-${today()}.png`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 20000);
    ok(true);
  }, 'image/png'));
  const save = async () => {
    const free = mine.page === '';
    if (free ? !since().some(s => s.c !== '#ffffff') : !Object.values(paint()).some(Boolean)) return say(T('먼저 그림을 그려요.', 'Draw something first.'));
    let ok = false;
    try {
      if (free) ok = await download($('canvas'));
      else {
        const cv = document.createElement('canvas'), img = new Image(), c = cv.getContext('2d');
        cv.width = W; cv.height = H;
        const s = $('.easel svg').cloneNode(true); s.setAttribute('width', W); s.setAttribute('height', H);
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
        await img.decode();
        c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.drawImage(img, 0, 0, W, H);
        ok = await download(cv);
      }
    } catch {}
    if (!ok) return say(T('저장하지 못했어요. 다시 눌러 주세요.', 'Could not save. Try again.'));
    if (free) markDone('art:free');
    const fresh = free && stamp(T('자유 그리기', 'Drawing'));
    marks();
    say(T('이 기기에 저장했어요.', 'Saved on this device.') + (fresh ? T(' 도장 1개를 받았어요! 🎉', ' You earned a stamp! 🎉') : ''));
  };
  app.querySelector('.pages').onclick = e => { const b = e.target.closest('button'); if (b) { mine.page = b.dataset.p; show(); } };
  app.querySelector('.paints').onclick = e => { const b = e.target.closest('button'); if (b) { color = b.dataset.c; erase = false; tools(); } };
  app.querySelector('.brush').onclick = e => {
    const b = e.target.closest('button'), a = b?.dataset.a, free = mine.page === '';
    if (!b) return;
    if (b.dataset.s) size = Number(b.dataset.s);
    if (a === 'erase') erase = !erase;
    if (a === 'undo') { (free ? mine.strokes : filled()).pop(); free ? redraw() : paint(); }
    if (a === 'clear' && (free ? since().length : filled().length) && confirm(T('그림을 모두 지울까요?', 'Clear the whole picture?'))) { if (free) { mine.strokes.push({ clear: true }); redraw(); } else { mine.fills[mine.page] = []; paint(); } }
    if (a === 'save') save();
    tools();
  };
  show();
  return () => {};
}

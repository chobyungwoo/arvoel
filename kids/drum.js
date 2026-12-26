// 드럼: 마음대로 치기와 따라 치기. 소리는 파일 없이 기기에서 직접 만듭니다.
// app.js 의 T, app, addStamp, today, current 와 progress.js 의 markDone, doneSet 을 함께 씁니다.
const PADS = [
  { id: 'crash', name: ['심벌', 'Crash'], color: '#ffe066', key: 'a' },
  { id: 'hat', name: ['하이햇', 'Hi-hat'], color: '#9be59b', key: 's' },
  { id: 'tom', name: ['탐', 'Tom'], color: '#d3b5ff', key: 'd' },
  { id: 'snare', name: ['작은북', 'Snare'], color: '#8fd3ff', key: 'j' },
  { id: 'kick', name: ['큰북', 'Kick'], color: '#ffb3a0', key: 'k' }
];
// 한 칸이 한 박(반 박)입니다. 두 북을 함께 치는 칸은 '+'로 잇고, 순서는 상관없습니다. 모두 직접 만든 기본 연습 리듬입니다.
export const LESSONS = [
  { name: ['1. 쿵 짝', '1. Boom Clap'], tip: ['큰북과 작은북을 번갈아 쳐요.', 'Take turns: kick and snare.'], steps: 'kick snare kick snare kick snare kick snare', ms: 520 },
  { name: ['2. 쿵쿵 짝', '2. We Will Clap'], tip: ['큰북 두 번, 작은북 한 번!', 'Two kicks, one snare!'], steps: 'kick kick snare kick kick snare kick kick snare', ms: 400 },
  { name: ['3. 첫 록 비트', '3. First Rock Beat'], tip: ['하이햇을 치면서 큰북, 작은북을 함께 쳐요.', 'Keep the hi-hat going and add kick and snare.'], steps: 'kick+hat hat snare+hat hat kick+hat hat snare+hat hat', ms: 380 },
  { name: ['4. 신나는 마무리', '4. Big Finish'], tip: ['탐을 두드리다 심벌로 끝내요.', 'Roll the toms and end with a crash.'], steps: 'kick snare kick snare tom tom tom tom kick+crash', ms: 340 },
  { name: ['5. 씩씩한 행진', '5. Marching'], tip: ['작은북을 다다닥 치며 행진해요.', 'March along with the snare.'], steps: 'kick snare snare snare kick snare snare snare', ms: 300 },
  { name: ['6. 빙글 왈츠', '6. Waltz'], tip: ['쿵 짝 짝, 셋씩 세어요.', 'Count in threes: boom, chick, chick.'], steps: 'kick hat hat kick hat hat kick hat hat kick+crash', ms: 420 },
  { name: ['7. 반짝 디스코', '7. Disco'], tip: ['큰북 다음엔 하이햇!', 'Kick, then hi-hat!'], steps: 'kick hat kick+snare hat kick hat kick+snare hat', ms: 300 },
  { name: ['8. 느릿 힙합', '8. Hip-hop'], tip: ['큰북이 엇박으로 두 번 나와요.', 'Listen for the two quick kicks.'], steps: 'kick+hat hat snare+hat kick+hat hat kick+hat snare+hat hat', ms: 360 },
  { name: ['9. 둥둥 정글', '9. Jungle Toms'], tip: ['탐과 큰북으로 정글을 만들어요.', 'Toms and kick make a jungle.'], steps: 'tom tom kick tom tom kick tom kick tom+crash', ms: 320 },
  { name: ['10. 파티 타임', '10. Party Time'], tip: ['모든 북을 다 써 봐요!', 'Use every drum!'], steps: 'kick+hat hat snare+hat hat tom tom snare snare kick+crash', ms: 300 }
];

// 버튼마다 직접 그린 드럼 그림입니다. 북통 옆면, 북가죽, 테두리와 받침대를 그립니다.
const INK = 'stroke="#1d2150" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const stand = (x, y) => `<path d="M${x} ${y}V118M${x} 98L${x - 22} 118M${x} 98L${x + 22} 118" fill="none" stroke="#6b7090" stroke-width="4" stroke-linecap="round"/>`;
const shell = (x, y, rx, ry, h, c) => `<path d="M${x - rx} ${y}v${h}c0 ${ry * 1.3} ${rx * 2} ${ry * 1.3} ${rx * 2} 0v-${h}" fill="${c}" ${INK}/>
  ${[-.62, -.2, .2, .62].map(k => `<path d="M${x + rx * k} ${y + ry * .9}v${h - 2}" stroke="#e9ecf5" stroke-width="4" stroke-linecap="round"/>`).join('')}
  <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#e3e7f2" ${INK}/><ellipse cx="${x}" cy="${y}" rx="${rx - 6}" ry="${ry - 3.5}" fill="#fffaf0" stroke="#b9bfd6" stroke-width="1.5"/>`;
const cymbal = (x, y, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * .24}" fill="#f4c542" ${INK}/>
  <ellipse cx="${x}" cy="${y - 1}" rx="${rx * .66}" ry="${rx * .14}" fill="none" stroke="#fff0a8" stroke-width="2"/><ellipse cx="${x}" cy="${y - 4}" rx="${rx * .18}" ry="${rx * .1}" fill="#ffe27a" ${INK}/>`;
const ART = {
  crash: stand(60, 40) + cymbal(60, 36, 54),
  hat: stand(60, 56) + cymbal(60, 52, 46) + cymbal(60, 36, 46) + '<path d="M60 32V14" stroke="#6b7090" stroke-width="4" stroke-linecap="round"/>',
  tom: stand(60, 80) + shell(60, 40, 44, 15, 38, '#8a6cff'),
  snare: stand(60, 80) + shell(60, 48, 50, 17, 24, '#2f9be0'),
  kick: `<path d="M22 100l-10 18M98 100l10 18" stroke="#6b7090" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="62" r="55" fill="#e5484d" ${INK}/><circle cx="60" cy="62" r="45" fill="#fffaf0" ${INK}/>
    <path d="M60 40l6.5 13.5 14.5 2-10.5 10 2.5 14.5-13-7-13 7 2.5-14.5-10.5-10 14.5-2z" fill="#ffd23f" ${INK}/>${[0, 45, 135, 180, 225, 315].map(a => `<circle cx="${(60 + 50 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(62 + 50 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="3.5" fill="#e9ecf5" stroke="#1d2150" stroke-width="1.5"/>`).join('')}`
};
const picture = id => `<svg viewBox="0 0 120 122" aria-hidden="true">${ART[id]}</svg>`;

export function open() {
  const me = current(), young = me && me.age < 6;
  let ctx, noise, lesson = null, steps = [], at = 0, hit = new Set(), demo = -1, timer = 0, again = 0;
  const audio = () => {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    if (!noise) {
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ctx;
  };
  // 북통은 음이 내려가는 소리, 작은북 줄과 심벌은 걸러 낸 잡음으로 만듭니다.
  const tone = (from, to, len, vol, type = 'sine') => {
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len);
  };
  const hiss = (hz, len, vol) => {
    const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = 'highpass'; f.frequency.value = hz;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f).connect(g).connect(ctx.destination); s.start(t, Math.random() * .2); s.stop(t + len);
  };
  const SOUND = {
    kick: () => tone(160, 45, .32, .9),
    snare: () => { tone(220, 120, .12, .35, 'triangle'); hiss(1400, .2, .4); },
    hat: () => hiss(7000, .07, .25),
    tom: () => tone(240, 110, .35, .55),
    crash: () => hiss(4000, .8, .3)
  };
  const play = id => {
    try { audio(); SOUND[id](); } catch {}
    const b = app.querySelector(`[data-pad="${id}"]`);
    if (!b) return;
    b.classList.add('down');
    setTimeout(() => b.classList.remove('down'), 120);
  };
  app.innerHTML = `${musicTabs('drum')}<div class="drumroom"><div class="drumside"><h1>${T('드럼 치기', 'Drums')}</h1>${young ? `<p>${T('👨‍👩‍👧 어른과 함께 해요.', '👨‍👩‍👧 Play with a grown-up.')}</p>` : ''}
    <div class="row songs" role="group" aria-label="${T('놀이 고르기', 'Choose')}"><button type="button" data-song="">🥁 ${T('마음대로 치기', 'Free play')}</button>${LESSONS.map((l, i) => `<button type="button" data-song="${i}">${T(...l.name)} ${lvTag('AABBBCCCDD'[i])}</button>`).join('')}</div>
    <div class="row" style="justify-content:center;align-items:center;margin:4px 0"><button type="button" id="demo" hidden></button><p class="tune" role="status"></p></div>
    <div class="beats" aria-hidden="true" hidden></div></div>
    <div class="drums">${PADS.map(p => `<button type="button" data-pad="${p.id}" style="--c:${p.color}">${picture(p.id)}<b>${T(...p.name)}</b></button>`).join('')}</div></div>`;
  const $ = s => app.querySelector(s), say = t => { $('.tune').textContent = t; };
  const marks = () => { const done = doneSet(); app.querySelectorAll('.songs button').forEach(b => { b.classList.toggle('is-done', b.dataset.song !== '' && done.has('drum:' + b.dataset.song)); }); };
  const mark = () => {
    const now = demo >= 0 ? demo : at, want = lesson && steps[now] ? steps[now] : [];
    app.querySelectorAll('[data-pad]').forEach(b => b.classList.toggle('next', want.includes(b.dataset.pad) && !(demo < 0 && hit.has(b.dataset.pad))));
    $('.beats').hidden = $('#demo').hidden = !lesson;
    $('#demo').textContent = demo >= 0 ? T('■ 멈추기', '■ Stop') : T('▶ 들어 보기', '▶ Listen');
    $('.beats').innerHTML = steps.map((s, i) => `<i class="${i < now ? 'past' : i === now ? 'now' : ''}">${s.map(id => `<span style="background:${PADS.find(p => p.id === id).color}"></span>`).join('')}</i>`).join('');
  };
  const stop = () => { if (demo < 0) return; clearTimeout(timer); demo = -1; mark(); };
  const listen = () => {
    if (demo >= steps.length) { demo = -1; return mark(); }
    steps[demo].forEach(play);
    mark();
    timer = setTimeout(() => { demo++; listen(); }, lesson.ms);
  };
  const reset = () => { clearTimeout(timer); clearTimeout(again); demo = -1; at = 0; hit = new Set(); };
  const choose = v => {
    reset();
    lesson = v === '' ? null : LESSONS[v];
    // 6살보다 어리면 앞의 네 박만 칩니다.
    steps = lesson ? lesson.steps.split(' ').map(s => s.split('+')).slice(0, young ? 4 : undefined) : [];
    app.querySelectorAll('.songs button').forEach(b => { b.classList.toggle('on', b.dataset.song === v); b.setAttribute('aria-pressed', b.dataset.song === v); });
    say(lesson ? T(...lesson.tip) : T('북을 마음대로 두드려요.', 'Tap any drum.'));
    mark();
  };
  const press = id => {
    stop();
    play(id);
    if (!lesson || at >= steps.length) return;
    // 틀려도 깎지 않고 맞는 북을 기다립니다.
    if (!steps[at].includes(id)) return say(T('괜찮아요. 반짝이는 북을 쳐 봐요.', "That's okay. Hit the glowing drum."));
    hit.add(id);
    if (steps[at].every(x => hit.has(x))) { at++; hit = new Set(); say(`🥁 ${at} / ${steps.length}`); }
    mark();
    if (at < steps.length) return;
    markDone('drum:' + LESSONS.indexOf(lesson));
    const fresh = addStamp(`music-${me?.id || 'guest'}-${today()}`, 'music', T(...lesson.name));
    marks();
    say(fresh ? T('멋져요! 🎉 도장 1개를 받았어요.', 'Great! 🎉 You earned a stamp.') : T('멋져요! 🎉 오늘 음악 도장은 이미 받았어요.', "Great! 🎉 You already have today's music stamp."));
    again = setTimeout(() => { at = 0; mark(); }, 2500);
  };
  // 손가락마다 따로 받아 두 북을 함께 칠 수 있습니다. 키보드는 Enter 또는 A S D J K.
  $('.drums').onpointerdown = e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); press(b.dataset.pad); } };
  $('.drums').onclick = e => { const b = e.target.closest('button'); if (b && e.detail === 0) press(b.dataset.pad); };
  $('.drums').oncontextmenu = e => e.preventDefault();
  $('.songs').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.song); };
  $('#demo').onclick = () => { if (demo >= 0) return stop(); reset(); demo = 0; listen(); };
  const onKey = e => { const p = !e.repeat && !e.ctrlKey && !e.metaKey && PADS.find(x => x.key === e.key.toLowerCase()); if (p) press(p.id); };
  addEventListener('keydown', onKey);
  // 북 그림을 남은 화면 높이에 맞춥니다(가로 700px 이상).
  const fit = () => {
    const kit = $('.drums');
    if (!kit) return;
    kit.style.width = '';
    if (innerWidth < 700) return;
    const high = Math.max(300, innerHeight - (kit.getBoundingClientRect().top + scrollY) - 16);
    const beside = getComputedStyle(kit.parentElement).display === 'grid' ? $('.drumside').offsetWidth + 16 : 0;
    kit.style.width = Math.min(kit.parentElement.clientWidth - beside, high / .86, 760) + 'px';
  };
  choose('');
  marks();
  addEventListener('resize', fit);
  const later = requestAnimationFrame(fit);
  // 곡을 고르면 위쪽 높이가 달라지므로 다시 맞춥니다.
  const watch = new ResizeObserver(() => fit());
  watch.observe($('.drumside'));
  return () => { removeEventListener('keydown', onKey); removeEventListener('resize', fit); cancelAnimationFrame(later); watch.disconnect(); reset(); ctx?.close?.().catch(() => {}); };
}

// 음악: 건반 치기와 따라 치기. 소리는 파일 없이 기기에서 직접 만듭니다.
// app.js 의 T, app, addStamp, today, current 를 함께 씁니다.
const KEYS = [['도', 'C', 261.63, '#ff8f8f'], ['레', 'D', 293.66, '#ffb870'], ['미', 'E', 329.63, '#ffe066'], ['파', 'F', 349.23, '#9be59b'], ['솔', 'G', 392, '#8fd3ff'], ['라', 'A', 440, '#a9bbff'], ['시', 'B', 493.88, '#d3b5ff'], ['도', 'C', 523.25, '#ffb3d9']];
// 저작권이 끝난 전래 곡조만 쓰고 가사는 넣지 않습니다. 숫자는 건반 순서(1=도 … 8=높은 도), short 는 6살보다 어릴 때 치는 앞부분입니다.
export const SONGS = [
  // 프랑스 전래 곡조 "Ah! vous dirai-je, maman"(1761년 출판)
  { name: ['작은 별', 'Twinkle Star'], notes: '115566544332215544332554433211556654433221', short: 14 },
  // 미국 전래 곡조 "Mary Had a Little Lamb"(1830년대)
  { name: ['메리의 어린 양', "Mary's Lamb"], notes: '32123332223553212333322321', short: 13 },
  // 독일 전래 곡조 "Hänschen klein"(19세기)
  { name: ['나비야', 'Little Hans'], notes: '5334221234555533422135512222234333334553342213551', short: 13 }
];

export function open() {
  const me = current(), young = me && me.age < 6;
  let ctx, song = null, at = 0, timer = 0;
  const sound = f => {
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime;
      // 기본음에 작은 배음을 더해 부드러운 건반 소리를 냅니다.
      for (const [k, v] of [[1, .22], [2, .06], [3, .025]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f * k;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(v, t + .012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 / k);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + 1.15);
      }
    } catch {}
  };
  app.innerHTML = `<h1>${T('음악', 'Music')}</h1>${young ? `<p>${T('👨‍👩‍👧 어른과 함께 해요.', '👨‍👩‍👧 Play with a grown-up.')}</p>` : ''}
    <div class="row songs" role="group" aria-label="${T('놀이 고르기', 'Choose')}"><button type="button" data-song="">🎹 ${T('마음대로 치기', 'Free play')}</button>${SONGS.map((s, i) => `<button type="button" data-song="${i}">🎵 ${T(...s.name)}</button>`).join('')}</div>
    <p class="tune" role="status"></p><div class="meter" hidden><span></span></div>
    <div class="piano">${KEYS.map((k, i) => `<button type="button" data-k="${i}" style="background:${k[3]}" aria-label="${T(i === 7 ? '높은 도' : k[0], i === 7 ? 'high C' : k[1])}">${T(k[0], k[1])}</button>`).join('')}</div>`;
  const $ = s => app.querySelector(s), keys = [...app.querySelectorAll('.piano button')], say = t => { $('.tune').textContent = t; };
  const mark = () => {
    keys.forEach((b, i) => b.classList.toggle('next', !!song && i === song.notes[at] - 1));
    $('.meter').hidden = !song;
    if (song) $('.meter span').style.width = at / song.notes.length * 100 + '%';
  };
  const choose = v => {
    clearTimeout(timer);
    const s = v === '' ? null : SONGS[v];
    song = s && { name: s.name, notes: young ? s.notes.slice(0, s.short) : s.notes };
    at = 0;
    app.querySelectorAll('.songs button').forEach(b => { b.classList.toggle('on', b.dataset.song === v); b.setAttribute('aria-pressed', b.dataset.song === v); });
    say(song ? T('반짝이는 건반을 눌러요.', 'Press the glowing key.') : T('건반을 마음대로 눌러요.', 'Press any key.'));
    mark();
  };
  const press = i => {
    sound(KEYS[i][2]);
    const b = keys[i];
    b.classList.add('down');
    setTimeout(() => b.classList.remove('down'), 160);
    if (!song || at >= song.notes.length) return;
    // 틀려도 깎지 않고 맞는 건반을 기다립니다.
    if (i !== song.notes[at] - 1) return say(T('괜찮아요. 반짝이는 건반을 찾아봐요.', "That's okay. Find the glowing key."));
    at++;
    say(`♪ ${at} / ${song.notes.length}`);
    mark();
    if (at < song.notes.length) return;
    const fresh = addStamp(`music-${me?.id || 'guest'}-${today()}`, 'music', T(...song.name));
    say(fresh ? T('끝까지 쳤어요! 🎉 도장 1개를 받았어요.', 'You finished! 🎉 You earned a stamp.') : T('끝까지 쳤어요! 🎉 오늘 음악 도장은 이미 받았어요.', "You finished! 🎉 You already have today's music stamp."));
    timer = setTimeout(() => { at = 0; mark(); }, 2500);
  };
  // 손가락마다 따로 받아 여러 건반을 함께 누를 수 있습니다. 키보드(Enter)로도 됩니다.
  $('.piano').onpointerdown = e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); press(Number(b.dataset.k)); } };
  $('.piano').onclick = e => { const b = e.target.closest('button'); if (b && e.detail === 0) press(Number(b.dataset.k)); };
  $('.piano').oncontextmenu = e => e.preventDefault();
  $('.songs').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.song); };
  choose('');
  return () => { clearTimeout(timer); ctx?.close?.().catch(() => {}); };
}

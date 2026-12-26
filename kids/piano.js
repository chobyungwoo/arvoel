// 음악: 건반 치기와 따라 치기. 소리는 파일 없이 기기에서 직접 만듭니다.
// app.js 의 T, app, addStamp, today, current 를 함께 씁니다.
const KEYS = [['도', 'C', 261.63, '#ff8f8f'], ['레', 'D', 293.66, '#ffb870'], ['미', 'E', 329.63, '#ffe066'], ['파', 'F', 349.23, '#9be59b'], ['솔', 'G', 392, '#8fd3ff'], ['라', 'A', 440, '#a9bbff'], ['시', 'B', 493.88, '#d3b5ff'], ['도', 'C', 523.25, '#ffb3d9']];
// 검은 건반: [왼쪽 흰 건반 번호, 음이름, 주파수]. 곡에는 쓰지 않고 마음대로 칠 때 소리가 납니다.
const BLACK = [[1, 'C#', 277.18], [2, 'D#', 311.13], [4, 'F#', 369.99], [5, 'G#', 415.3], [6, 'A#', 466.16]];
// 저작권 보호 기간이 끝난 곡조만 쓰고 가사는 넣지 않습니다. 숫자는 건반 순서(1=도 … 8=높은 도), len 은 음 길이(1=8분, 2=4분, 4=2분, 8=온음표, 한 마디는 8), short 는 6살보다 어릴 때 치는 앞부분입니다.
export const SONGS = [
  // 프랑스 전래 곡조 "Ah! vous dirai-je, maman"(1761년 출판)
  { name: ['작은 별', 'Twinkle Star'], notes: '115566544332215544332554433211556654433221', len: '222222422222242222224222222422222242222224', short: 14 },
  // 미국 전래 곡조 "Mary Had a Little Lamb"(1830년대)
  { name: ['메리의 어린 양', "Mary's Lamb"], notes: '32123332223553212333322321', len: '22222242242242222222222228', short: 13 },
  // 독일 전래 곡조 "Hänschen klein"(19세기)
  { name: ['나비야', 'Little Hans'], notes: '5334221234555533422135512222234333334553342213551', len: '2242242222224224224222282222224222222422422422228', short: 13 },
  // 작곡자를 알 수 없는 피아노 곡조 "Der Flohwalzer"(IMSLP: Anonymous, 1876). 검은 건반 대신 흰 건반 8개로 옮긴 단순한 가락입니다. pick 은 첫 마디 앞의 못갖춘마디 길이.
  { name: ['고양이춤', 'Cat Dance'], notes: '65133651336513635446554465544655464133', len: '11222112221122222221122211222112222222', ms: 150, short: 16, pick: 2 },
  // 베토벤 교향곡 9번 "환희의 송가"(1824년)
  { name: ['환희의 송가', 'Ode to Joy'], notes: '334554321123322334554321123211', len: '222222222222314222222222222314', short: 15 },
  // 제임스 피어폰트 "Jingle Bells"(1857년)의 후렴
  { name: ['징글벨', 'Jingle Bells'], notes: '33333335123444443333322325', len: '22422422318223122211222244', short: 11 },
  // 영국 전래 곡조 "London Bridge"
  { name: ['런던 다리', 'London Bridge'], notes: '565434523434556543452531', len: '312222422422431222244426', short: 13 },
  // 미국 전래 곡조 "Old MacDonald"
  { name: ['맥도널드 농장', 'Old MacDonald'], notes: '44412216655414441221665541144411444444444444122166554', len: '22222242222622222224222281122211222112112222222422228', short: 12 },
  // 스티븐 포스터 "Oh! Susanna"(1848년)
  { name: ['오 수재너', 'Oh! Susanna'], notes: '1235565312332121235565312332214466655312123556531233221', len: '1122312231222261122312231222284424222226112231223122228', short: 17, pick: 2 },
  // 드보르자크 교향곡 9번 "신세계" 2악장 주제(1893년)
  { name: ['꿈속의 고향', 'Going Home'], notes: '3553212353235532123211', len: '3143142222831431422318', short: 11 }
];

// 오선 악보: 지금 칠 음이 있는 두 마디를 직접 그립니다.
function sheet(song, now) {
  let t = song.pick ? 8 - song.pick : 0;
  const all = [...song.notes].map((k, i) => { const n = { i, k: Number(k), len: Number(song.len[i]), t }; t += n.len; return n; });
  const page = n => Math.floor(n.t / 16), cur = page(all[Math.min(now, all.length - 1)]), list = all.filter(n => page(n) === cur);
  const X = n => 100 + (n.t - cur * 16) * 33 + (n.t % 16 >= 8 ? 12 : 0), Y = n => 108 - (n.k - 3) * 6;
  let s = [60, 72, 84, 96, 108].map(y => `<path d="M12 ${y}H648"/>`).join('') + '<path d="M352 60V108M648 60V108" stroke-width="3"/><path d="M42 124c-9 4-14-6-6-8 8 0 7 14 1 14 M41 122L34 52c-1-14 12-18 11-4-1 14-23 22-23 40 0 26 34 24 32 4-2-16-24-14-22 2 1 6 5 8 9 8" stroke-width="3.5"/>';
  list.forEach((n, j) => {
    const x = X(n), y = Y(n), up = n.k < 7, sx = up ? x + 8 : x - 8, pair = n.len === 1 && list[j + 1]?.len === 1 && n.t % 2 === 0 ? list[j + 1] : null, tail = n.len === 1 && n.t % 2 === 1;
    const top = pair || tail ? 50 : up ? y - 40 : y + 40;
    s += `<g opacity="${n.i < now ? .35 : 1}">${n.i === now ? `<rect x="${x - 17}" y="34" width="34" height="140" rx="10" fill="#ffe066" stroke="none"/>` : ''}
      ${n.k === 1 ? `<path d="M${x - 15} ${y}H${x + 15}"/>` : ''}<ellipse cx="${x}" cy="${y}" rx="9" ry="6.5" transform="rotate(-18 ${x} ${y})" fill="${n.len >= 4 ? '#fff' : '#1d2150'}" stroke-width="3"/>
      ${n.len < 8 ? `<path d="M${sx} ${y}V${top}" stroke-width="2.5"/>` : ''}${pair ? `<path d="M${sx - 1} 50H${X(pair) + 9}" stroke-width="7"/>` : ''}
      <rect x="${x - 16}" y="142" width="32" height="32" rx="8" fill="${KEYS[n.k - 1][3]}" stroke="none"/><text x="${x}" y="167" text-anchor="middle" font-size="25" fill="#1d2150" stroke="none">${T(KEYS[n.k - 1][0], KEYS[n.k - 1][1])}</text></g>`;
  });
  return s;
}

export function open() {
  const me = current(), young = me && me.age < 6;
  let ctx, song = null, at = 0, timer = 0, demo = -1;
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
  app.innerHTML = `${musicTabs('piano')}<h1>${T('음악', 'Music')}</h1>${young ? `<p>${T('👨‍👩‍👧 어른과 함께 해요.', '👨‍👩‍👧 Play with a grown-up.')}</p>` : ''}
    <div class="row songs" role="group" aria-label="${T('놀이 고르기', 'Choose')}"><button type="button" data-song="">🎹 ${T('마음대로 치기', 'Free play')}</button>${SONGS.map((s, i) => `<button type="button" data-song="${i}">🎵 ${T(...s.name)} ${lvTag('AAACBBBCDD'[i])}</button>`).join('')}</div>
    <svg class="staff" viewBox="0 0 660 182" role="img" aria-label="${T('악보', 'Sheet music')}" fill="none" stroke="#1d2150" stroke-width="1.5" hidden></svg>
    <div class="row" style="justify-content:center;align-items:center;margin:4px 0"><button type="button" id="demo" hidden></button><p class="tune" role="status"></p></div><div class="meter" hidden><span></span></div>
    <div class="piano">${KEYS.map((k, i) => `<button type="button" data-k="${i}" aria-label="${T(i === 7 ? '높은 도' : k[0], i === 7 ? 'high C' : k[1])}"><span style="--c:${k[3]}">${T(k[0], k[1])}</span></button>`).join('')}${BLACK.map(([after, name], i) => `<button type="button" class="black" data-b="${i}" style="left:${after * 12.5}%" aria-label="${T('검은 건반 ' + name.replace('#', ' 올림'), name.replace('#', ' sharp'))}"></button>`).join('')}</div>`;
  const $ = s => app.querySelector(s), keys = [...app.querySelectorAll('.piano [data-k]')], say = t => { $('.tune').textContent = t; };
  const mark = () => {
    const now = demo >= 0 ? demo : at;
    keys.forEach((b, i) => b.classList.toggle('next', !!song && i === song.notes[now] - 1));
    $(".staff").toggleAttribute('hidden', !song);
    if (song) $(".staff").innerHTML = sheet(song, now);
    $('#demo').hidden = !song;
    $('#demo').textContent = demo >= 0 ? T('■ 멈추기', '■ Stop') : T('▶ 들어 보기', '▶ Listen');
    $('.meter').hidden = !song;
    if (song) $('.meter span').style.width = at / song.notes.length * 100 + '%';
  };
  // 들어 보기: 악보대로 한 번 들려줍니다. 건반을 누르면 멈춥니다.
  const stop = () => { if (demo < 0) return; clearTimeout(timer); demo = -1; mark(); };
  const play = () => {
    if (demo >= song.notes.length) { demo = -1; return mark(); }
    sound(KEYS[song.notes[demo] - 1][2]);
    mark();
    timer = setTimeout(() => { demo++; play(); }, song.len[demo] * (song.ms || 240));
  };
  const marks = () => { const done = doneSet(); app.querySelectorAll('.songs button').forEach(b => { const i = b.dataset.song; b.classList.toggle('is-done', i !== '' && doneNamed(done, 'music', i, SONGS[i].name)); }); };
  const choose = v => {
    clearTimeout(timer); demo = -1;
    const s = v === '' ? null : SONGS[v];
    song = s && { ...s, notes: young ? s.notes.slice(0, s.short) : s.notes };
    at = 0;
    if (song) document.body.dataset.song = 'on'; else delete document.body.dataset.song;
    app.querySelectorAll('.songs button').forEach(b => { b.classList.toggle('on', b.dataset.song === v); b.setAttribute('aria-pressed', b.dataset.song === v); });
    say(song ? T('반짝이는 건반을 눌러요.', 'Press the glowing key.') : T('건반을 마음대로 눌러요.', 'Press any key.'));
    mark();
  };
  const press = i => {
    stop();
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
    markDone('music:' + SONGS.findIndex(s => s.name === song.name));
    const fresh = addStamp(`music-${me?.id || 'guest'}-${today()}`, 'music', T(...song.name));
    marks();
    say(fresh ? T('끝까지 쳤어요! 🎉 도장 1개를 받았어요.', 'You finished! 🎉 You earned a stamp.') : T('끝까지 쳤어요! 🎉 오늘 음악 도장은 이미 받았어요.', "You finished! 🎉 You already have today's music stamp."));
    timer = setTimeout(() => { at = 0; mark(); }, 2500);
  };
  const black = b => {
    stop();
    sound(BLACK[b.dataset.b][2]);
    b.classList.add('down');
    setTimeout(() => b.classList.remove('down'), 160);
    if (song && at < song.notes.length) say(T('괜찮아요. 반짝이는 건반을 찾아봐요.', "That's okay. Find the glowing key."));
  };
  const hit = b => b.dataset.b === undefined ? press(Number(b.dataset.k)) : black(b);
  // 손가락마다 따로 받아 여러 건반을 함께 누를 수 있습니다. 키보드(Enter)로도 됩니다.
  $('.piano').onpointerdown = e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); hit(b); } };
  $('.piano').onclick = e => { const b = e.target.closest('button'); if (b && e.detail === 0) hit(b); };
  $('.piano').oncontextmenu = e => e.preventDefault();
  $('.songs').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.song); };
  $('#demo').onclick = () => { if (demo >= 0) return stop(); clearTimeout(timer); at = 0; demo = 0; play(); };
  choose('');
  marks();
  return () => { delete document.body.dataset.song; clearTimeout(timer); ctx?.close?.().catch(() => {}); };
}

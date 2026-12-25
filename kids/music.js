// 배경음악 3곡. 음원 파일 없이 기기에서 음을 만들어 연주합니다(직접 만든 곡).
(() => {
// 한 칸은 8분음표, 숫자는 MIDI 음 높이, 0은 쉼표. 8마디가 한 바퀴입니다.
const SONGS = [
  { ko: '통통 아침', en: 'Bouncy morning', bpm: 108, lead: 'triangle', chords: [[48, 64, 67], [45, 64, 69], [41, 65, 69], [43, 62, 67]],
    tune: [72,0,76,79, 76,0,72,0, 69,0,72,76, 72,0,69,0, 65,69,72,0, 77,0,72,0, 67,71,74,0, 79,74,71,0,
           76,79,84,0, 79,0,76,0, 81,0,76,72, 76,0,69,0, 77,76,74,72, 69,0,72,0, 74,0,71,74, 72,0,0,0] },
  { ko: '구름 산책', en: 'Cloud walk', bpm: 84, lead: 'sine', chords: [[41, 65, 69], [48, 64, 67], [38, 65, 69], [46, 65, 70]],
    tune: [69,0,0,72, 77,0,76,0, 76,0,72,0, 67,0,0,0, 69,0,74,0, 77,0,74,0, 74,0,70,0, 65,0,0,0,
           72,0,77,0, 81,0,79,77, 79,0,76,0, 72,0,0,0, 74,0,77,0, 81,0,77,74, 70,0,74,0, 77,0,0,0] },
  { ko: '별나라 행진', en: 'Star march', bpm: 118, lead: 'square', chords: [[43, 62, 67], [40, 64, 67], [48, 64, 72], [38, 62, 69]],
    tune: [67,67,71,0, 74,0,71,0, 64,67,71,0, 76,0,71,0, 72,72,76,0, 79,0,76,0, 74,0,69,74, 78,0,74,0,
           79,0,74,71, 74,0,67,0, 76,0,71,67, 71,0,64,0, 84,0,79,76, 79,0,72,0, 74,76,78,81, 79,0,0,0] }
];
const hz = m => 440 * 2 ** ((m - 69) / 12);
let ctx, out, timer, step = 0, at = 0, prefs = { on: false, song: 0, vol: 0.5 }, quietUntil = 0, started = false;

function tone(m, t, length, type, volume) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.value = hz(m);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + length + 0.02);
}
// 읽어주기나 효과음이 들릴 때는 음악을 낮춥니다.
const busy = () => !!window.speechSynthesis?.speaking || performance.now() < quietUntil;
const level = () => prefs.vol * (busy() ? 0.12 : 1);
function tick() {
  if (!ctx) return;
  out.gain.setTargetAtTime(level(), ctx.currentTime, 0.08);
  if (ctx.state !== 'running') return;
  const song = SONGS[prefs.song] || SONGS[0], eighth = 30 / song.bpm;
  if (at < ctx.currentTime) at = ctx.currentTime + 0.05;
  while (at < ctx.currentTime + 0.4) {
    const i = step % song.tune.length, chord = song.chords[Math.floor(i / 8) % song.chords.length], beat = i % 8;
    const note = song.tune[i];
    if (note) tone(note, at, eighth * 1.9, song.lead, song.lead === 'square' ? 0.035 : 0.11);
    if (beat === 0 || beat === 4) tone(chord[0] + (beat ? 7 : 0), at, eighth * 3, 'sine', 0.14);
    if (beat === 2 || beat === 6) { tone(chord[1], at, eighth * 1.4, 'sine', 0.04); tone(chord[2], at, eighth * 1.4, 'sine', 0.04); }
    step++;
    at += eighth;
  }
}
function stop() {
  clearInterval(timer);
  timer = null;
  if (ctx) { out.gain.setTargetAtTime(0, ctx.currentTime, 0.03); ctx.suspend().catch(() => {}); }
}
// 브라우저는 화면을 한 번 눌러야 소리를 낼 수 있습니다.
function start() {
  if (!prefs.on || document.visibilityState === 'hidden') return;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createGain();
      out.gain.value = 0;
      out.connect(ctx.destination);
    }
    started = true;
    ctx.resume().catch(() => {});
    if (!timer) timer = setInterval(tick, 100);
    tick();
  } catch {}
}
for (const type of ['pointerup', 'touchend', 'keydown', 'click']) addEventListener(type, e => {
  if (e.target?.closest?.('#music') || !prefs.on || MUSIC.playing()) return;
  start();
}, true);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stop(); else if (started) start(); });
addEventListener('pagehide', stop);
addEventListener('pageshow', () => { if (started) start(); });

const effect = window.SFX;
window.SFX = name => { quietUntil = performance.now() + (name === 'key' ? 350 : name === 'level' ? 1300 : 700); if (ctx) out.gain.setTargetAtTime(level(), ctx.currentTime, 0.03); effect(name); };

window.MUSIC = {
  SONGS,
  start,
  get: () => ({ ...prefs }),
  set(next) {
    const changed = next.song !== prefs.song;
    prefs = { ...prefs, ...next };
    if (changed) step = 0;
    if (!prefs.on) return stop();
    if (started) start();
  },
  playing: () => !!timer && ctx?.state === 'running',
  state: () => ({ on: prefs.on, song: prefs.song, vol: prefs.vol, ducked: busy(), running: !!timer && ctx?.state === 'running', step })
};
})();

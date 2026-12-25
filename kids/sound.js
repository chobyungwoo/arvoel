// 효과음은 파일 없이 기기에서 직접 만듭니다.
(() => {
let ctx;
const tone = (freq, start, length, type = 'sine', volume = 0.12) => {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + length);
};
const SOUNDS = {
  key: () => tone(620 + Math.random() * 120, 0, 0.05, 'triangle', 0.07),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.18)),
  bad: () => { tone(220, 0, 0.14, 'sawtooth', 0.06); tone(175, 0.13, 0.2, 'sawtooth', 0.06); },
  level: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.22))
};
// 아이폰 무음 스위치가 켜져 있어도 효과음이 나도록 합니다(지원하는 기기만).
window.SFX = name => {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    SOUNDS[name]();
    window.lastSound = name;
  } catch {}
};
})();

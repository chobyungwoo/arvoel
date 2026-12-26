// 축하 효과: 색종이, 레벨업 선물, 모으는 스티커, 열리는 배경, 상장. 모두 이 기기에서만 동작합니다.
const STICKERS = ['🦕', '🚀', '🐳', '🦋', '🌈', '🪐', '🐼', '🎨', '⚽', '🤖', '👑', '🐢', '🦄', '🔭', '🌻', '🐧', '🏆', '🎈', '🍉', '⛵'];
// [이름, 필요한 레벨, 그림, 한글, 영어]. 1레벨 5가지는 처음부터 고를 수 있습니다.
const THEMES = [['day', 1, '☀️', '기본', 'Basic'], ['sky', 1, '☁️', '하늘', 'Sky'], ['forest', 1, '🌳', '숲', 'Forest'], ['space', 1, '🪐', '우주', 'Space'], ['candy', 1, '🍭', '사탕', 'Candy'], ['sea', 2, '🐳', '바다', 'Ocean'], ['rainbow', 4, '🌈', '무지개', 'Rainbow'], ['night', 5, '✨', '별밤', 'Starry']];
const themeButtons = (lv, picked) => THEMES.map(([k, need, icon, ko, en]) => `<button type="button" data-theme-pick="${k}" ${lv < need ? 'disabled' : ''} aria-pressed="${picked === k}"><span class="swatch" data-swatch="${k}">${lv < need ? '🔒' : icon}</span><small>${T(ko, en)}${lv < need ? ' · Lv.' + need : ''}</small></button>`).join('');
const sticker = lv => STICKERS[(lv - 2) % STICKERS.length];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function confetti(count = 90) {
  if (calm()) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), colors = ['#ff5252', '#ffb02e', '#4caf50', '#27c2d3', '#42a5f5', '#ff7ab8', '#8b7bff'];
  c.className = 'confetti';
  c.width = innerWidth; c.height = innerHeight;
  document.body.append(c);
  const bits = Array.from({ length: count }, (_, i) => ({ x: innerWidth / 2, y: innerHeight * 0.42, vx: (Math.random() - 0.5) * 13, vy: -5 - Math.random() * 11, s: 6 + Math.random() * 8, a: Math.random() * 6, color: colors[i % colors.length] }));
  let frame = 0;
  const step = () => {
    x.clearRect(0, 0, c.width, c.height);
    for (const b of bits) {
      b.x += b.vx; b.y += b.vy; b.vy += 0.3; b.vx *= 0.99; b.a += 0.2;
      x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillStyle = b.color; x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); x.restore();
    }
    if (++frame < 130 && c.isConnected) requestAnimationFrame(step); else c.remove();
  };
  step();
}

// 창이 떠 있는 동안에는 뒤 화면을 누르거나 읽을 수 없게 합니다.
function popup(html, label) {
  const d = document.createElement('div');
  d.className = 'break';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-modal', 'true');
  d.setAttribute('aria-label', label);
  d.innerHTML = `<div class="card">${html}</div>`;
  const close = ARV.dialog(d, d.firstChild);
  d.close = keepHistory => close(keepHistory === true);
  d.querySelector('input, button:not(.x)')?.focus();
  return d;
}

// 참 잘했어요 도장 그림(직접 그림)
const STAMP = size => `<svg class="stamp-art ${size || ''}" viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-10 60 60)" fill="none" stroke="#d7263d"><circle cx="60" cy="60" r="54" stroke-width="7" fill="#fff5f4"/><circle cx="60" cy="60" r="44" stroke-width="2.5"/>${size === 'mini' ? '<path d="M60 30l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z" fill="#d7263d" stroke="none"/>' : '<g fill="#d7263d" stroke="none" text-anchor="middle" font-weight="900" font-family="system-ui,sans-serif"><path d="M60 21l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/><text x="60" y="68" font-size="30">참</text><text x="60" y="90" font-size="19">잘했어요</text></g>'}</g></svg>`;
// 도장 팝업: 위에서 쾅 찍히고 잠시 뒤 닫힙니다. 눌러도 닫힙니다. 여러 개면 차례로 보여줍니다.
const stampQueue = [];
function stampParty(title, then) {
  stampQueue.push([title, then]);
  if (stampQueue.length === 1) showStamp();
}
function showStamp() {
  const [title, then] = stampQueue[0], d = document.createElement('div');
  d.className = 'stamp-pop';
  d.setAttribute('role', 'status');
  d.innerHTML = `<div>${STAMP('big')}<b>${T('참 잘했어요!', 'Well done!')}</b><span>${title ? esc(title) + ' · ' : ''}${T('도장 1개', '1 stamp')}</span></div>`;
  document.body.append(d);
  effect('good');
  if (!calm()) setTimeout(() => confetti(60), 350);
  let shut = false;
  const close = () => {
    if (shut) return;
    shut = true; d.remove(); stampQueue.shift();
    if (then) then();
    if (stampQueue.length) showStamp();
  };
  d.onclick = close;
  setTimeout(close, 2200);
}

function levelParty(lv) {
  const me = current(), theme = THEMES.find(t => t[1] === lv);
  effect('level');
  confetti(140);
  const d = popup(`<div class="burst">${face(me.face, lv)}</div><h1>🎉 ${T(`레벨 ${lv} 달성!`, `Level ${lv}!`)}</h1><p>${T('도장 10개를 모았어요. 선물을 열어 보세요.', 'You collected 10 stamps. Open your gift.')}</p><button type="button" class="gift" aria-label="${T('선물 열기', 'Open gift')}">🎁</button><div class="reward" hidden role="status"></div>`, T('레벨 업', 'Level up'));
  d.querySelector('.gift').onclick = e => {
    e.target.hidden = true;
    confetti(100);
    effect('good');
    const r = d.querySelector('.reward');
    r.hidden = false;
    r.innerHTML = `<div class="sticker">${sticker(lv)}</div><p><b>${T('새 스티커를 받았어요!', 'New sticker!')}</b>${theme ? `<br>${theme[2]} ${T(`'${theme[3]}' 배경도 열렸어요.`, `The '${theme[4]}' background is unlocked.`)}` : ''}</p>
      <div class="row" style="justify-content:center">${theme ? `<button type="button" class="use">${T('배경 바꾸기', 'Use it')}</button>` : ''}<button type="button" class="cert">${ARV.ICON.paper} ${T('상장 받기', 'Certificate')}</button><button type="button" class="on ok">${T('계속하기', 'Continue')}</button></div>`;
    r.querySelector('.ok').onclick = () => d.close();
    r.querySelector('.cert').onclick = () => certificate(lv);
    r.querySelector('.use')?.addEventListener('click', ev => { setTheme(theme[0]); ev.target.textContent = T('바꿨어요 ✓', 'Done ✓'); });
    r.querySelector('.ok').focus();
  };
}

function themeName() {
  const me = current(), name = me ? store.get('theme-' + me.id, 'day') : 'day';
  return THEMES.some(t => t[0] === name && me && level(me.id) >= t[1]) ? name : 'day';
}
function applyTheme() { document.body.dataset.theme = themeName(); }
function setTheme(name) { const me = current(); if (me) store.set('theme-' + me.id, name); applyTheme(); }

// 상장 그림을 만들어 저장하거나 공유합니다. 별명은 그림에만 쓰고 서버로 보내지 않습니다.
async function certificate(lv) {
  const me = current(), c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = 1080; c.height = 1350;
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = '#ffb02e'; x.lineWidth = 24; x.strokeRect(40, 40, 1000, 1270);
  x.strokeStyle = '#42a5f5'; x.lineWidth = 6; x.strokeRect(74, 74, 932, 1202);
  const logo = new Image();
  logo.src = '/logo-arv.png';
  try { await logo.decode(); x.drawImage(logo, 540 - 260, 150, 520, 520 * logo.height / logo.width); } catch {}
  const line = (text, y, size, color = '#1d2150') => { x.fillStyle = color; x.font = `700 ${size}px Jua, "Apple SD Gothic Neo", sans-serif`; x.textAlign = 'center'; x.fillText(text, 540, y, 900); };
  line(T('상 장', 'CERTIFICATE'), 460, 90);
  line(me.nick || T('멋진 친구', 'Super friend'), 620, 72, '#c0392b');
  line(T(`레벨 ${lv}에 올랐어요!`, `reached Level ${lv}!`), 740, 56);
  line(T('꾸준히 읽고 배운 것을 칭찬합니다.', 'For reading and learning every step.'), 840, 40);
  line(sticker(lv), 1070, 180);
  line(today(), 1180, 36, '#5b6180');
  line('arvoel.com · @arvoel.news', 1240, 30, '#5b6180');
  const blob = await new Promise(done => c.toBlob(done, 'image/png'));
  const file = new File([blob], 'arvoel-certificate.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

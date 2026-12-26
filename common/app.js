// 홈 화면에 추가 안내, 기록 옮기기, 오프라인 안내 등록
(() => {
const ua = navigator.userAgent;
const standalone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const android = /android/i.test(ua);
const kakao = /KAKAOTALK/i.test(ua);
const inApp = kakao || /Instagram|FBAN|FBAV|NAVER\(|Line\/|DaumApps/i.test(ua);
const lang = () => document.documentElement.lang === 'en' ? 'en' : 'ko';
const T = (ko, en) => lang() === 'en' ? en : ko;
let prompt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
// 앱으로 열어 둔 화면이 오래되면 새 버전을 다시 불러옵니다.
let hidden = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hidden = Date.now();
  else if (standalone() && hidden && Date.now() - hidden > 1800000 && !document.querySelector('.sheet')) location.reload();
});

// Safari와 홈 화면 앱은 저장 공간이 따로라서, 코드로 옮깁니다.
const WANT = k => /^kids-(profiles|cur|words|stamps|moved|level|sfx|sound|who|voice-(ko|en)|(st|deco|rec|done|code|spent|pass|uid|wear|hmiss)-[a-z0-9]+)$/.test(k) || ['arv-profile', 'scraps', 'saved-en', 'lang'].includes(k);
function exportCode() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (WANT(k)) data[k] = localStorage.getItem(k); }
  return 'ARV1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))));
}
const str = (v, n) => String(v ?? '').replace(/[<>"`]/g, '').slice(0, n);
const web = v => /^https?:\/\//i.test(v);
// 남이 준 코드가 화면을 망가뜨리지 않도록 모양을 확인해서 받습니다.
function clean(key, raw) {
  if (key === 'lang') return raw === 'en' ? 'en' : 'ko';
  const v = JSON.parse(raw);
  if (key === 'kids-profiles') return JSON.stringify(v.filter(p => /^[a-z0-9]{1,20}$/.test(p.id) && Number.isInteger(p.face) && p.face >= 0 && p.face < 32 && p.age >= 1 && p.age <= 13).slice(0, 4).map(p => ({ id: p.id, face: p.face, age: Math.floor(p.age), nick: str(p.nick, 20), country: str(p.country, 2), ok: p.ok ? 1 : undefined, at: Number(p.at) || undefined })));
  if (key === 'arv-profile') return JSON.stringify(Number.isInteger(v.face) && v.face >= 0 && v.face < 16 ? { face: v.face, nick: str(v.nick, 12), over14: v.over14 === true } : null);
  if (key === 'kids-cur') return JSON.stringify(/^[a-z0-9]{1,20}$/.test(v) ? v : '');
  if (key === 'kids-stamps') return JSON.stringify(v.filter(x => typeof x === 'string' && /^[\w-]{1,60}$/.test(x)));
  if (key.startsWith('kids-st-')) return JSON.stringify(v.filter(x => /^[\w-]{1,60}$/.test(x.id)).map(x => ({ id: x.id, type: ['math', 'news', 'mission', 'rest', 'typing', 'music', 'art', 'hangul'].includes(x.type) ? x.type : 'read', title: x.title ? str(x.title, 80) : undefined, date: str(x.date, 10) })));
  if (/^kids-(spent|pass)-/.test(key)) return JSON.stringify(Math.max(0, Math.floor(Number(v)) || 0));
  if (key.startsWith("kids-uid-")) return JSON.stringify(/^[0-9a-f]{16}$/.test(v) ? v : "");
  if (key.startsWith('kids-rec-')) return JSON.stringify(Object.fromEntries(Object.entries(v).filter(([d, r]) => /^\d{4}-\d\d-\d\d$/.test(d) && Array.isArray(r) && r.length === 4 && r.every(n => Number.isFinite(n) && n >= 0)).slice(-30)));
  if (key.startsWith('kids-done-')) return JSON.stringify(v.filter(x => typeof x === 'string' && x.length <= 80 && !/[<>"`]/.test(x)).slice(0, 3000));
  if (key === 'scraps' || key === 'saved-en') return JSON.stringify(v.filter(n => web(n.link)).slice(0, 200));
  if (key === 'kids-words') return JSON.stringify(v.slice(0, 500).map(w => ({ word: str(w.word, 40), meaning: str(w.meaning, 120), meaningEn: str(w.meaningEn, 120), lang: w.lang === 'en' ? 'en' : 'ko' })));
  // 나머지 설정값은 단순한 값만 받습니다.
  const plain = x => typeof x === 'boolean' || typeof x === 'number' || (typeof x === 'string' && x.length <= 100 && !/[<>"`]/.test(x));
  if (plain(v) || (v && typeof v === 'object' && Object.values(v).every(plain))) return JSON.stringify(v);
  throw new Error('bad value');
}
function importCode(code) {
  const bytes = Uint8Array.from(atob(code.trim().replace(/^ARV1\./, '')), c => c.charCodeAt(0));
  const data = JSON.parse(new TextDecoder().decode(bytes));
  const entries = Object.entries(data).filter(([k]) => WANT(k)).map(([k, v]) => [k, clean(k, v)]);
  if (!entries.length) throw new Error('empty');
  entries.forEach(([k, v]) => localStorage.setItem(k, v));
}

const SHARE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#0a7aff" stroke-width="2" aria-label="share"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
function guide() {
  const d = document.createElement('div');
  d.className = 'sheet';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-modal', 'true');
  const steps = list => `<ol class="steps">${list.map(s => `<li>${s}</li>`).join('')}</ol>`;
  let body;
  if (standalone()) body = `<p>${T('지금 앱으로 보고 있어요.', 'You are already using the app.')}</p>`;
  else if (inApp) body = `<p>${T('지금 화면은 앱 안의 브라우저라 추가할 수 없어요.', 'This in-app browser cannot add it.')}</p>${steps(kakao ? [T('아래 버튼으로 Safari(또는 크롬)에서 열기', 'Open in Safari or Chrome with the button below')] : [T('오른쪽 위 ⋯ 메뉴 누르기', 'Tap the ⋯ menu'), T('"외부 브라우저에서 열기" 누르기', 'Choose "Open in browser"')])}<button type="button" class="go" id="out">${kakao ? T('외부 브라우저로 열기', 'Open in browser') : T('주소 복사', 'Copy address')}</button>`;
  else if (ios) body = steps([`${T('아래(또는 위) 공유 버튼 누르기', 'Tap the Share button')} ${SHARE}`, `${T('"홈 화면에 추가" 누르기', 'Tap "Add to Home Screen"')} ${PLUS}`, T('"웹 앱으로 열기"가 보이면 켠 채로 "추가"', 'Keep "Open as Web App" on, then tap "Add"')]);
  else if (prompt) body = `<button type="button" class="go" id="install">${T('설치하기', 'Install')}</button>`;
  else body = steps(android ? [T('오른쪽 위 ⋮ 메뉴 누르기', 'Tap the ⋮ menu'), T('"홈 화면에 추가" 또는 "앱 설치" 누르기', 'Choose "Add to Home screen" or "Install app"')] : [T('주소창의 설치 아이콘이나 브라우저 메뉴에서 "설치" 누르기', 'Use the install icon or browser menu')]);
  d.innerHTML = `<form><h2>${T('홈 화면에 추가', 'Add to Home Screen')}</h2>${body}
    <details><summary>${T('프로필·도장·스크랩 옮기기', 'Move profiles, stamps and saved stories')}</summary>
      <p>${T('홈 화면 앱은 저장 공간이 따로일 수 있어요. 여기서 코드를 복사해 앱에서 붙여 넣으세요. 코드에는 별명이 들어 있으니 다른 사람에게 주지 마세요.', 'The home screen app may keep separate data. Copy the code here and paste it in the app. It contains nicknames, so keep it private.')}</p>
      <button type="button" class="go" id="export">${T('코드 복사', 'Copy code')}</button>
      <textarea id="code" rows="3" aria-label="code" placeholder="ARV1.…"></textarea>
      <button type="button" class="go" id="import">${T('가져오기', 'Import')}</button><p id="moveMsg" role="status"></p></details>
    <div class="links"><button type="button" class="skip">${T('닫기', 'Close')}</button></div></form>`;
  const q = s => d.querySelector(s);
  let shut;
  const close = () => shut();
  q('form').onsubmit = e => e.preventDefault();
  q('.skip').onclick = close;
  q('#install')?.addEventListener('click', async () => { prompt.prompt(); await prompt.userChoice; prompt = null; close(); });
  q('#out')?.addEventListener('click', async e => {
    if (kakao) location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href);
    else try { await navigator.clipboard.writeText(location.href); e.target.textContent = T('복사했어요', 'Copied'); } catch { e.target.textContent = location.href; }
  });
  q('#export').onclick = async () => {
    q('#code').value = exportCode();
    try { await navigator.clipboard.writeText(q('#code').value); q('#moveMsg').textContent = T('복사했어요.', 'Copied.'); } catch { q('#code').select(); q('#moveMsg').textContent = T('길게 눌러 복사해 주세요.', 'Press and hold to copy.'); }
  };
  q('#import').onclick = () => {
    if (!confirm(T('이 기기의 기록을 코드의 내용으로 바꿀까요?', 'Replace the data on this device with the code?'))) return;
    try { importCode(q('#code').value); history.replaceState(null, '', location.pathname); location.reload(); } catch { q('#moveMsg').textContent = T('코드가 올바르지 않아요.', 'That code is not valid.'); }
  };
  shut = ARV.dialog(d, q('form'), () => { document.body.style.overflow = ''; });
  document.body.style.overflow = 'hidden';
}

document.addEventListener('click', e => { if (e.target.closest('[data-install]')) { e.preventDefault(); guide(); } });
// 휴대폰에서 처음 보면 한 번 알려 주고, 닫으면 다시 띄우지 않습니다.
function hint() {
  let closed = true;
  try { closed = !!localStorage.getItem('arv-hint'); } catch {}
  if (closed || standalone() || !(ios || android) || /bot|crawl|spider|yeti|scrap/i.test(ua)) return;
  const bar = document.createElement('div');
  bar.id = 'hint';
  bar.innerHTML = `<button type="button" data-install>📲 ${T('홈 화면에 추가하면 앱처럼 볼 수 있어요', 'Add to Home Screen to use it like an app')}</button><button type="button" aria-label="${T('닫기', 'Close')}">✕</button>`;
  bar.lastChild.onclick = () => { bar.remove(); try { localStorage.setItem('arv-hint', '1'); } catch {} };
  (document.querySelector('main, #feed') || document.body).before(bar);
  // 언어를 바꾸면 이 띠의 글도 함께 바꿉니다.
  new MutationObserver(() => {
    bar.firstChild.textContent = '📲 ' + T('홈 화면에 추가하면 앱처럼 볼 수 있어요', 'Add to Home Screen to use it like an app');
    bar.lastChild.setAttribute('aria-label', T('닫기', 'Close'));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}
// 키즈 화면은 자리를 차지하지 않게 상단 종을 눌렀을 때만 알려 줍니다. 아직 안 본 안내가 있으면 빨간 점이 보입니다.
function bell() {
  const b = document.getElementById('bell'), box = document.getElementById('bellBox');
  const draw = () => {
    let seen = true;
    try { seen = !!localStorage.getItem('arv-hint'); } catch {}
    const note = window.ARVNOTE?.(); // 이어하기 코드를 아직 적어 두지 않았을 때
    b.innerHTML = `<span aria-hidden="true">🔔</span>${(seen || standalone()) && !note ? '' : '<i></i>'}`;
    b.setAttribute('aria-label', T('알림', 'Notices'));
    box.innerHTML = `${note ? `<b>🔑 ${note.text}</b><div class="row"><button type="button" class="on" data-note>${note.button}</button></div>` : ''}<b>📲 ${standalone() ? T('프로필과 도장을 옮길 수 있어요', 'You can move your profiles and stamps') : T('홈 화면에 추가하면 앱처럼 볼 수 있어요', 'Add to Home Screen to use it like an app')}</b><div class="row"><button type="button" class="on" data-install>${T('방법 보기', 'Show me how')}</button><button type="button" class="shut">${T('닫기', 'Close')}</button></div>`;
  };
  const show = on => { if (on) { try { localStorage.setItem('arv-hint', '1'); } catch {} draw(); } box.hidden = !on; b.setAttribute('aria-expanded', on); };
  b.onclick = () => show(box.hidden);
  box.addEventListener('click', e => { if (e.target.closest('[data-note]')) setTimeout(() => window.ARVNOTE?.()?.run()); });
  addEventListener('arv-bell', draw);
  document.addEventListener('click', e => { if (!box.hidden && !e.composedPath().includes(b) && (!box.contains(e.target) || e.target.closest('button'))) show(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !box.hidden) { show(false); b.focus(); } });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  draw();
}
if (document.getElementById('bell')) bell(); else addEventListener('load', () => setTimeout(hint, 800));
window.ARVAPP = { guide, standalone, exportCode, importCode };
})();

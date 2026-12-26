// 이어하기 코드 화면: 코드 안내, 코드로 이어하기, 로그아웃. app.js 의 T, popup, profiles, current, enter, chrome 을 씁니다.
const codeCard = id => { const c = CODE.of(id); return `<div class="cd"><b>${CODE.word(c, who === 'en')}</b><b>${c.n}</b></div>`; };
const codeOff = () => T('지금은 연결할 수 없어요. 인터넷을 확인하고 다시 해 주세요.', "We can't connect right now. Check the internet and try again.");
function codePicture(id) {
  const c = CODE.of(id), p = profiles().find(x => x.id === id), cv = Object.assign(document.createElement('canvas'), { width: 1000, height: 620 }), g = cv.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily, put = (s, y, size, color = '#1d2150') => { g.fillStyle = color; g.font = `${size}px ${font}`; g.fillText(s, 500, y, 920); };
  g.fillStyle = '#fff6d6'; g.fillRect(0, 0, 1000, 620); g.strokeStyle = '#1d2150'; g.lineWidth = 14; g.strokeRect(20, 20, 960, 580); g.textAlign = 'center';
  put(T(`${p.nick || '나'}의 이어하기 코드`, `${p.nick || 'My'} code`), 140, 56); put(CODE.text(id, who === 'en'), 330, 130);
  put('www.arvoel.com', 460, 46); put(T('다른 사람에게는 알려 주지 마세요', "Don't share it with others"), 540, 40);
  cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'arvoel-code.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
}
function showCode(id) {
  const p = profiles().find(x => x.id === id);
  if (!p || !CODE.of(id)) return;
  const d = popup(`<h1>🔑 ${T(`${esc(p.nick || '나')}의 이어하기 코드`, `${esc(p.nick || 'My')} code`)}</h1>${codeCard(id)}<p class="big">✏️ ${T('이 코드를 종이에 꼭 적어 두세요!', 'Write this code down on paper!')}</p>
    <ul class="tips">${p.age < 6 ? `<li>👨‍👩‍👧 ${T('어른에게 보여 주세요.', 'Show this to a grown-up.')}</li>` : ''}<li>📱 ${T('다른 기기에서 도장과 진행도를 불러올 때 필요해요.', 'You need it to load your stamps and progress on another device.')}</li><li>⚠️ ${T('잃어버리면 다시 찾을 수 없어요.', "If you lose it, we can't find it for you.")}</li><li>🤫 ${T('다른 사람에게는 알려 주지 마세요.', "Don't share it with others.")}</li></ul>
    <div class="cbtn"><button type="button" data-c="copy">${T('복사하기', 'Copy')}</button><button type="button" data-c="pic">${T('그림으로 저장', 'Save picture')}</button><button type="button" class="on w" data-c="ok">${T('적어 뒀어요', 'I wrote it down')}</button></div>`, T('이어하기 코드', 'My code'));
  d.classList.add('code');
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-c]');
    if (b?.dataset.c === 'copy') { try { await navigator.clipboard.writeText(CODE.text(id, who === 'en')); b.textContent = T('복사했어요', 'Copied'); } catch { b.textContent = T('종이에 적어 주세요', 'Please write it down'); } }
    if (b?.dataset.c === 'pic') codePicture(id);
    if (b?.dataset.c === 'ok') { CODE.noted(id); d.close(); codeBell(); }
  });
}
async function openCode(id, button) {
  if (!CODE.of(id)) {
    if (button) button.disabled = true;
    const ok = await CODE.make(id);
    if (button) button.disabled = false;
    if (!ok) return alert(codeOff());
    if (onProfile()) profile();
  }
  showCode(id);
}
function askLogout(id) {
  const p = profiles().find(x => x.id === id);
  const d = popup(`<h1>👋 ${T('로그아웃할까요?', 'Log out?')}</h1><p>${T(`이 기기에서 ${esc(p.nick || '내')} 기록을 빼요. 다시 이어서 하려면 이 코드가 필요해요.`, 'This removes your records from this device. You need this code to continue later.')}</p>${codeCard(id)}<p class="big">✏️ ${T('코드를 적어 뒀나요?', 'Did you write it down?')}</p>
    <div class="cbtn"><button type="button" class="on w" data-c="out">${T('적어 뒀어요, 로그아웃', 'Yes, log out')}</button><button type="button" class="w" data-c="no">${T('아직이에요, 돌아가기', 'Not yet, go back')}</button></div><p role="status">${T('도장과 진행도는 먼저 저장한 뒤에 빼요.', 'We save your stamps and progress first.')}</p>`, T('로그아웃', 'Log out'));
  d.classList.add('code');
  d.addEventListener('click', async e => {
    const b = e.target.closest('[data-c]');
    if (b?.dataset.c === 'no') return d.close();
    if (b?.dataset.c !== 'out') return;
    b.disabled = true;
    const s = await CODE.logout(id);
    if (s === 'ok') { d.close(); chrome(); stamps(); profile(); codeBell(); return; }
    b.disabled = false;
    d.querySelector('[role=status]').textContent = s === 'fail' ? codeOff() : T('코드가 바뀌었거나 지워졌어요. 닫고 "코드 만들기"를 눌러 주세요.', 'This code was changed or deleted. Close this and make a new code.');
  });
}
const loginPanel = () => `<form class="card login" id="login"><h2>🔑 ${T('코드로 이어하기', 'Continue with a code')}</h2><p>${T('적어 둔 코드를 넣으면 도장과 진행도를 불러와요.', 'Enter your code to load your stamps and progress.')}</p>
  <div class="cin"><label>${T('낱말', 'Word')}<input id="cw" maxlength="12" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T('고래', 'whale')}"></label><label>${T('숫자 4개', '4 numbers')}<input id="cn" maxlength="4" inputmode="numeric" autocomplete="off" placeholder="0000"></label></div>
  <button class="on">${T('이어하기', 'Continue')}</button><p role="status">${T('이 기기에 있던 기록은 지워지지 않아요.', 'Records on this device are kept.')}</p></form>`;
function bindLogin() {
  const f = document.getElementById('login');
  if (f) f.onsubmit = async e => {
    e.preventDefault();
    const b = f.querySelector('button'), msg = f.querySelector('[role=status]');
    b.disabled = true;
    const r = await CODE.login(f.querySelector('#cw').value, f.querySelector('#cn').value.trim());
    b.disabled = false;
    if (r.id) { enter(profiles().find(p => p.id === r.id)); chrome(); location.hash = '#home'; codeBell(); return; }
    msg.textContent = {
      word: T('낱말이나 숫자를 다시 확인해 주세요. 낱말 1개와 숫자 4개예요.', 'Check the word and the 4 numbers.'), none: T('맞는 코드가 없어요. 적어 둔 코드를 다시 봐 주세요.', 'No match. Look at your code again.'),
      limit: T('여러 번 틀렸어요. 10분 뒤에 다시 해 주세요.', 'Too many tries. Please wait 10 minutes.'), full: T('프로필이 4개예요. 하나를 로그아웃한 뒤 다시 해 주세요.', 'There are 4 profiles. Log one out first.'), fail: codeOff()
    }[r.error];
    msg.classList.add('bad');
  };
}
// 아직 적어 두지 않은 코드가 있으면 종에 빨간 점과 안내를 보여줍니다.
function codeBell() { dispatchEvent(new Event('arv-bell')); }
window.ARVNOTE = () => { const c = current() && CODE.of(current().id); return c && !c.ok ? { text: T('이어하기 코드를 종이에 적어 두세요', 'Write down your code'), button: T('코드 보기', 'Show code'), run: () => showCode(current().id) } : null; };
// 다른 기기에서 모은 것이 있으면 화면을 새로 그립니다.
async function codeStart() {
  const p = current(), n = p && stampsOf(p.id).length;
  if (p && await CODE.start(p.id) === 'ok' && current()?.id === p.id && stampsOf(p.id).length !== n) { chrome(); stamps(); if (document.body.dataset.page === 'home' && !ARV.dialogs()) home(); }
  codeBell();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && current()) CODE.leaveSave(current().id); });

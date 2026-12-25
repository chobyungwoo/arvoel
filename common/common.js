// 뉴스홈과 키즈가 함께 쓰는 국기 버튼, 캐릭터 얼굴, 프로필, 접속 기록
(() => {
const FLAG = {
  ko: `<svg class="flag" viewBox="0 0 36 24" aria-hidden="true"><rect width="36" height="24" fill="#fff"/><g transform="rotate(33.7 18 12)"><path d="M12 12a6 6 0 0 1 12 0z" fill="#cd2e3a"/><path d="M12 12a6 6 0 0 0 12 0z" fill="#0047a0"/><circle cx="15" cy="12" r="3" fill="#cd2e3a"/><circle cx="21" cy="12" r="3" fill="#0047a0"/></g>${[[7,6.5,-56],[29,6.5,56],[7,17.5,56],[29,17.5,-56]].map(([x,y,r], i) => `<g transform="translate(${x} ${y}) rotate(${r})" stroke="#111" stroke-width="1.1">${[-1.8,0,1.8].map((d, j) => ((i === 1 && j !== 1) || (i === 2 && j === 1) || i === 3) ? `<path d="M-3 ${d}h2.6M.4 ${d}h2.6"/>` : `<path d="M-3 ${d}h6"/>`).join('')}</g>`).join('')}</svg>`,
  en: `<svg class="flag" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#012169"/><path d="M0 0L60 40M60 0L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0L60 40M60 0L0 40" stroke="#c8102e" stroke-width="3"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="13"/><path d="M30 0v40M0 20h60" stroke="#c8102e" stroke-width="8"/></svg>`
};

// 얼굴은 모두 직접 그린 도형입니다. [국가, 한글 설명, 영어 설명, 피부, 머리색, 머리모양, 옷, 소품]
const ADULTS = [
  ['ko','대학생 여성','Student','#ffd9b8','#2b2233','long','#ff9f68','phones'],
  ['ko','개발자 남성','Developer','#f4c9a0','#1f1a24','short','#5a6b8c','glasses'],
  ['ko','의사 여성','Doctor','#ffdcc0','#33261f','bob','#ffffff','steth'],
  ['ko','요리사 남성','Chef','#f0c29a','#241c1c','short','#ffffff','chef'],
  ['ko','선생님 여성','Teacher','#ffd5b0','#3a2a24','bun','#7aa874','glasses'],
  ['ko','소방관 남성','Firefighter','#eab98d','#1c1a1a','buzz','#c94b3a','helmet'],
  ['ko','은퇴 후 정원사 여성','Retired gardener','#f3c8a2','#b9b4b0','perm','#8a6bbf','flower'],
  ['ko','은퇴 후 사진가 남성','Retired photographer','#e9bc93','#a9a5a2','side','#6b7f5a','camera'],
  ['en','간호사 여성','Nurse','#8d5a3b','#1d1512','curly','#4fb3bf','steth'],
  ['en','건설 기술자 남성','Builder','#c98d63','#3a261b','short','#f2a33a','hardhat'],
  ['en','과학자 여성','Scientist','#ffe0c7','#b5562b','long','#ffffff','goggles'],
  ['en','화가 남성','Painter','#6e442c','#141010','curly','#d46a9c','beret'],
  ['en','조종사 여성','Pilot','#e8b48a','#4a2f1d','bun','#2f4a7a','cap'],
  ['en','농부 남성','Farmer','#f2c7a5','#b9792f','short','#5f8a4c','straw'],
  ['en','작가 여성','Writer','#f6d0b2','#cfcac6','bob','#8d4f5f','glasses'],
  ['en','음악가 남성','Musician','#b97a52','#8f8a87','side','#394052','phones']
];
const KIDS = [['공룡 모자','Dino hat','#ffd9b8','#4a2f1d','short','#4cd07d','dino'],['우주인','Astronaut','#c98d63','#1d1512','short','#e8eef8','astro'],['왕관','Crown','#ffe0c7','#8a4b2a','long','#ff6fae','crown'],['야구 모자','Ball cap','#f4c9a0','#1f1a24','short','#5aa9ff','cap'],
  ['곰 귀','Bear ears','#ffd9b8','#6b4226','bob','#ff9f68','bear'],['꽃핀','Flower','#8d5a3b','#141010','curly','#ffd23f','flower'],['안경 박사','Glasses','#ffdcc0','#2b2233','bun','#8b7bff','glasses'],['헤드폰','Headphones','#e8b48a','#b5562b','side','#3dbb6b','phones'],
  ['공룡 아르','Ar the dino','ar'],['로봇 보','Vo the robot','bo'],['공주 엘','El the princess','el'],['강아지','Puppy','puppy'],['고양이','Kitten','cat'],['토끼','Bunny','rabbit'],['판다','Panda','panda'],['펭귄','Penguin','penguin']];
// 친구 캐릭터: 머리만 직접 그렸습니다. 번호는 저장된 프로필에 쓰이므로 뒤에만 더합니다.
const eyes2 = (y = 32, l = 24, r = 40) => [l, r].map(x => `<circle cx="${x}" cy="${y}" r="3.4" fill="#1d2150"/><circle cx="${x + 1.2}" cy="${y - 1.3}" r="1.2" fill="#fff"/>`).join('');
const blush = (y = 40) => `<circle cx="17" cy="${y}" r="3.2" fill="#ff8fa9" opacity=".6"/><circle cx="47" cy="${y}" r="3.2" fill="#ff8fa9" opacity=".6"/>`;
const smile = (y = 42) => `<path d="M26 ${y}q6 5 12 0" stroke="#1d2150" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const PALS = {
  ar: `<path d="M16 14l5-10 6 8 5-11 6 11 6-8 4 10z" fill="#ff8a3d"/><ellipse cx="32" cy="36" rx="26" ry="24" fill="#4fca82"/>${eyes2(31)}<circle cx="28" cy="39" r="1.3" fill="#1c6b47"/><circle cx="36" cy="39" r="1.3" fill="#1c6b47"/><path d="M22 45q10 10 20 0z" fill="#7a2f45"/><path d="M25 45l2 4 3-4zM34 45l3 4 2-4z" fill="#fff"/>${blush()}`,
  bo: `<path d="M32 12V6" stroke="#7d8bb8" stroke-width="3"/><circle cx="32" cy="5" r="4" fill="#ff5c7c"/><rect x="3" y="28" width="8" height="16" rx="4" fill="#4f8ff0"/><rect x="53" y="28" width="8" height="16" rx="4" fill="#4f8ff0"/><rect x="8" y="12" width="48" height="46" rx="19" fill="#e3eafb" stroke="#a9b8df" stroke-width="1.5"/><rect x="14" y="20" width="36" height="30" rx="13" fill="#1f2450"/><ellipse cx="25" cy="32" rx="4" ry="5.5" fill="#6ff4ff"/><ellipse cx="39" cy="32" rx="4" ry="5.5" fill="#6ff4ff"/><path d="M27 42q5 4 10 0" stroke="#6ff4ff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  el: `<path d="M9 56Q4 12 32 12t23 44q-10 4-13-4H22q-3 8-13 4z" fill="#7b4029"/><circle cx="32" cy="36" r="19" fill="#ffd9b8"/><path d="M13 34Q14 16 32 17t19 19q-9-5-13-12-8 10-25 10z" fill="#7b4029"/><path d="M20 18L18 5l8 6 6-10 6 10 8-6-2 13q-12-4-24 0z" fill="#ffc400" stroke="#e59a00"/><circle cx="32" cy="11" r="2.3" fill="#ff4d7d"/>${eyes2(37)}${smile(45)}${blush(43)}`,
  puppy: `<ellipse cx="32" cy="34" rx="23" ry="24" fill="#f2c98e"/><ellipse cx="10" cy="30" rx="8" ry="17" fill="#a8704a" transform="rotate(18 10 30)"/><ellipse cx="54" cy="30" rx="8" ry="17" fill="#a8704a" transform="rotate(-18 54 30)"/><ellipse cx="32" cy="45" rx="13" ry="10" fill="#fff3df"/>${eyes2(30)}<ellipse cx="32" cy="40" rx="5" ry="3.6" fill="#1d2150"/><path d="M26 47q6 4 12 0" stroke="#1d2150" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M29 49q3 9 6 0z" fill="#ff7a8a"/>`,
  cat: `<path d="M9 34L12 5l18 14zM55 34L52 5 34 19z" fill="#ffab4a"/><path d="M14 22l1-10 8 7zM50 22l-1-10-8 7z" fill="#ffd0d8"/><ellipse cx="32" cy="37" rx="24" ry="22" fill="#ffab4a"/>${eyes2(34)}<path d="M29 41h6l-3 3z" fill="#c0436a"/>${smile(46)}<path d="M4 38l12 3M4 47l12-2M60 38l-12 3M60 47l-12-2" stroke="#8a5a2a" stroke-width="1.6" stroke-linecap="round"/>${blush(42)}`,
  rabbit: `<ellipse cx="22" cy="16" rx="7" ry="16" fill="#fff" stroke="#d5dae6"/><ellipse cx="42" cy="16" rx="7" ry="16" fill="#fff" stroke="#d5dae6"/><ellipse cx="22" cy="17" rx="3" ry="11" fill="#ffb8c8"/><ellipse cx="42" cy="17" rx="3" ry="11" fill="#ffb8c8"/><ellipse cx="32" cy="42" rx="22" ry="19" fill="#fff" stroke="#d5dae6"/>${eyes2(39)}<path d="M29 46h6l-3 3z" fill="#ff7aa8"/>${smile(50)}${blush(47)}`,
  panda: `<circle cx="13" cy="15" r="9" fill="#2b2f3a"/><circle cx="51" cy="15" r="9" fill="#2b2f3a"/><ellipse cx="32" cy="35" rx="25" ry="23" fill="#fff" stroke="#d5dae6"/><ellipse cx="22" cy="33" rx="7" ry="9" fill="#2b2f3a" transform="rotate(35 22 33)"/><ellipse cx="42" cy="33" rx="7" ry="9" fill="#2b2f3a" transform="rotate(-35 42 33)"/><circle cx="23" cy="33" r="3" fill="#fff"/><circle cx="41" cy="33" r="3" fill="#fff"/><circle cx="23" cy="33" r="1.7" fill="#1d2150"/><circle cx="41" cy="33" r="1.7" fill="#1d2150"/><ellipse cx="32" cy="43" rx="4" ry="3" fill="#1d2150"/>${smile(48)}${blush(45)}`,
  penguin: `<ellipse cx="32" cy="34" rx="25" ry="27" fill="#2f3a6b"/><path d="M32 22q-6-9-13-4t-6 16q2 22 19 22t19-22q1-11-6-16t-13 4z" fill="#fff"/>${eyes2(32)}<path d="M25 40h14l-7 8z" fill="#ffab2e"/>${blush(42)}`
};
const palFace = name => `<svg viewBox="0 0 64 64" aria-hidden="true">${PALS[name]}</svg>`;


function draw(skin, hair, style, cloth, acc) {
  const back = { long: `<path d="M13 34Q10 8 32 8t19 26l2 18H11z"/>`, bob: `<path d="M13 40Q9 8 32 8t19 32z"/>`, curly: [[18,20],[32,13],[46,20],[14,32],[50,32]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join(''), bun: `<circle cx="32" cy="9" r="7"/><circle cx="32" cy="28" r="20"/>`, perm: [[18,18],[28,12],[40,13],[48,22],[15,30],[49,32]].map(([x,y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join(''), short: `<circle cx="32" cy="27" r="20"/>`, side: `<circle cx="32" cy="27" r="19.5"/>`, buzz: `<circle cx="32" cy="28" r="18.5"/>` }[style];
  const fringe = { long: 'M16 28Q22 12 40 15Q48 19 48 28Q38 24 34 20Q27 28 16 28Z', bob: 'M16 27Q20 13 32 13t16 14Q32 20 16 27Z', curly: 'M17 25Q22 14 32 15t15 10Q32 19 17 25Z', bun: 'M16 27Q22 13 32 14t16 13Q36 17 16 27Z', perm: 'M17 24Q24 14 32 16t15 8Q32 18 17 24Z', short: 'M16 27Q18 12 34 13Q47 15 48 27Q42 19 30 22Q22 24 16 27Z', side: 'M16 28Q18 12 36 13L48 27Q32 14 16 28Z', buzz: 'M17 24Q24 14 32 14t15 10Q32 19 17 24Z' }[style];
  const extra = {
    glasses: `<g fill="none" stroke="#1d2150" stroke-width="1.6"><circle cx="25" cy="31" r="5.5"/><circle cx="39" cy="31" r="5.5"/><path d="M30.5 31h3"/></g>`,
    goggles: `<g fill="#bfe8ff99" stroke="#2f6f8f" stroke-width="2"><rect x="18" y="16" width="13" height="8" rx="4"/><rect x="33" y="16" width="13" height="8" rx="4"/></g>`,
    phones: `<path d="M13 32Q13 7 32 7t19 25" fill="none" stroke="#394052" stroke-width="3.5"/><rect x="9" y="28" width="8" height="13" rx="4" fill="#394052"/><rect x="47" y="28" width="8" height="13" rx="4" fill="#394052"/>`,
    steth: `<path d="M24 50q-2 10 8 10t8-10" fill="none" stroke="#33415c" stroke-width="2"/><circle cx="40" cy="50" r="3" fill="#8fa0bf"/>`,
    chef: `<path d="M20 17Q11 14 16 7q4-5 9-1q7-8 14 0q6-4 10 2q4 7-5 9v5H20z" fill="#fff" stroke="#c9cede"/>`,
    helmet: `<path d="M13 23Q15 4 32 4t19 19z" fill="#c92f22"/><rect x="11" y="21" width="42" height="4" rx="2" fill="#a3231a"/><path d="M28 8h8v9l-4 3-4-3z" fill="#ffd23f"/>`,
    hardhat: `<path d="M15 21Q17 5 32 5t17 16z" fill="#ffc400"/><rect x="11" y="20" width="42" height="4" rx="2" fill="#e0a800"/>`,
    cap: `<path d="M16 21Q18 7 32 7t16 14z" fill="#2f4a7a"/><path d="M40 19h16q0 5-8 4z" fill="#1d2150"/><circle cx="32" cy="13" r="3" fill="#ffd23f"/>`,
    straw: `<ellipse cx="32" cy="20" rx="27" ry="5" fill="#e8c268"/><path d="M19 20q1-14 13-14t13 14z" fill="#f2d27e"/><path d="M19 17h26" stroke="#a4542f" stroke-width="3"/>`,
    beret: `<ellipse cx="29" cy="14" rx="20" ry="8" fill="#b8252d"/><circle cx="31" cy="6" r="2.5" fill="#b8252d"/>`,
    flower: `<g transform="translate(46 17)">${[0,72,144,216,288].map(a => `<circle r="4" cx="0" cy="-5" transform="rotate(${a})" fill="#ff7aa8"/>`).join('')}<circle r="3" fill="#ffd23f"/></g>`,
    camera: `<rect x="22" y="52" width="20" height="12" rx="3" fill="#2b2f3a"/><circle cx="32" cy="58" r="4" fill="#9fb2d8"/>`,
    dino: `<path d="M14 24Q14 6 32 6t18 18Q32 12 14 24z" fill="#4cd07d"/><path d="M22 10l4-7 4 6 4-7 4 7 4-5 1 8z" fill="#ff8a3d"/>`,
    astro: `<circle cx="32" cy="30" r="24" fill="#bfe8ff33" stroke="#aab6cc" stroke-width="3"/>`,
    crown: `<path d="M20 17l1-12 6 6 5-9 5 9 6-6 1 12z" fill="#ffc400"/>`,
    bear: `<circle cx="17" cy="13" r="8" fill="#a8704a"/><circle cx="47" cy="13" r="8" fill="#a8704a"/><circle cx="17" cy="13" r="4" fill="#f3c8a2"/><circle cx="47" cy="13" r="4" fill="#f3c8a2"/>`
  }[acc] || '';
  const under = acc === 'bear' ? extra : '';
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${under}<g fill="${hair}">${back}</g><path d="M9 64q3-18 23-18t23 18z" fill="${cloth}" stroke="#d5dae6"/><circle cx="32" cy="30" r="17" fill="${skin}"/><path d="${fringe}" fill="${hair}"/><circle cx="25" cy="31" r="2.3" fill="#1d2150"/><circle cx="39" cy="31" r="2.3" fill="#1d2150"/><path d="M26 38q6 5.5 12 0" stroke="#1d2150" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="20" cy="37" r="2.6" fill="#ff8fa9" opacity=".55"/><circle cx="44" cy="37" r="2.6" fill="#ff8fa9" opacity=".55"/>${under ? '' : extra}</svg>`;
}
const adultFace = i => draw(...ADULTS[i].slice(3));
const kidFace = i => KIDS[i].length === 3 ? palFace(KIDS[i][2]) : draw(...KIDS[i].slice(2));

const read = (k, d = null) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const isBot = () => /bot|crawl|spider|slurp|yeti|facebookexternalhit|kakaotalk-scrap/i.test(navigator.userAgent);
async function country() {
  try { return (await (await fetch('/api/geo', { signal: AbortSignal.timeout(2500) })).json()).country || ''; } catch { return ''; }
}

// 접속 기록: 브라우저를 한 번 열 때 한 번. 아이의 별명은 보내지 않습니다.
function log(data, key) {
  try { if (sessionStorage.getItem('arv-log-' + key)) return; sessionStorage.setItem('arv-log-' + key, '1'); } catch {}
  fetch('/api/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), keepalive: true }).catch(() => {});
}

// 버튼 전체가 하나의 스위치입니다. 어디를 눌러도 다른 언어로 바뀝니다.
const toggle = lang => `<button type="button" class="langs" data-lang="${lang === 'en' ? 'ko' : 'en'}" aria-label="${lang === 'en' ? '한국어로 바꾸기' : 'Switch to English'}">${[['ko', '한글'], ['en', 'Eng.']].map(([v, t]) => `<span class="${v === lang ? 'on' : ''}" lang="${v}">${FLAG[v]}<span>${t}</span></span>`).join('')}</button>`;

// 뉴스홈 상단 줄(프로필 + 언어)과 첫 접속 프로필 선택 창
function news(lang, { ask = true } = {}) {
  const T = (ko, en) => lang === 'en' ? en : ko;
  const bar = document.getElementById('util');
  bar.innerHTML = `<button type="button" class="me"></button>${toggle(lang)}`;
  bar.querySelector('.langs').onclick = e => {
    const b = e.target.closest('button');
    if (!b || b.dataset.lang === lang) return;
    try { localStorage.setItem('lang', b.dataset.lang); } catch {}
    location.href = b.dataset.lang === 'en' ? '/parents/en/' : '/parents/?lang=ko';
  };
  const me = bar.querySelector('.me');
  const chip = () => {
    const p = read('arv-profile');
    me.innerHTML = p ? `${adultFace(p.face)}<span></span>` : `<span>${T('프로필 선택', 'Choose profile')}</span>`;
    if (p) me.querySelector('span').textContent = p.nick ? T(`${p.nick}님, 반가워요`, `Hi, ${p.nick}`) : T('반가워요', 'Welcome back');
  };
  const record = () => {
    const p = read('arv-profile');
    if (p) log({ kind: 'adult', face: p.face, nick: p.over14 ? p.nick : '' }, 'adult');
  };
  const open = () => {
    const current = read('arv-profile');
    let pick = current?.face ?? null;
    const d = document.createElement('div');
    d.className = 'sheet';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-modal', 'true');
    d.setAttribute('aria-labelledby', 'sheetTitle');
    d.innerHTML = `<form><h2 id="sheetTitle">${T('안녕하세요, 프로필을 선택해 주세요', 'Hello! Choose your profile')}</h2>
      <div class="faces">${ADULTS.map((a, i) => `<button type="button" data-i="${i}" aria-pressed="${i === pick}" aria-label="${T('캐릭터', 'Character')} ${i + 1}">${adultFace(i)}</button>`).join('')}</div>
      <label>${T('별명 (실명은 쓰지 마세요)', 'Nickname (not your real name)')}<input maxlength="12" autocomplete="off"></label>
      <label class="check"><input type="checkbox">${T('만 14세 이상이에요. 별명을 접속 기록에 남겨도 좋아요.', "I'm 14 or older. My nickname may be saved in the visit log.")}</label>
      <p>${T('접속 시각·국가·캐릭터를 30일 동안 기록해요.', 'We log visit time, country and character for 30 days.')} <a href="/privacy.html">${T('개인정보 안내', 'Privacy')}</a></p>
      <button class="go" disabled>${T('시작하기', 'Start')}</button>
      <div class="links"><button type="button" class="skip">${current ? T('닫기', 'Close') : T('둘러보기(건너뛰기)', 'Just browse (skip)')}</button>${current ? `<button type="button" class="del">${T('프로필 삭제', 'Delete profile')}</button>` : ''}</div></form>`;
    const form = d.querySelector('form'), nick = form.querySelector('input'), over = form.querySelector('[type=checkbox]'), go = form.querySelector('.go');
    nick.value = current?.nick || '';
    over.checked = !!current?.over14;
    go.disabled = pick === null;
    let shut;
    const close = () => shut();
    d.querySelector('.faces').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      pick = Number(b.dataset.i);
      d.querySelectorAll('.faces button').forEach(x => x.setAttribute('aria-pressed', x === b));
      go.disabled = false;
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (pick === null) return;
      write('arv-profile', { face: pick, nick: nick.value.trim(), over14: over.checked });
      close();
      record();
    };
    form.querySelector('.skip').onclick = () => { try { sessionStorage.setItem('arv-skip', '1'); } catch {} close(); };
    form.querySelector('.del')?.addEventListener('click', () => { write('arv-profile', null); close(); });
    shut = dialog(d, form, () => {
      document.body.style.overflow = '';
      if (!read('arv-profile')) try { sessionStorage.setItem('arv-skip', '1'); } catch {}
      chip();
    });
    document.body.style.overflow = 'hidden';
    d.querySelector('.faces button').focus({ preventScroll: true });
  };
  me.onclick = open;
  chip();
  let skipped = false;
  try { skipped = !!sessionStorage.getItem('arv-skip'); } catch {}
  if (read('arv-profile')) record();
  else if (ask && !skipped && !isBot()) {
    if (document.documentElement.classList.contains('gated')) addEventListener('arv-parent', open, { once: true });
    else open();
  }
}

// 모든 팝업의 닫기 동작: ESC, X 버튼, 바깥 누르기, 휴대폰 뒤로가기. 닫으면 열기 전 버튼으로 돌아갑니다.
const stack = [];
let skipPop = 0;
function dialog(root, panel, onClose) {
  const opener = document.activeElement;
  const others = [...document.body.children].filter(n => !n.inert && n.tagName !== 'SCRIPT');
  const x = Object.assign(document.createElement('button'), { type: 'button', className: 'x' });
  x.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Close' : '닫기');
  x.innerHTML = ICON.close;
  panel.prepend(x);
  others.forEach(n => n.inert = true);
  document.body.append(root);
  history.pushState({ arv: 'dialog' }, '');
  let open = true, down = false;
  // keepHistory: 뒤로가기나 화면 이동으로 닫을 때는 기록을 더 건드리지 않습니다.
  const close = keepHistory => {
    if (!open) return;
    open = false;
    stack.splice(stack.indexOf(close), 1);
    others.forEach(n => n.inert = false);
    root.remove();
    if (keepHistory !== true) { skipPop++; history.back(); }
    if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    onClose?.();
  };
  x.onclick = () => close();
  root.addEventListener('pointerdown', e => { down = e.target === root; });
  root.addEventListener('click', e => { if (down && e.target === root) close(); });
  stack.push(close);
  return close;
}
const dialogs = () => stack.length;
const closeDialogs = () => [...stack].reverse().forEach(c => c(true));
addEventListener('popstate', () => { if (skipPop) skipPop--; else stack.at(-1)?.(true); });
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !stack.length) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  stack.at(-1)();
});

// 버튼 그림은 직접 그린 것입니다.
const icon = (body, fill) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const ICON = {
  close: icon('<path d="M6 6l12 12M18 6 6 18"/>'),
  speaker: icon('<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'),
  mute: icon('<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="m17 9 5 6M22 9l-5 6"/>'),
  play: icon('<path d="M7 5l12 7-12 7z"/>', true),
  stop: icon('<rect x="6" y="6" width="12" height="12" rx="3"/>', true),
  turtle: icon('<path d="M4 15a7 7 0 0 1 13 0z" fill="currentColor"/><circle cx="20" cy="12" r="2.2"/><path d="M6 18v1M14 18v1M3 15h15"/>'),
  left: icon('<path d="M19 12H6M11 6l-6 6 6 6"/>'),
  right: icon('<path d="M5 12h13M13 6l6 6-6 6"/>'),
  home: icon('<path d="M3 11 12 4l9 7M6 10v10h12V10M10 20v-5h4v5"/>'),
  star: icon('<path d="m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.4l-5.6 2.9 1.1-6.2L3 9.7l6.2-.9z"/>', true),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  note: icon('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.6" fill="currentColor"/><circle cx="17.5" cy="16" r="2.6" fill="currentColor"/>'),
  noteOff: icon('<path d="M9 18V6l11-2v12M4 3l17 18"/><circle cx="6.5" cy="18" r="2.6"/>'),
  lock: icon('<rect x="5" y="11" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  paper: icon('<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h6"/>')
};

window.ARV = { dialog, dialogs, closeDialogs, ICON, FLAG, ADULTS, KIDS, adultFace, kidFace, toggle, log, news, country, isBot, read, write };
})();
// 기사 그림과 공지 설문
(() => {
// 분야별 그림은 직접 만든 것입니다. 언론사 사진은 이용 허락이 있는 출처만 표시합니다.
const ART = {
  경제: ['#e3f4ea', '<path d="M14 58V42h10v16zM33 58V32h10v26zM52 58V22h10v36z" fill="#2f9e66"/><path d="M14 30 30 20l14 4 18-14" fill="none" stroke="#1b2a55" stroke-width="4" stroke-linecap="round"/>'],
  정치: ['#e9e6fb', '<path d="M38 12 12 28h52z" fill="#5b4bb7"/><path d="M18 32h8v22h-8zM34 32h8v22h-8zM50 32h8v22h-8zM12 58h52v7H12z" fill="#5b4bb7"/>'],
  IT: ['#e2f0fd', '<rect x="14" y="18" width="48" height="32" rx="5" fill="#2274c9"/><rect x="20" y="24" width="36" height="20" rx="2" fill="#fff"/><path d="M8 54h60l-4 7H12z" fill="#1b2a55"/>'],
  사회: ['#fdeee0', '<circle cx="26" cy="28" r="9" fill="#e0792f"/><circle cx="51" cy="28" r="9" fill="#1b2a55"/><path d="M10 60q2-20 16-20t16 20zM36 60q2-20 15-20t16 20z" fill="#f2a65a"/>'],
  국제: ['#e1f5f6', '<circle cx="38" cy="38" r="26" fill="#2aa5ae"/><path d="M12 38h52M38 12q-26 26 0 52M38 12q26 26 0 52" fill="none" stroke="#fff" stroke-width="3"/>'],
  연예: ['#fde6f0', '<path d="M38 10l8 18 20 2-15 14 5 20-18-10-18 10 5-20L10 30l20-2z" fill="#e05590"/>'],
  스포츠: ['#eef6da', '<circle cx="38" cy="38" r="26" fill="#fff" stroke="#1b2a55" stroke-width="4"/><path d="m38 27 11 8-4 13H31l-4-13z" fill="#1b2a55"/><path d="M38 27V13M49 35l13-5M45 48l8 11M31 48l-8 11M27 35l-13-5" stroke="#1b2a55" stroke-width="3"/>'],
  기타: ['#eceef4', '<rect x="14" y="16" width="48" height="44" rx="5" fill="#fff" stroke="#1b2a55" stroke-width="4"/><path d="M23 28h30M23 38h30M23 48h18" stroke="#1b2a55" stroke-width="4" stroke-linecap="round"/>']
};
const SAME = { Markets: '경제', Tech: 'IT', 'K-Culture': '연예', Politics: '정치', 'Living in Korea': '사회' };
const art = category => {
  const [bg, body] = ART[SAME[category] || category] || ART.기타;
  return `<svg viewBox="0 0 76 76" aria-hidden="true"><rect width="76" height="76" fill="${bg}"/>${body}</svg>`;
};
const thumb = category => Object.assign(document.createElement('div'), { className: 'art', innerHTML: art(category) });
// 허락된 사진(주소와 출처가 함께 온 것)만 크게 보여주고, 실패하면 그림으로 바꿉니다.
function media(article, heading, n) {
  const row = document.createElement('div');
  row.className = 'headline';
  heading.replaceWith(row);
  row.append(heading);
  if (n.image && n.credit && /^https:\/\//.test(n.image)) {
    const figure = document.createElement('figure');
    figure.className = 'photo';
    const img = Object.assign(new Image(), { loading: 'lazy', alt: '', referrerPolicy: 'no-referrer', width: 640, height: 360 });
    img.onerror = () => { figure.remove(); row.append(thumb(n.category)); };
    img.src = n.image;
    const cap = document.createElement('figcaption');
    cap.textContent = n.credit;
    figure.append(img, cap);
    row.before(figure);
  } else row.append(thumb(n.category));
}

const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const drafts = {};
function survey(post, lang) {
  const s = post.survey, day = today();
  if (!s || s.closed || (s.start && day < s.start) || (s.end && day > s.end)) return null;
  const T = (ko, en) => lang === 'en' ? en : ko;
  const box = document.createElement('div');
  box.className = 'survey';
  const title = Object.assign(document.createElement('b'), { textContent: (lang === 'en' && s.qEn) || s.q });
  box.append(title);
  let done = false;
  try { done = !!localStorage.getItem('sv-' + post.id); } catch {}
  const note = text => box.append(Object.assign(document.createElement('small'), { textContent: text }));
  if (done) { note(T('✓ 참여했어요. 고맙습니다!', '✓ Thanks for your answer!')); return box; }
  const draft = drafts[post.id] ||= { rating: 0, comment: '' };
  const stars = document.createElement('div');
  stars.className = 'stars5';
  stars.setAttribute('role', 'group');
  stars.setAttribute('aria-label', T('별점', 'Rating'));
  const send = Object.assign(document.createElement('button'), { type: 'button', className: 'send', textContent: T('보내기', 'Send') });
  const paint = () => { [...stars.children].forEach((b, i) => { b.classList.toggle('on', i < draft.rating); b.setAttribute('aria-pressed', i + 1 === draft.rating); }); send.disabled = !draft.rating; };
  for (let i = 1; i <= 5; i++) stars.append(Object.assign(document.createElement('button'), { type: 'button', textContent: '★', ariaLabel: T(`별 ${i}개`, `${i} stars`), onclick() { draft.rating = i; paint(); } }));
  const text = Object.assign(document.createElement('textarea'), { rows: 2, maxLength: 500, value: draft.comment, placeholder: T('의견 (선택)', 'Comment (optional)'), ariaLabel: T('의견', 'Comment'), oninput() { draft.comment = this.value; } });
  box.append(stars, text);
  note(T('이름·연락처는 적지 마세요.', 'Do not include names or contact details.'));
  const msg = Object.assign(document.createElement('small'), { role: 'status' });
  send.onclick = async () => {
    send.disabled = true;
    try {
      const r = await fetch('/api/notice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: post.id, rating: draft.rating, comment: draft.comment }) });
      if (r.status === 429) { msg.textContent = T('오늘은 더 보낼 수 없어요.', 'No more answers today.'); return; }
      if (!r.ok) throw new Error();
      try { localStorage.setItem('sv-' + post.id, '1'); } catch {}
      box.replaceChildren(title, Object.assign(document.createElement('small'), { textContent: T('✓ 보냈어요. 고맙습니다!', '✓ Sent. Thank you!') }));
    } catch { msg.textContent = T('보내지 못했어요. 다시 눌러 주세요.', 'Could not send. Please try again.'); send.disabled = false; }
  };
  box.append(send, msg);
  paint();
  return box;
}
Object.assign(window.ARV, { art, media, survey });
})();

const C = window.CONTENT;
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('kids-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kids-' + k, JSON.stringify(v)); } catch {} }
};
let timer;

const lessons = () => [...window.STORIES, ...C.lessons];
// 효과음은 한 곳에서 켜고 끕니다.
const effect = name => store.get('sfx', true) && SFX(name);
const bandOf = age => age <= 4 ? 'A' : age <= 7 ? 'B' : age <= 10 ? 'C' : 'D';
const myBand = () => bandOf(current()?.age ?? 6);
const BANDS = { A: ['아기', 'Baby'], B: ['어린이', 'Child'], C: ['초등 저학년', 'Junior'], D: ['초등 고학년', 'Senior'] };
const AGES = { A: ['1~4살', '1–4'], B: ['5~7살', '5–7'], C: ['8~10살', '8–10'], D: ['11~13살', '11–13'] };
// 다른 단계를 골라 볼 때 문제를 내는 대표 나이
const BAND_AGE = { A: 3, B: 6, C: 9, D: 12 };
// 단계 그림: 아기(쪽쪽이), 어린이(풍선), 저학년(책가방), 고학년(안경과 책). 모두 직접 그렸습니다.
const bandArt = k => {
  const head = (skin, hair) => `<circle cx="32" cy="27" r="17" fill="${skin}" stroke="#1d2150" stroke-width="2.5"/>${hair}<circle cx="26" cy="27" r="2.4" fill="#1d2150"/><circle cx="38" cy="27" r="2.4" fill="#1d2150"/><circle cx="21" cy="33" r="3" fill="#ff9db0" opacity=".7"/><circle cx="43" cy="33" r="3" fill="#ff9db0" opacity=".7"/>`;
  const body = c => `<path d="M14 62q2-20 18-20t18 20z" fill="${c}" stroke="#1d2150" stroke-width="2.5"/>`;
  const art = {
    A: body('#ffd23f') + head('#ffe3cb', '<path d="M30 11q8-8 6 2q-2 4-6 1" fill="none" stroke="#8a5a3b" stroke-width="3" stroke-linecap="round"/>') + '<circle cx="32" cy="36" r="6" fill="#63b9f0" stroke="#1d2150" stroke-width="2"/><circle cx="32" cy="36" r="2" fill="#fff"/>',
    B: body('#ff7aa8') + head('#ffe3cb', '<path d="M15 26q0-18 17-18t17 18q-10 0-17-9q-6 9-17 9z" fill="#5a3b2c"/>') + '<path d="M28 36q4 4 8 0" fill="none" stroke="#1d2150" stroke-width="2.2" stroke-linecap="round"/><path d="M51 44l4-24" stroke="#1d2150" stroke-width="1.5"/><ellipse cx="56" cy="13" rx="7" ry="9" fill="#ff6b6b" stroke="#1d2150" stroke-width="2"/>',
    C: body('#4fbf86') + '<path d="M20 46l3 16M44 46l-3 16" stroke="#e5484d" stroke-width="5"/>' + head('#ffe3cb', '<path d="M15 24q2-17 17-16q16 0 17 16z" fill="#2f9be0" stroke="#1d2150" stroke-width="2.5"/><path d="M45 23h13" stroke="#2f9be0" stroke-width="5" stroke-linecap="round"/>') + '<path d="M27 35q5 5 10 0" fill="none" stroke="#1d2150" stroke-width="2.2" stroke-linecap="round"/>',
    D: body('#9a7cf0') + head('#ffe3cb', '<path d="M14 28q-2-21 18-21t18 21q-6-2-10-12q-10 10-26 12z" fill="#3b2c35"/>') + '<g fill="none" stroke="#1d2150" stroke-width="2"><circle cx="26" cy="27" r="6"/><circle cx="38" cy="27" r="6"/></g><path d="M28 37h8" stroke="#1d2150" stroke-width="2.2" stroke-linecap="round"/><path d="M19 50l13 4l13-4v11l-13 4l-13-4z" fill="#fff" stroke="#1d2150" stroke-width="2"/><path d="M32 54v11" stroke="#1d2150" stroke-width="2"/>'
  }[k];
  return `<svg class="band-art" viewBox="0 0 66 66" aria-hidden="true">${art}</svg>`;
};
// 단계 고르기. href 를 주면 링크, 아니면 data-band 단추입니다. 내 단계에는 ★를 붙입니다.
const bandTabs = (now, href) => `<div class="bands" role="group" aria-label="${T('나이 단계', 'Level')}">${Object.keys(BANDS).map(k => {
  const inner = `${bandArt(k)}<b>${T(...BANDS[k])}</b><small>${T(...AGES[k])}</small>`;
  return href ? `<a href="${href(k)}" class="${k === now ? 'on' : ''}" ${k === now ? 'aria-current="true"' : ''}>${inner}</a>` : `<button type="button" data-band="${k}" class="${k === now ? 'on' : ''}" aria-pressed="${k === now}">${inner}</button>`;
}).join('')}</div>`;
// 컨텐츠에 붙이는 단계 표시
const lvTag = k => `<em class="lv lv-${k}">${T(...[['아기', 'Baby'], ['어린이', 'Child'], ['저학년', 'Junior'], ['고학년', 'Senior']]['ABCD'.indexOf(k)])}</em>`;
const shelf = (lang, band) => lessons().filter(l => l.lang === lang && (l.band || 'B') === band);

// 첫 화면에서 고르는 아이: 'ko' 한국 아이(기본), 'en' 영어권 아이
const child = (hair, shirt, style) => `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 64Q12 46 32 46T54 64Z" fill="${shirt}"/>${style === 'b' ? `<circle cx="17" cy="24" r="10" fill="${hair}"/><circle cx="47" cy="24" r="10" fill="${hair}"/><circle cx="32" cy="14" r="12" fill="${hair}"/>` : `<circle cx="32" cy="26" r="22" fill="${hair}"/>`}<circle cx="32" cy="30" r="17" fill="#ffd9b8"/><path d="M15 26Q22 10 36 14Q46 18 49 26Q40 24 34 19Q27 26 15 26Z" fill="${hair}"/><circle cx="26" cy="31" r="2.6" fill="#1d2150"/><circle cx="39" cy="31" r="2.6" fill="#1d2150"/><path d="M26 38Q32 44 39 38" stroke="#1d2150" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
// 화면 언어: 직접 고른 값이 먼저, 없으면 접속 국가를 따릅니다.
const asked = new URLSearchParams(location.search).get('who');
if (asked === 'en' || asked === 'ko') store.set('who', asked);
const chosenLang = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
let who = asked || store.get('who', null) || chosenLang() || (navigator.language.startsWith('ko') ? 'ko' : 'en');
const undecided = !asked && !store.get('who', null) && !chosenLang();
// 주소의 표시는 한 번만 쓰고 지웁니다.
if (location.search) history.replaceState(null, '', location.pathname + location.hash);
const T = (ko, en) => who === 'en' ? en : ko;

function chrome() {
  const logo = document.getElementById('logo');
  logo.firstChild.alt = T('아르볼 키즈홈', 'Arvoel Kids home');
  applyTheme();
  applyMusic();
  document.getElementById('privacy').textContent = T('개인정보 안내', 'Privacy');
  document.title = T('아르볼 어린이 | 읽고, 듣고, 쓰는 놀이터', 'Arvoel Kids | Read, listen and type');
  document.documentElement.lang = who;
  document.getElementById('langs').innerHTML = ARV.toggle(who);
  document.getElementById('kidsHome').innerHTML = `${ARV.ICON.home} ${T('홈', 'Home')}`;
  document.getElementById('about').textContent = T('소개', 'About');
  document.querySelector('#parents span').textContent = T('부모님용', 'For parents');
  document.querySelector('#adminLink span').textContent = T('관리자', 'Admin');
  // 소개 글은 검색용으로 한글이 HTML에 있고, 영어로 볼 때만 바꿔 보여 줍니다.
  const seo = document.querySelector('.seo');
  seo.setAttribute('aria-label', T('읽을거리', 'More to read'));
  document.querySelector('.moves').setAttribute('aria-label', T('이동', 'Navigation'));
  document.getElementById('mini').setAttribute('aria-label', T('아르 · 보 · 엘', 'Ar · Vo · El'));
  seo.querySelectorAll('[data-en]').forEach(x => { x.dataset.ko ??= x.textContent; x.textContent = T(x.dataset.ko, x.dataset.en); });
  document.getElementById('back').innerHTML = `${ARV.ICON.left} ${T('뒤로', 'Back')}`;
  const me = current(), chip = document.getElementById('me');
  chip.href = me ? '#profile/edit' : '#profile';
  chip.innerHTML = me ? `${face(me.face, level(me.id))}<span>${nation(me)}${esc(me.nick || T('나', 'Me'))} · ${T(me.age + '살', 'age ' + me.age)}<small>Lv.${level(me.id)}</small></span>` : `<span>${T('프로필 만들기', 'Make profile')}</span>`;
}

// 도장: 아이마다 따로 모읍니다. 같은 것은 한 번만 받습니다.
const stampsOf = id => store.get('st-' + id, []);
const myStamps = () => current() ? stampsOf(current().id) : [...store.get('stamps', []).map(id => ({ id })), ...stampsOf('guest')];
const level = id => Math.floor(stampsOf(id).length / 10) + 1;
const RANK = ['', '', '👍', '🎀', '🚀', '👑'];
const face = (n, lv) => `<span class="face lv${Math.min(lv, 5)}">${ARV.kidFace(n)}<i>${RANK[Math.min(lv, 5)]}</i></span>`;
const today = () => new Date().toLocaleDateString('sv-SE');
// 예전 도장(기기 전체에 하나)은 지우지 않고, 처음 고른 아이에게 옮겨 줍니다.
function migrate() {
  const me = current();
  if (!me || store.get('moved', false)) return;
  const give = (id, stamp) => { const list = stampsOf(id); if (!list.some(x => x.id === stamp.id)) store.set('st-' + id, [...list, stamp]); };
  for (const id of store.get('stamps', [])) {
    const math = String(id).match(/^math-(.+)-(\d{4}-\d\d-\d\d)$/);
    if (math && profiles().some(p => p.id === math[1])) give(math[1], { id, type: 'math', date: math[2] });
    else give(me.id, { id, type: 'read', date: '' });
  }
  for (const x of stampsOf('guest')) give(me.id, x);
  store.set('done-' + me.id, [...new Set([...store.get('done-' + me.id, []), ...store.get('done-guest', [])])]);
  store.set('done-guest', []);
  store.set('st-guest', []);
  store.set('moved', true);
}
function addStamp(id, type, title) {
  const who_ = current()?.id || 'guest';
  if (myStamps().some(x => x.id === id)) return false;
  store.set('st-' + who_, [...stampsOf(who_), { id, type, title, date: today() }]);
  stamps();
  const count = stampsOf(who_).length, up = current() && count % 10 === 0 ? level(who_) : 0;
  if (up) chrome();
  // 도장이 찍히는 팝업을 먼저 보여주고, 레벨이 올랐으면 이어서 축하합니다.
  stampParty(title, up ? () => levelParty(up) : null);
  if (type !== 'mission') setTimeout(checkMission, 0);
  return true;
}
const isMath = x => x.type === 'math' || String(x.id).startsWith('math-');
const isRead = x => !isMath(x) && !['mission', 'rest', 'typing', 'music', 'art', 'hangul'].includes(x.type);
function album() {
  const list = [...myStamps()].reverse(), me = current(), left = 10 - list.length % 10, lv = me ? level(me.id) : 1;
  const title = x => x.title || (isMath(x) ? T('수학 5문제', '5 math questions') : x.type === 'mission' ? T('오늘의 미션 완료', 'Daily mission') : lessons().find(l => l.id === x.id)?.title || T('예전에 읽은 글', 'Something you read'));
  const kind = x => isMath(x) ? T('🔢 수학', '🔢 Math') : x.type === 'mission' ? T('🎯 미션', '🎯 Mission') : x.type === 'rest' ? T('🌙 휴식시간', '🌙 Break Time') : x.type === 'typing' ? T('⌨️ 타자', '⌨️ Typing') : x.type === 'music' ? T('🎵 음악', '🎵 Music') : x.type === 'art' ? T('🎨 미술', '🎨 Art') : x.type === 'hangul' ? T('가 한글', '가 Hangul') : x.type === 'news' ? T('📰 뉴스', '📰 News') : T('📖 읽기', '📖 Reading');
  app.innerHTML = `<h1>${T('내 도장', 'My stamps')} <span class="badge">${T(list.length + '개', String(list.length))}</span></h1>
    <div class="card" style="text-align:center">${me ? `${face(me.face, lv)}<br><b class="big">Lv.${lv}</b><br>` : ''}<p><b class="big">${STAMP('mini')} ${T(`모은 도장 ${list.length}개`, `${list.length} stamps`)}</b></p>${T(`다음 레벨까지 도장 ${left}개`, `${left} more stamps to level up`)}<div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${10 - left}"><span style="width:${(10 - left) * 10}%"></span></div></div>
    ${me ? `<h2>${T('내 스티커', 'My stickers')}</h2><div class="stickers">${Array.from({ length: Math.max(8, lv + 2) }, (_, i) => i + 2).map(n => n <= lv ? `<span>${sticker(n)}</span>` : `<span class="locked" aria-label="${T(`레벨 ${n}에 열려요`, `Unlocks at level ${n}`)}">🔒<small>Lv.${n}</small></span>`).join('')}</div>
    <h2>${T('배경 고르기', 'Backgrounds')}</h2><div class="themes">${themeButtons(lv, document.body.dataset.theme)}</div>
    ${lv > 1 ? `<div class="row" style="justify-content:center"><button type="button" id="cert">📜 ${T('상장 받기', 'Certificate')}</button></div>` : ''}` : ''}
    <h2>${T('모은 도장', 'Stamp book')}</h2>
    ${list.length ? `<div class="album">${list.map(x => `<div><span class="seal">${STAMP()}</span><small>${kind(x)}</small><b>${esc(title(x))}</b><small>${esc(x.date || T('예전', 'earlier'))}</small></div>`).join('')}</div>` : `<div class="state">${T('아직 도장이 없어요. 읽으러 가 볼까요?', 'No stamps yet. Go and read!')}<a class="btn on" href="#news">${T('뉴스 보기', 'Read news')}</a></div>`}`;
  app.querySelectorAll('[data-theme-pick]').forEach(b => b.onclick = () => { setTheme(b.dataset.themePick); app.querySelectorAll('[data-theme-pick]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  document.getElementById('cert')?.addEventListener('click', () => certificate(lv));
}

// 오늘의 미션: 뉴스(또는 이야기) 1개, 수학 1번, 타자 5개. 하루를 빠져도 잃는 것은 없습니다.
const typedKey = () => `type-${current()?.id || 'guest'}-${today()}`;
function mission() {
  const mine = myStamps().filter(x => x.date === today());
  return [['#news', KIC.read, T('읽기', 'Read'), mine.some(isRead) ? 1 : 0, 1], ['#math', KIC.math, T('수학', 'Math'), mine.some(isMath) ? 1 : 0, 1], ['#typing', KIC.typing, T('타자', 'Typing'), Math.min(5, store.get(typedKey(), 0)), 5]];
}
function checkMission() {
  if (!current() || !mission().every(m => m[3] >= m[4])) return;
  addStamp(`mission-${current().id}-${today()}`, 'mission');
}
function missionBox() {
  const list = mission(), done = list.every(m => m[3] >= m[4]);
  const week = new Set(myStamps().filter(x => x.date && x.type !== 'rest' && Date.now() - Date.parse(x.date) < 7 * 86400e3).map(x => x.date)).size;
  return `<section class="mission"><h2>🎯 ${T('오늘의 미션', "Today's mission")}${done ? ' ✓' : ''}</h2><div class="goals">${list.map(([href, icon, name, n, max]) => `<a href="${href}" class="${n >= max ? 'done' : ''}">${n >= max ? '✅' : icon}<b>${name}</b><small>${n}/${max}</small></a>`).join('')}</div>${week ? `<p class="fine">${T(`최근 7일 중 ${week}일 배웠어요`, `${week} learning days in the last 7`)}</p>` : ''}</section>`;
}

// 오늘의 도장 순위(10위까지). 서버 목록은 10분마다 바뀌고, 내 개수는 이 기기에서 바로 더해 보여줍니다. 못 불러오면 숨깁니다.
let ranks = null, ranksAt = 0, rankOpen = false;
async function rankBox(box) {
  const title = `🏆 ${T('오늘의 도장 순위', "Today's stamp ranking")}`;
  box.innerHTML = `<h2>${title}</h2>`;
  const day = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  if (!ranks || ranks.day !== day || Date.now() - ranksAt > 600000) {
    try {
      const r = await fetch('/api/log?rank=kids');
      if (!r.ok) throw 0;
      ranks = await r.json(); ranksAt = Date.now();
    } catch { box.hidden = true; return; }
  }
  const fresh = ranks.day === day, me = current(), k = me && store.get('uid-' + me.id, '').slice(0, 6), mine = me && !store.get('nolog', false) ? myStamps().filter(x => x.date === today()).length : 0;
  let list = fresh ? ranks.list.map(x => ({ ...x, me: !!k && x.k === k })) : [];
  const old = list.find(x => x.me);
  if (mine && old?.s !== mine) {
    list = list.filter(x => !x.me);
    const at = list.findIndex(x => x.s < mine);
    list.splice(at < 0 ? list.length : at, 0, { n: me.ok ? me.nick : '', f: me.face, s: mine, c: me.country || old?.c || '', me: true });
  }
  const above = fresh ? Object.entries(ranks.count).reduce((n, [s, c]) => n + (Number(s) > mine ? c : 0), 0) : 0;
  const at = list.findIndex(x => x.me), out = mine && (at > 9 || above >= 10), place = out ? above + 1 : at + 1;
  const name = x => esc(x.n || T(...ARV.KIDS[x.f] ?? ['친구', 'Friend']));
  if (out) list = list.filter(x => !x.me);
  box.classList.toggle('open', rankOpen);
  box.innerHTML = `<h2>${title}${list.length > 3 ? `<button type="button" class="more" aria-expanded="${rankOpen}">${rankOpen ? T('접기 ▴', 'Less ▴') : T('10위까지 ▾', 'Top 10 ▾')}</button>` : ''}</h2>${list.length ? `<ol>${list.slice(0, 10).map((x, i) => `<li class="${x.me ? 'me' : ''}"><b>${['🥇', '🥈', '🥉'][i] ?? i + 1}</b><span class="face">${ARV.kidFace(x.f)}</span>${ARV.natBadge(x.c, T(false, true))}<span class="n">${name(x)}</span><span>${STAMP('mini')}${x.s}</span></li>`).join('')}</ol>` : `<p>${T('아직 아무도 없어요. 첫 도장을 받아 봐요!', 'No one yet. Earn the first stamp!')}</p>`}${mine && place > 3 ? `<p class="meline">${T(`나는 지금 ${place}위 · ${STAMP('mini')}${mine}`, `You are number ${place} · ${STAMP('mini')}${mine}`)}</p>` : ''}${me?.nick && !me.ok ? `<p class="fine">${T('프로필에서 저장하기를 누르면 별명으로 나와요.', 'Save your profile to show your nickname.')}</p>` : ''}`;
  box.querySelector('.more')?.addEventListener('click', () => { rankOpen = !rankOpen; rankBox(box).then(() => box.querySelector('.more')?.focus({ preventScroll: true })); });
}

// 키즈 프로필: 이 기기에 저장하고, 이어하기 코드가 있으면 서버에도 저장합니다(common/code.js).
// 나라 국기는 게임 순위에서도 쓰므로 common.js 에 있습니다.
const NATIONS = ARV.NATIONS;
const nation = p => NATIONS[p?.country] ? `<span class="nat" role="img" aria-label="${T(NATIONS[p.country][0], NATIONS[p.country][1])}">${NATIONS[p.country][2]}</span>` : '';
const profiles = () => store.get('profiles', []);
const current = () => profiles().find(p => p.id === store.get('cur', '')) || null;
const enter = p => { store.set('cur', p.id); ARV.log({ kind: 'kid', face: p.face, age: p.age }, 'kid-' + p.id); USE.begin(); };

// 이용 기록: 프로필마다 만든 무작위 번호와 별명을 보냅니다. 별명은 새 안내를 보고 저장한 프로필(ok)만 보냅니다. 보호자 화면에서 끌 수 있습니다.
// 체류시간 = 마지막으로 누른 시각 - 들어온 시각. 30분 넘게 조작이 없으면 다음 조작부터 새 접속으로 셉니다.
const USE = (() => {
  const GAP = 30 * 60000, KEY = 'kids-use';
  let v = null, sentAt = 0;
  const off = () => store.get('nolog', false) || ARV.isBot();
  const post = data => fetch('/api/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'user', ...data }), keepalive: true }).catch(() => {});
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  function send() {
    const p = v && profiles().find(x => x.id === v.p);
    if (!p || off()) return;
    const d = Math.min(3600, Math.round((v.last - v.t0) / 1000) - v.sent);
    if (!v.first && d <= 0 && !Object.keys(v.m).length) return;
    const total = stampsOf(p.id).length;
    post({ u: v.u, k: CODE.of(p.id) ? 1 : 0, nick: p.ok ? p.nick : '', first: v.first, face: p.face, age: p.age, nation: p.country || '', d: Math.max(0, d), have: total, total, td: Math.min(200, stampsOf(p.id).filter(x => x.date === today()).length), m: v.m });
    v.sent += Math.max(0, d); v.first = false; v.m = {}; sentAt = Date.now(); save();
  }
  function begin() {
    const p = current(), now = Date.now();
    if (!p || off()) { v = null; return; }
    let u = store.get('uid-' + p.id, '');
    if (!/^[0-9a-f]{16}$/.test(u)) { u = [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join(''); store.set('uid-' + p.id, u); }
    if (!v) try { v = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
    if (v && v.p === p.id && v.u === u && now - v.last < GAP) return; // 새로 고침은 같은 접속입니다.
    send();
    v = { p: p.id, u, t0: now, last: now, sent: 0, first: true, m: {} };
    send(); save();
  }
  const act = () => {
    if (!v) return;
    if (Date.now() - v.last >= GAP) { begin(); return; }
    v.last = Date.now();
  };
  addEventListener('pointerdown', act, true);
  addEventListener('keydown', act, true);
  addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && Date.now() - sentAt > 5000) send(); });
  setInterval(() => { if (document.visibilityState === 'visible') send(); }, 300000);
  return { begin, page(name) { if (v) v.m[name] = Math.min(99, (v.m[name] || 0) + 1); }, forget(id) { const u = store.get('uid-' + id, ''); if (u) post({ u, x: 1 }); if (v?.p === id) v = null; ['uid-', 'spent-', 'pass-', 'wear-', 'hmiss-'].forEach(k => { try { localStorage.removeItem('kids-' + k + id); } catch {} }); } };
})();

// 프로필 화면 닫기: X, ESC, 바깥 누르기, 휴대폰 뒤로가기. 들어오기 전 화면이 없으면 키즈홈으로 갑니다.
let moved = 0, lastPage = '';
const closeButton = () => `<div class="closebar"><button type="button" class="x-page" aria-label="${T('닫기', 'Close')}">${ARV.ICON.close}</button></div>`;
const leaveProfile = () => { if (moved) history.back(); else location.hash = '#home'; };
const onProfile = () => /^#profile(\/|$)/.test(location.hash);
addEventListener('keydown', e => { if (e.key === 'Escape' && onProfile() && !ARV.dialogs()) leaveProfile(); });
addEventListener('click', e => { if (e.target.closest?.('.x-page') || (onProfile() && e.target.matches?.('html, body, main, #app'))) leaveProfile(); });

function profile(arg) {
  const list = profiles(), editing = arg === 'edit' ? current() : null, adding = arg === 'new' || !list.length;
  if (arg === 'code') { app.innerHTML = closeButton() + loginPanel(); bindLogin(); return; }
  if (!adding && !editing) {
    app.innerHTML = `${closeButton()}<h1>${T('누가 놀러 왔어요?', 'Who is playing?')}</h1><div class="people">${list.map(p => `<div class="card"><button data-in="${p.id}">${face(p.face, level(p.id))}<b>${nation(p)} ${esc(p.nick || T('친구', 'Friend'))}</b>${T(p.age + '살', 'Age ' + p.age)}</button><button class="del" data-code="${p.id}">🔑 ${CODE.of(p.id) ? T('코드 보기', 'My code') : T('코드 만들기', 'Make code')}</button>${CODE.of(p.id) ? `<button class="del" data-out="${p.id}">${T('로그아웃', 'Log out')}</button>` : ''}<button class="del" data-del="${p.id}">${T('지우기', 'Delete')}</button></div>`).join('')}</div>${loginPanel()}
      ${list.length < 4 ? `<div class="row" style="justify-content:center"><a href="#profile/new"><button class="on" tabindex="-1">＋ ${T('새 친구', 'New friend')}</button></a></div>` : ''}`;
    bindLogin();
    app.querySelector('.people').onclick = async e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.in) { enter(list.find(p => p.id === b.dataset.in)); chrome(); location.hash = '#home'; codeStart(); }
      else if (b.dataset.code) openCode(b.dataset.code, b);
      else if (b.dataset.out) askLogout(b.dataset.out);
      else if (confirm(CODE.of(b.dataset.del) ? T('이 프로필을 지울까요? 서버에 저장한 이어하기 기록도 지워져요. 이 기기에서만 빼려면 "로그아웃"을 눌러 주세요.', 'Delete this profile? Records saved with your code are deleted too. To remove it from this device only, choose "Log out".') : T('이 프로필을 지울까요?', 'Delete this profile?'))) { if (!await CODE.drop(b.dataset.del)) return alert(codeOff()); store.set('profiles', profiles().filter(p => p.id !== b.dataset.del)); store.set('st-' + b.dataset.del, []); store.set('done-' + b.dataset.del, []); store.set('rec-' + b.dataset.del, {}); USE.forget(b.dataset.del); chrome(); profile(); }
    };
    return;
  }
  let picked = editing ? editing.face : null, age = editing ? editing.age : 6, country = editing?.country || '';
  let theme = editing ? themeName() : 'day', music = musicPrefs();
  app.innerHTML = `${closeButton()}<div class="profile-form"><h1>${editing ? T('내 프로필 고치기', 'Edit my profile') : T('안녕! 내 캐릭터를 골라요', 'Hi! Pick your character')}</h1>
    <div class="pick">${ARV.KIDS.map((k, i) => `<button data-face="${i}" aria-pressed="${i === picked}" aria-label="${T(k[0], k[1])}">${ARV.kidFace(i)}<small>${T(k[0], k[1])}</small></button>`).join('')}</div>
    <h2 class="sec">${T('어느 나라 친구예요? (안 골라도 돼요)', 'Where are you from? (optional)')}</h2>
    <div class="nations" role="group" aria-label="${T('나라', 'Country')}">${Object.entries(NATIONS).map(([k, v]) => `<button type="button" data-nation="${k}" aria-pressed="${k === country}">${v[2]}<small>${T(v[0], v[1])}</small></button>`).join('')}</div>
    <h2>${T('몇 살이에요?', 'How old are you?')}</h2>
    <div class="age"><button id="up" aria-label="${T('나이 올리기', 'Older')}">▲</button><output id="age" aria-live="polite"></output><button id="down" aria-label="${T('나이 내리기', 'Younger')}">▼</button></div>
    <p class="age-mine" id="mine" aria-live="polite"></p>
    <h2>${T('배경 고르기', 'Background')}</h2><div class="themes" id="themes">${themeButtons(editing ? level(editing.id) : 1, theme)}</div>
    <h2>${T('배경음악', 'Music')}</h2><div id="songs">${musicPanel(music)}</div>
    <h2>${T('별명 (진짜 이름은 쓰지 마세요. 순위표에 보여요)', 'Nickname (not your real name; shown in the ranking)')}</h2><input id="nick" maxlength="8" autocomplete="off" value="${esc(editing?.nick || '')}">
    <div class="row" style="justify-content:center"><button id="ok" class="on" ${editing ? '' : 'disabled'}>${editing ? T('저장하기', 'Save') : T('시작하기', 'Start')}</button></div>
    ${editing ? `<div class="row" style="justify-content:center"><a href="#profile"><button tabindex="-1">${T('다른 친구 · 코드 · 로그아웃', 'Switch · Code · Log out')}</button></a></div>` : ''}
    ${list.length ? '' : `<div class="row" style="justify-content:center"><button type="button" class="del" id="skip">${T('건너뛰기', 'Skip')}</button></div>`}
    ${editing ? '' : `<div class="row" style="justify-content:center"><a href="#profile/code"><button tabindex="-1">🔑 ${T('코드로 이어하기', 'Continue with a code')}</button></a></div>`}
    <p class="fine">${T('별명·캐릭터·나이·접속 횟수·머문 시간·도장 개수·누른 메뉴를 서버에 기록해요. 별명·캐릭터·나라·오늘 도장 개수는 순위표에서 누구나 볼 수 있어요. 나라를 안 고르면 접속 국가가 보여요. 보호자 화면에서 끌 수 있어요. 새 프로필은 다른 기기에서 이어 쓰도록 이어하기 코드를 만들고 도장 내용·진행도·타자 기록도 서버에 저장해요.', 'We save nickname, character, age, visits, time spent, stamp count and menus used on our server. Anyone can see the nickname, character, country and stamps earned today in the rankings. Without a chosen country, the connection country is shown. Grown-ups can turn this off. New profiles also get a code, and stamps, progress and typing records are saved so you can continue on another device.')} <a href="/privacy.html">${T('개인정보 안내', 'Privacy')}</a></p></div>`;
  const $ = i => document.getElementById(i);
  const show = () => {
    $('age').textContent = T(age + '살', age); $('up').disabled = age >= 13; $('down').disabled = age <= 1;
    $('mine').innerHTML = `${bandArt(bandOf(age))} ${T(`${BANDS[bandOf(age)][0]} 단계`, `${BANDS[bandOf(age)][1]} level`)}`;
  };
  // 배경과 음악은 누르면 바로 보이고 들립니다. 고치기 화면에서는 바로 저장합니다.
  $('themes').onclick = e => {
    const b = e.target.closest('[data-theme-pick]');
    if (!b || b.disabled) return;
    theme = b.dataset.themePick;
    if (editing) setTheme(theme); else document.body.dataset.theme = theme;
    $('themes').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  };
  const changeMusic = change => {
    music = { ...music, ...change };
    MUSIC.set(music);
    if (editing) store.set(musicKey(), music);
    musicButton();
  };
  $('songs').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.song !== undefined) changeMusic({ song: Number(b.dataset.song), on: true });
    else changeMusic({ on: !music.on });
    $('songs').innerHTML = musicPanel(music);
  };
  $('songs').oninput = e => { if (e.target.id === 'vol') changeMusic({ vol: Number(e.target.value) / 100 }); };
  app.querySelector('.pick').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    picked = Number(b.dataset.face);
    app.querySelectorAll('.pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('ok').disabled = false;
  };
  app.querySelector('.nations').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    country = b.dataset.nation === country ? '' : b.dataset.nation;
    app.querySelectorAll('.nations button').forEach(x => x.setAttribute('aria-pressed', x.dataset.nation === country));
  };
  $('up').onclick = () => { age = Math.min(13, age + 1); show(); };
  $('down').onclick = () => { age = Math.max(1, age - 1); show(); };
  const save = nick => {
    if (editing) {
      // 도장과 레벨은 프로필 번호에 붙어 있어 그대로 남습니다.
      store.set('profiles', profiles().map(p => p.id === editing.id ? { ...p, face: picked, age, nick, country, ok: 1, at: Date.now() } : p));
      location.hash = '#home';
      return;
    }
    const p = { id: Date.now().toString(36), face: picked, age, nick, country, ok: 1, at: Date.now() };
    store.set('profiles', [...profiles(), p]);
    store.set('theme-' + p.id, theme);
    store.set('music-' + p.id, music);
    enter(p);
    if (!current()) store.set('profiles', []);
    location.hash = current() ? '#home' : '#home/guest';
    // 새 프로필에는 이어하기 코드를 만들어 적어 두라고 알려 줍니다. 못 만들면 프로필 화면에서 나중에 만들 수 있습니다.
    if (current()) CODE.make(p.id).then(ok => { codeBell(); if (ok && current()?.id === p.id && document.body.dataset.page === 'home' && !ARV.dialogs()) showCode(p.id); });
  };
  $('ok').onclick = () => save($('nick').value.trim());
  // 건너뛰면 고른(없으면 무작위) 캐릭터 이름에 세 자리 숫자를 붙인 별명으로 시작합니다.
  $('skip')?.addEventListener('click', () => {
    picked ??= Math.floor(Math.random() * ARV.KIDS.length);
    save(T(...ARV.KIDS[picked]) + (100 + Math.floor(Math.random() * 900)));
  });
  show();
}

// 읽어주기
// 멈춘 뒤에 늦게 오는 '읽기 끝' 신호는 번호를 비교해 무시합니다.
let speech = 0;
function hush() {
  speech++;
  window.speechSynthesis?.cancel();
}
// 기기마다 목소리가 달라, 자연스러운 것을 먼저 고르고 직접 바꿀 수도 있게 합니다.
const ROLE = { dino: { pitch: 0.82, rate: 0.9 }, robot: { pitch: 0.92, rate: 1 }, princess: { pitch: 1.04, rate: 0.9 } };
const voices = lang => (window.speechSynthesis?.getVoices() || []).filter(v => v.lang.toLowerCase().startsWith(lang));
const natural = v => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 4 : 0) + (/google|yuna|sunhi|sora|samantha|jenny|aria/i.test(v.name) ? 3 : 0) - (/compact|espeak|eloquence|grandma|grandpa|albert|zarvox|bells|bubbles|whisper|trinoids|bahh|boing|cellos|jester|organ|superstar|wobble/i.test(v.name) ? 6 : 0);
const bestVoice = lang => { const list = voices(lang), saved = store.get('voice-' + lang, ''); return list.find(v => v.name === saved) || [...list].sort((a, b) => natural(b) - natural(a))[0]; };
window.speechSynthesis?.getVoices();
function say(text, lang, rate, onend, role) {
  if (!window.speechSynthesis) return false;
  hush();
  const id = speech;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
  const voice = bestVoice(lang === 'en' ? 'en' : 'ko');
  if (voice) u.voice = voice;
  u.rate = ROLE[role]?.rate || rate || 0.92;
  u.pitch = ROLE[role]?.pitch || 1;
  if (onend) u.onend = () => id === speech && onend();
  speechSynthesis.speak(u);
  return true;
}
function voicePage() {
  const sample = { ko: '안녕! 오늘도 재미있게 놀자.', en: "Hello! Let's have fun today." };
  app.innerHTML = `<h1>🔊 ${T('목소리 고르기', 'Choose a voice')}</h1><p>${T('이 기기에 있는 목소리예요. 눌러서 들어 보고 골라요.', 'These voices are on this device. Tap to listen and choose.')}</p><div id="voices"></div>`;
  const box = document.getElementById('voices');
  const draw = () => {
    box.innerHTML = ['ko', 'en'].map(l => `<h2>${l === 'ko' ? '한글' : 'English'}</h2>${voices(l).length ? voices(l).map(v => `<button class="option ${bestVoice(l)?.name === v.name ? 'right' : ''}" data-l="${l}" data-v="${esc(v.name)}">${bestVoice(l)?.name === v.name ? '✓ ' : '▶ '}${esc(v.name)}</button>`).join('') : `<p>${T('이 기기에서 목소리를 찾지 못했어요.', 'No voice found on this device.')}</p>`}`).join('');
  };
  box.onclick = e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    store.set('voice-' + b.dataset.l, b.dataset.v);
    draw();
    say(sample[b.dataset.l], b.dataset.l);
  };
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => box.isConnected && draw();
  draw();
}

function stamps() {
  document.getElementById('stamp').innerHTML = `${STAMP('mini')} ${T(`도장 ${myStamps().length}개`, `Stamps ${myStamps().length}`)}`;
}

// 홈: 맨 위에 아르·보·엘이 있고, 누르면 자기 소개를 하고 메뉴로 안내합니다.
const PAL_NAMES = [['아르', 'Ar'], ['보', 'Vo'], ['엘', 'El']];
const ROLES = ['dino', 'robot', 'princess'];
const GUIDE = [
  { x: '15%', ko: ['안녕! 나는 공룡 아르야. 이야기를 듣고 읽어 봐. 모르는 낱말은 콕 눌러!'], en: ["Hi! I'm Ar the dinosaur. Listen to a story and read it. Tap a word you don't know!"] },
  { x: '50%', ko: ['삐리빅! 나는 로봇 보야. 한글과 영어 타자를 같이 연습하자.'], en: ["Beep beep! I'm Vo the robot. Let's practice typing Korean and English."] },
  { x: '85%', ko: ['안녕, 나는 공주 엘이야. 공부한 다음에는 휴식 시간! 아르와 보도 만나 볼래?'], en: ["Hi, I'm Princess El. After study, take a break! Come and meet Ar and Vo."] }
];
let pal = 0, miniWatch = null;
// 위의 큰 친구들이 화면에서 벗어나면 작은 메뉴를 맨 위에 붙입니다.
function miniMenu(stage) {
  const bar = document.getElementById('mini'), cast = stage.querySelectorAll('.friends button');
  bar.innerHTML = [...cast].map((b, i) => { const svg = b.querySelector('svg').cloneNode(true); svg.querySelector('defs')?.remove(); svg.setAttribute('viewBox', ['40 0 140 140', '25 0 150 140', '30 0 140 135'][i]); return `<button type="button" data-i="${i}">${svg.outerHTML}<span>${T(...PAL_NAMES[i])}</span></button>`; }).join('');
  bar.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
    cast[Number(b.dataset.i)].click();
  };
  miniWatch = new IntersectionObserver(([x]) => { bar.hidden = x.isIntersecting || x.boundingClientRect.top > 0; });
  miniWatch.observe(stage.querySelector('.friends'));
}
function dropMini() { miniWatch?.disconnect(); miniWatch = null; document.getElementById('mini').hidden = true; }
function home() {
  const tile = (href, color, icon, title, small) => `<a href="${href}" style="background:${color}">${icon}${title}<small>${small}</small></a>`;
  const group = (c, color, title, list) => { const on = list.filter(Boolean); return `<section class="${c}"><h2 class="cap" style="background-color:${color}">${title}</h2><div class="tl" style="--n:${on.length}">${on.join('')}</div></section>`; };
  app.innerHTML = `<div class="home">
  <section class="stage" aria-label="${T('친구 메뉴', 'Friends menu')}"><div class="bubble" id="bubble" aria-live="polite"></div><div class="friends" id="cast"></div></section>
  <section class="rank" id="rank"></section>
  <div class="side"><div class="menus">
  ${group('g1', '#c7a6ff', T('읽고 풀어봐요', 'Read & Solve'), [
    tile('#stories', '#c7a6ff', TILE.books, T('동화 이야기', 'Story Time'), T('우리나라 · 세계 동화', 'Tales from Korea and the world')),
    tile('#news', '#ffe066', TILE.news, T('신기한 뉴스', 'Fun News'), T('아이 눈높이 뉴스', 'Easy news for kids')),
    tile('#math', '#8fd3ff', TILE.math, T('수학 문제', 'Math'), T('내 단계에 맞게', 'For my level')),
    tile('#hangul', '#ff9d9d', TILE.hangul, T('한글 배우기', 'Hangul'), T('쓰고 · 만들고 · 맞춰요', 'Write · build · quiz'))])}
  ${group('g2', '#ffb59a', T('마음껏 해봐요', 'Create & Play'), [
    tile('#art', '#ffb59a', TILE.art, T('그리기', 'Drawing'), T('그리기 · 색칠하기', 'Draw · Colour')),
    tile('#music', '#ffd98a', TILE.music, T('음악', 'Music'), T('건반 · 따라 치기', 'Piano · Play along'))])}
  ${group('g3', '#6fe0a0', T('연습하고 쉬어요', 'Practice & Rest'), [
    tile('#typing', '#6fe0a0', TILE.typing, T('타자', 'Typing'), T('한글, 영어 자판, 타자게임', 'Korean & English keys, typing game')),
    tile('#rest', '#ff9ccb', TILE.rest, T('휴식시간', 'Break Time'), T('물멍 · 불멍 · 친구들', 'Fish · Fire · Friends'))])}</div>

  ${missionBox()}
  <div class="row quick" style="justify-content:center"><a class="btn" href="#words">${KIC.words} ${T('내 단어장', 'My words')}</a><a class="btn" href="#voice">${KIC.voice} ${T('목소리', 'Voice')}</a></div></div>
  <div id="today"></div></div>`;
  newsSection(document.getElementById('today'), 3);
  rankBox(document.getElementById('rank'));
  const cast = document.getElementById('cast');
  cast.append(document.getElementById('friends').content.cloneNode(true));
  cast.querySelectorAll('button').forEach((b, i) => { b.querySelector('span').textContent = T(...PAL_NAMES[i]); b.querySelector('svg').setAttribute('preserveAspectRatio', 'xMidYMax meet'); });
  const show = (i, talk) => {
    pal = i;
    const g = GUIDE[i], bubble = document.getElementById('bubble');
    bubble.textContent = g[who][0];
    bubble.style.setProperty('--x', g.x);
    cast.querySelectorAll('button').forEach((b, n) => b.classList.toggle('talk', talk && n === i));
  };
  show(0);
  cast.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    clearInterval(timer);
    b.classList.remove('talk');
    void b.offsetWidth;
    show(Number(b.dataset.i), true);
    if (!say(GUIDE[pal][who][0], who, 0, null, ROLES[pal])) document.getElementById('bubble').textContent = T('이 브라우저는 읽어주기를 지원하지 않아요.', 'This browser cannot read aloud.');
  };
  progressTiles(app);
}

// 배경음악: 켜짐이 기본이고, 선택은 아이마다 기억합니다.
const musicKey = () => 'music-' + (current()?.id || 'guest');
const musicPrefs = () => ({ on: true, song: 0, vol: 0.5, ...store.get(musicKey(), {}) });
function musicButton() {
  const b = document.getElementById('music'), on = MUSIC.get().on;
  b.innerHTML = on ? ARV.ICON.note : ARV.ICON.noteOff;
  b.setAttribute('aria-pressed', on);
  b.setAttribute('aria-label', on ? T('배경음악 끄기', 'Turn music off') : T('배경음악 켜기', 'Turn music on'));
}
function applyMusic() {
  MUSIC.set(document.body.dataset.calm || document.body.dataset.page === 'music' || location.hash.startsWith('#preview') ? { ...musicPrefs(), on: false } : musicPrefs());
  musicButton();
}
document.getElementById('music').onclick = () => {
  const p = MUSIC.get();
  // 켜져 있지만 아직 소리가 나기 전(첫 터치)이면 끄지 않고 시작합니다.
  if (p.on && !MUSIC.playing()) MUSIC.start();
  else { const next = { ...p, on: !p.on }; store.set(musicKey(), next); MUSIC.set(next); if (next.on) MUSIC.start(); }
  musicButton();
  const panel = document.getElementById('songs');
  if (panel) panel.innerHTML = musicPanel(MUSIC.get());
};
const musicPanel = p => `<div class="row songs">${MUSIC.SONGS.map((s, i) => `<button type="button" data-song="${i}" aria-pressed="${p.on && p.song === i}">🎵 ${T(s.ko, s.en)}</button>`).join('')}<button type="button" data-off aria-pressed="${!p.on}">${p.on ? T('음악 끄기', 'Music off') : T('음악 켜기', 'Music on')}</button></div>
  <label class="vol">${T('음악 크기', 'Volume')}<input type="range" id="vol" min="10" max="100" step="5" value="${Math.round(p.vol * 100)}"></label>`;

let lastList = '#stories';
const card = (l, done, got = doneSet()) => `<a href="#read/${esc(l.id)}"><div class="card story ${got.has(storyKey(l.id)) ? 'is-done' : ''}">${l.pic ? `<div class="pic">${l.pic}</div>` : ''}<div><span class="badge">${l.lang === 'en' ? 'English' : '한글'}</span> ${l.sample ? `<span class="badge">${T('연습용 예시', 'Practice sample')}</span>` : ''}${l.auto ? `<span class="badge">${T('어른과 함께 · NASA', 'With a grown-up · NASA')}</span>` : ''}
    <div class="name">${esc(l.title)}</div>${done.some(x => x.id === l.id) ? STAMP('mini') + T(' 도장 받음', 'Stamp earned') : T('읽고 퀴즈 풀기 →', 'Read and quiz →')}</div></div></a>`;

function stories(lang, band) {
  const only = lang === 'ko' || lang === 'en' ? lang : null;
  lang = only || who;
  band = BANDS[band] ? band : myBand();
  lastList = `#stories/${lang}/${band}`;
  app.innerHTML = `<h1>${T('동화 이야기', 'Story Time')}</h1>
    <div class="row tabs">${[['ko', '한글'], ['en', 'English']].map(([k, name]) => `<a href="#stories/${k}/${band}" class="${k === lang ? 'on' : ''}" ${k === lang ? 'aria-current="true"' : ''}>${name}</a>`).join('')}</div>
    ${bandTabs(band, k => `#stories/${lang}/${k}`)}`
    + (shelf(lang, band).length && `<div class="grid">${shelf(lang, band).map(l => card(l, myStamps())).join('')}</div>` || `<div class="state">${T('아직 이야기가 없어요.', 'No stories yet.')}</div>`)
    + `<a href="#make" class="make">${T('오늘의 이야기 5편', "Today's 5 stories")}</a>`;
}

function read(id) {
  const l = lessons().find(x => x.id === id);
  if (!l) return stories();
  const band = l.band || 'B';
  if (!lastList.startsWith(`#stories/${l.lang}`) && lastList !== '#make') lastList = `#stories/${l.lang}/${band}`;
  document.getElementById('back').href = lastList;
  let level_ = l.story ? 'normal' : store.get('level', 'easy'), rate = 0.92, playing = false;
  app.innerHTML = `<div class="split-read"><div>${l.pic ? `<div class="pic big">${l.pic}</div>` : ''}<h1>${esc(l.title)}</h1>${l.sample ? `<span class="badge">${T('연습용 예시', 'Practice sample')}</span>` : ''}
  <div class="row"><button id="play" class="play">${ARV.ICON.play} ${T('듣기', 'Listen')}</button><button id="slow">${ARV.ICON.turtle} ${T('천천히', 'Slow')}</button>${l.story ? '' : '<button id="level"></button>'}</div>
  <p id="note" role="status"></p><div class="card ${band === 'A' ? 'huge' : ''}" id="text"></div><div class="card" id="mean" hidden></div>
  ${l.story ? `<p class="fine">${T('옛이야기와 우화를 바탕으로 새로 쓴 글이에요.', 'Retold from old tales and fables.')}</p>` : ''}${l.source ? `<p>${T('출처', 'Source')}: ${esc(l.source)}${l.date ? ' · ' + esc(l.date) : ''}</p>` : ''}</div><div><h2>${T('퀴즈', 'Quiz')}</h2><div id="quiz"></div><p id="result" role="status"></p><div class="row" id="after" style="justify-content:center"></div></div></div>`;
  const $ = i => document.getElementById(i);
  const stop = () => { playing = false; hush(); $('play').innerHTML = `${ARV.ICON.play} ${T('듣기', 'Listen')}`; $('text').querySelectorAll('.now').forEach(s => s.classList.remove('now')); };
  const draw = () => {
    if ($('level')) $('level').textContent = level_ === 'easy' ? T('쉬움', 'Easy') : T('보통', 'Normal');
    $('text').innerHTML = l.levels[level_].map(s => `<span class="sentence">${esc(s).replace(/&#\d+;|([A-Za-z가-힣]+)([.,!?]?)/g, (m, w, mark) => {
      if (!w) return m;
      const key = Object.keys(l.words).find(k => l.lang === 'en' ? w.toLowerCase() === k : w.startsWith(k));
      return key ? `<span class="word-wrap"><button class="word" data-w="${esc(key)}">${w}</button>${mark}</span>` : m;
    })}</span> `).join('');
  };
  const speak = i => {
    const spans = $('text').querySelectorAll('.sentence');
    spans.forEach((s, n) => s.classList.toggle('now', n === i));
    if (!playing || i >= spans.length) return stop();
    say(l.levels[level_][i], l.lang, rate, () => playing && speak(i + 1));
  };
  draw();
  $('play').onclick = () => {
    if (playing) return stop();
    if (!window.speechSynthesis) return $('note').textContent = T('이 브라우저는 읽어주기를 지원하지 않아요. 크롬이나 사파리에서 열어 주세요.', 'This browser cannot read aloud. Try Chrome or Safari.');
    playing = true; $('play').innerHTML = `${ARV.ICON.stop} ${T('멈춤', 'Stop')}`; speak(0);
  };
  $('slow').onclick = () => { rate = rate === 0.92 ? 0.65 : 0.92; $('slow').classList.toggle('on', rate < 0.9); stop(); };
  if ($('level')) $('level').onclick = () => { stop(); level_ = level_ === 'easy' ? 'normal' : 'easy'; store.set('level', level_); draw(); };
  $('text').onclick = e => {
    const w = e.target.closest('.word');
    if (!w) return;
    const key = w.dataset.w, [ko, example, en] = l.words[key], meaning = T(ko, en);
    $('mean').hidden = false;
    $('mean').innerHTML = `<b>${esc(key)}</b> · ${esc(meaning)}<br>${example ? esc(example) + '<br>' : ''}<button id="keep">${T('단어장에 담기', 'Save word')}</button>`;
    $('keep').onclick = () => {
      const list = store.get('words', []);
      if (!list.some(x => x.word === key)) store.set('words', [...list, { word: key, meaning: ko, meaningEn: en, lang: l.lang }]);
      $('keep').textContent = T('담았어요', 'Saved');
    };
  };
  const solved = new Set();
  $('quiz').innerHTML = l.quiz.map((q, i) => `<div class="card">${i + 1}. ${esc(q.q)}${q.options.map((o, n) => optionCard(o, n, `data-q="${i}" data-n="${n}"`)).join('')}</div>`).join('');
  $('quiz').onclick = e => {
    const b = e.target.closest('.option');
    if (!b || solved.size === l.quiz.length) return;
    const q = Number(b.dataset.q), right = Number(b.dataset.n) === l.quiz[q].answer;
    b.classList.add(right ? 'right' : 'wrong');
    effect(right ? 'good' : 'bad');
    if (right) solved.add(q);
    if (right) $('result').textContent = T('정답이에요!', 'Correct!');
    else {
      const clue = hintFor(l.levels[level_], l.quiz[q].q, l.quiz[q].options[l.quiz[q].answer]);
      $('result').innerHTML = `${T('한 번 더 생각해 볼까요?', 'Try once more.')}${hintBox(clue)}`;
      stop();
      say(clue, l.lang, 0.85);
          $('result').querySelector('.clue').scrollIntoView({ block: 'nearest' });
    }
    if (solved.size < l.quiz.length) return;
    const fresh = addStamp(l.id, 'read', l.title);
    $('result').textContent = fresh ? T('모두 맞혔어요! 도장을 받았어요.', 'All correct! You got a stamp.') : T('모두 맞혔어요! 이 글의 도장은 이미 있어요.', 'All correct! You already have this stamp.');
    const list = shelf(l.lang, band), next = list[list.findIndex(x => x.id === l.id) + 1];
    $('after').innerHTML = next ? `<a href="#read/${esc(next.id)}"><button class="on" tabindex="-1" id="next">${T('다음 글 →', 'Next story →')}</button></a>`
      : `<a href="#stories/${l.lang}/${band}"><button class="on" tabindex="-1">${T('목록으로', 'Back to list')}</button></a><a href="#home"><button tabindex="-1">${T('키즈홈', 'Kids home')}</button></a>`;
    $('after').scrollIntoView({ block: 'nearest' });
  };
}

// 오늘의 이야기: 날짜에 따라 나이에 맞는 이야기 5편을 골라 줍니다.
function make() {
  lastList = '#make';
  const band = myBand(), day = Math.floor((Date.now() + 9 * 3600e3) / 86400e3);
  const picks = lang => { const all = window.STORIES.filter(l => l.lang === lang && l.band === band); return Array.from({ length: 5 }, (_, i) => all[(day * 5 + i) % all.length]); };
  app.innerHTML = `<h1>${T('오늘의 이야기', "Today's stories")}</h1><p>${T(BANDS[band][0] + ' 단계에 맞춘 5편이에요.', 'Five stories for the ' + BANDS[band][1] + ' level.')}</p>
  <div class="grid">${picks(who).map(l => card(l, myStamps())).join('')}</div>`;
}

function words() {
  const list = store.get('words', []);
  app.innerHTML = `<h1>${T('내 단어장', 'My Words')}</h1>` + (list.length ? '<div class="grid">' + list.map((w, i) => `<div class="card"><b>${esc(w.word)}</b> · ${esc(who === 'en' && w.meaningEn || w.meaning)}<div class="row">${listen(`data-say="${i}"`, T('듣기', 'Listen'))}<button data-del="${i}">${T('지우기', 'Delete')}</button></div></div>`).join('') + '</div>' : `<div class="card">${T('아직 담은 낱말이 없어요. 글에서 점선이 있는 낱말을 눌러 보세요.', 'No words yet. Tap a dotted word in a story.')}</div>`);
  app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => say(list[b.dataset.say].word, list[b.dataset.say].lang));
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { list.splice(b.dataset.del, 1); store.set('words', list); words(); });
}

// 타자연습: 한글은 자모로 풀어서 타수와 정확도를 셉니다.
const strokes = s => s.normalize('NFD').length;
// 휴대폰이 바꿔 넣는 둥근 따옴표와 말줄임표는 같은 글자로 봅니다.
const plainText = s => s.normalize('NFC').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ');
// 틀린 타수: 한 글자를 빠뜨려도 그 뒤가 모두 틀린 것으로 세지 않습니다.
function misses(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
  return row[b.length];
}
// 타자 기록: 이 기기에만 날짜별 합계 [타수, 초, 맞은 타수, 전체 타수]를 최근 30일만 남깁니다.
const recKey = () => 'rec-' + (current()?.id || 'guest');
const dayAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('sv-SE'); };
function record(add) {
  const all = store.get(recKey(), {}), from = dayAgo(29);
  all[today()] = (all[today()] || [0, 0, 0, 0]).map((n, i) => Math.round((n + add[i]) * 10) / 10);
  store.set(recKey(), Object.fromEntries(Object.entries(all).filter(([d]) => d >= from)));
}
function typingRecord() {
  const all = store.get(recKey(), {}), W = 340, H = 170, L = 40, B = 140, x = i => L + i * (W - L - 14) / 29;
  const days = Array.from({ length: 30 }, (_, i) => dayAgo(29 - i)).map((d, i) => ({ d, i, v: all[d] })).filter(p => p.v).map(p => ({ ...p, speed: p.v[1] ? Math.round(p.v[0] / p.v[1] * 60) : null, acc: p.v[3] ? Math.round(p.v[2] / p.v[3] * 100) : null }));
  const md = d => `${+d.slice(5, 7)}/${+d.slice(8)}`;
  const chart = (key, name, unit, max) => {
    const pts = days.filter(p => p[key] !== null), y = v => B - v / max * (B - 24), last = pts.at(-1);
    if (!last) return '';
    return `<div class="card rec"><h2>${name}</h2><p class="fine" data-read="${key}">${md(last.d)} · <b>${last[key]}${unit}</b></p><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name}. ${T('최근 30일', 'Last 30 days')}">
      ${[0, max / 2, max].map(v => `<path d="M${L} ${y(v)}H${W - 14}" stroke="#dfe2f0"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      <text x="${L}" y="${H - 10}">${md(dayAgo(29))}</text><text x="${W - 14}" y="${H - 10}" text-anchor="end">${T('오늘', 'Today')}</text>
      <path d="M${pts.map(p => `${x(p.i)} ${y(p[key])}`).join('L')}" fill="none" stroke="#2a78d6" stroke-width="2" stroke-linejoin="round"/>
      ${pts.map(p => `<circle cx="${x(p.i)}" cy="${y(p[key])}" r="4.5" fill="#2a78d6" stroke="#fff" stroke-width="2"/>`).join('')}
      ${pts.map(p => `<rect x="${x(p.i) - 5}" y="10" width="10" height="${B}" fill="transparent" data-key="${key}" data-say="${md(p.d)} · ${p[key]}${unit}"/>`).join('')}</svg></div>`;
  };
  const top = Math.max(100, Math.ceil(Math.max(0, ...days.map(p => p.speed || 0)) / 100) * 100);
  app.innerHTML = `<h1>📈 ${T('내 타자 기록', 'My typing record')}</h1><p>${T('최근 30일 · 낱말, 문장, 장문', 'Last 30 days · words, sentences and stories')}</p>
    ${days.length ? `<div class="recs">${chart('speed', T('분당 타수', 'Keys per minute'), T('타', ''), top)}${chart('acc', T('정확도', 'Accuracy'), '%', 100)}</div>
    <details class="card"><summary>${T('표로 보기', 'Show as a table')}</summary><table class="rec-table"><tr><th>${T('날짜', 'Date')}</th><th>${T('분당 타수', 'Keys / min')}</th><th>${T('정확도', 'Accuracy')}</th></tr>${[...days].reverse().map(p => `<tr><td>${md(p.d)}</td><td>${p.speed ?? '-'}</td><td>${p.acc ?? '-'}%</td></tr>`).join('')}</table></details>` : `<div class="state">${T('아직 기록이 없어요. 타자를 치면 여기에 보여요.', 'No records yet. Type something and it will show here.')}<a class="btn on" href="#typing">${T('타자 치기', 'Start typing')}</a></div>`}
    <p class="fine">${CODE.of(current()?.id) ? T('기록은 이어하기 코드와 함께 서버에도 저장해요.', 'Records are also saved with your code.') : T('기록은 이 기기에만 저장해요.', 'Records stay on this device only.')}</p>`;
  app.querySelectorAll('.rec rect').forEach(r => r.onpointerenter = r.onclick = () => { app.querySelector(`[data-read=${r.dataset.key}]`).innerHTML = `<b>${r.dataset.say}</b>`; });
}
async function cityRoom() {
  const ticket = visitNo;
  let shut = null;
  leave = () => shut?.();
  app.innerHTML = `<p>${T('불러오는 중…', 'Loading…')}</p>`;
  try {
    const lib = await import('/kids/city.js');
    if (ticket === visitNo) shut = lib.open();
  } catch { if (ticket === visitNo) app.innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p>`; }
}
function typing(view) {
  if (view === 'record') return typingRecord();
  if (view === 'city') return cityRoom();
  let lang = who, kind = 'word', index = 0, start = 0, last = 0, total = 0, right = 0, done = 0, keys = 0, time = 0, tale = null, band = myBand();
  app.innerHTML = `<div class="ty"><h1>${T('타자연습', 'Typing')}</h1>
  <div class="row"><button id="sfx"></button><a class="btn" href="#typing/record">📈 ${T('내 기록', 'My record')}</a><a class="btn" href="#typing/city">🏙️ ${T('물의 도시 지키기', 'Guard the Water City')}</a></div>
  <div class="row" id="lang"><button data-v="ko">한글</button><button data-v="en">English</button></div>
  <div class="row" id="kind"><button data-v="word">${T('낱말', 'Words')}</button><button data-v="line">${T('짧은 문장', 'Sentences')}</button><button data-v="long">${T('장문', 'Stories')}</button></div>
  <div id="level">${bandTabs(band)}</div>
  <div id="tales" hidden></div>
  <div id="play"><div id="progress" hidden></div><div class="card"><div class="target" id="target"></div></div>
  <form id="form"><p><label for="typed">${T('따라 쓰고 Enter(완료)를 눌러요', 'Type it, then press Enter')}</label></p><input id="typed" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
  <div class="row" style="justify-content:center"><button class="on">${T('확인', 'Check')}</button></div></form></div>
  <p id="msg" role="status">${T('천천히 써도 괜찮아요.', 'Take your time.')}</p>
  <div class="stats"><div>${T('맞힌 개수', 'Correct')}<b id="count">0</b></div><div>${T('분당 타수', 'Keys / min')}<b id="speed">-</b></div><div>${T('정확도', 'Accuracy')}<b id="acc">-</b></div></div></div>`;
  const $ = i => document.getElementById(i);
  const lines = () => tale ? tale.levels.easy : (C.typingBands[band] || C.typing)[lang][kind];
  const target = () => plainText(lines()[index % lines().length]);
  const paint = () => {
    const typed = plainText($('typed').value);
    // 마지막 글자는 아직 조합 중일 수 있어 빨갛게 표시하지 않습니다.
    $('target').innerHTML = [...target()].map((c, i) => `<span class="${typed[i] === c ? 'ok' : i < typed.length - 1 ? 'bad' : ''}">${esc(c)}</span>`).join('');
  };
  const longId = l => `long-${l.id}`;
  const talesBox = () => {
    const got = new Set(myStamps().map(x => x.id));
    const read_ = doneSet();
    $('tales').innerHTML = `<div class="long-list">${window.STORIES.filter(l => l.lang === lang && l.band === band).map(l => `<button type="button" data-tale="${l.id}" class="${read_.has(taleKey(l.id)) ? 'is-done' : ''}">${l.pic || '📖'} ${esc(l.title)}<small>${got.has(longId(l)) ? STAMP('mini') + T(' 도장 받음', 'Stamped') : T(`${l.levels.easy.length}줄`, `${l.levels.easy.length} lines`)}</small></button>`).join('')}</div>`;
  };
  const reset = () => {
    $('typed').value = ''; start = 0;
    for (const [row, v] of [['lang', lang], ['kind', kind]]) $(row).querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const got_ = doneSet();
    $('kind').querySelectorAll('button').forEach(b => b.classList.toggle('is-done', got_.has('type:' + b.dataset.v)));
    const picking = kind === 'long' && !tale;
    $('tales').hidden = !picking; $('play').hidden = picking; $('progress').hidden = !tale; $('target').classList.toggle('long', !!tale);
    if (picking) return talesBox();
    if (tale) $('progress').innerHTML = `<div class="row"><b>${esc(tale.title)}</b><span class="badge">${index + 1} / ${lines().length}</span><button type="button" id="other">${T('다른 동화', 'Other stories')}</button></div><div class="meter" role="progressbar" aria-label="${T('진행률', 'Progress')}" aria-valuemin="0" aria-valuemax="${lines().length}" aria-valuenow="${index}"><span style="width:${index / lines().length * 100}%"></span></div>`;
    paint();
  };
  const fresh = () => { index = total = right = done = keys = time = 0; $('count').textContent = 0; $('speed').textContent = $('acc').textContent = '-'; };
  $('lang').onclick = e => { if (e.target.dataset.v) { lang = e.target.dataset.v; index = 0; tale = null; reset(); } };
  $('kind').onclick = e => { if (e.target.dataset.v) { kind = e.target.dataset.v; index = 0; tale = null; reset(); } };
  $('tales').onclick = e => {
    const b = e.target.closest('button');
    if (b?.dataset.tale) { tale = window.STORIES.find(l => l.id === b.dataset.tale); fresh(); $('msg').textContent = T('한 줄씩 따라 써요.', 'Type one line at a time.'); reset(); $('typed').focus({ preventScroll: true }); $('progress').scrollIntoView({ block: 'start' }); }
  };
  $('progress').onclick = e => { if (e.target.id === 'other') { tale = null; reset(); } };
  $('level').onclick = e => {
    const b = e.target.closest('[data-band]');
    if (!b) return;
    band = b.dataset.band; index = 0; tale = null;
    $('level').innerHTML = bandTabs(band);
    reset();
  };
  const sound = effect;
  const label = () => { const on = store.get('sfx', true); $('sfx').textContent = on ? T('🔊 효과음 켜짐', '🔊 Sounds on') : T('🔇 효과음 꺼짐', '🔇 Sounds off'); $('sfx').setAttribute('aria-pressed', on); };
  $('sfx').onclick = () => { store.set('sfx', !store.get('sfx', true)); label(); sound('good'); };
  label();
  // 휴대폰 자판은 누른 키를 알려주지 않아, 글자가 바뀔 때 소리를 냅니다. 10초 넘게 쉰 시간은 타수에서 뺍니다.
  $('typed').oninput = () => { const now = Date.now(); if (start) start += Math.max(0, now - last - 10000); else start = now; last = now; paint(); sound('key'); };
  $('form').onsubmit = e => {
    e.preventDefault();
    const typed = plainText($('typed').value).trim(), goal = target();
    if (!typed) return;
    const a = typed.normalize('NFD'), b = goal.normalize('NFD'), all = Math.max(a.length, b.length), good = all - misses(a, b);
    total += all; right += good;
    $('acc').textContent = Math.round(right / total * 100) + '%';
    sound(typed === goal ? 'good' : 'bad');
    if (typed !== goal) { record([0, 0, good, all]); $('msg').textContent = T('조금 달라요. 다시 써 볼까요?', 'Not quite. Try again.'); return; }
    const seconds = start ? (Date.now() - start - Math.max(0, Date.now() - last - 10000)) / 1000 : 0, timed = seconds > 0.3;
    if (timed) { keys += strokes(goal); time += seconds; $('speed').textContent = Math.round(tale ? keys / time * 60 : strokes(goal) / seconds * 60); }
    record([timed ? strokes(goal) : 0, timed ? seconds : 0, good, all]);
    $('count').textContent = ++done;
    store.set(typedKey(), store.get(typedKey(), 0) + 1);
    if (store.get(typedKey(), 0) === 5) setTimeout(checkMission, 0);
    $('msg').textContent = T('딩동댕! 잘했어요.', 'Great job!');
    index++;
    if (!tale && index >= lines().length) markDone('type:' + kind);
    if (tale && index >= lines().length) {
      markDone(taleKey(tale.id));
      const l = tale, isNew = addStamp(longId(l), 'typing', l.title);
      $('msg').textContent = `🎉 ${T(`'${l.title}' 끝까지 썼어요!`, `You finished "${l.title}"!`)} ${isNew ? T('도장 1개를 받았어요.', 'You earned a stamp.') : T('도장은 이미 받았어요.', 'You already have this stamp.')}`;
      tale = null; index = 0; $('typed').blur(); reset(); return;
    }
    reset(); $('typed').focus();
  };
  reset();
}

// 수학 놀이: 고르기 화면과 놀이는 열 때만 불러옵니다. 기존 100문제는 #math/quiz 입니다.
async function mathPlay(game, me) {
  const ticket = visitNo;
  app.innerHTML = `<p>${T('불러오는 중…', 'Loading…')}</p>`;
  try {
    const lib = await import('/kids/play.js');
    if (ticket !== visitNo) return;
    if (lib.GAMES.some(g => g.id === game)) leave = lib.open(game, me);
    else lib.menu(me);
  } catch { if (ticket === visitNo) app.innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p><a class="btn on" href="#math/quiz">${T('100문제 풀기', '100 questions')}</a>`; }
}

// 고른 수학 단계는 프로필마다 이번 방문 동안 기억합니다. 프로필 나이는 바뀌지 않습니다.
let mathPick = null;
function math(game) {
  let me = current();
  if (!me) { app.innerHTML = `<h1>${T('수학', 'Math')}</h1><div class="card">${T('나이에 맞는 문제를 내려면 프로필이 필요해요.', 'Make a profile to get questions for your age.')}</div><div class="row"><a href="#profile/new"><button class="on" tabindex="-1">${T('프로필 만들기', 'Make profile')}</button></a></div>`; return; }
  const band = mathPick?.id === me.id ? mathPick.band : myBand();
  if (band !== myBand()) me = { ...me, age: BAND_AGE[band] };
  if (game !== 'quiz') return mathPlay(game, me);
  const key = 'math-' + me.id, recent = store.get(key, []), set = MATH.pick(me.age, [...recent, ...[...doneSet()].filter(k => k.startsWith('math:')).map(k => k.slice(5))]);
  store.set(key, [...recent, ...set.map(q => q.id)].slice(-40));
  let n = 0, right = 0, missed = false;
  const draw = () => {
    const q = set[n];
    app.innerHTML = `<h1>${T('수학', 'Math')} <span class="badge">${T(...BANDS[band])}</span> <span class="badge">${n + 1} / ${set.length}</span></h1>
      ${me.age <= 3 ? `<p>${T('어른과 함께 풀어요.', 'Solve with a grown-up.')}</p>` : ''}
      <div class="card quiz"><div id="ask">${esc(q.q[who])}</div>${q.show ? `<div class="show">${esc(q.show)}</div>` : ''}${listen('id="hear"', T('들려줘', 'Read it to me'))}</div>
      <div class="answers">${q.options.map((o, i) => `<button data-n="${i}">${esc(o[who])}</button>`).join('')}</div><p id="result" role="status"></p>
      <div class="row" style="justify-content:center"><button type="button" id="sfx" aria-pressed="${store.get('sfx', true)}">${store.get('sfx', true) ? T('🔊 소리 켜짐', '🔊 Sounds on') : T('🔇 소리 꺼짐', '🔇 Sounds off')}</button></div>`;
    document.getElementById('sfx').onclick = e => {
      const on = !store.get('sfx', true);
      store.set('sfx', on);
      e.target.textContent = on ? T('🔊 소리 켜짐', '🔊 Sounds on') : T('🔇 소리 꺼짐', '🔇 Sounds off');
      e.target.setAttribute('aria-pressed', on);
      if (on) effect('good'); else hush();
    };
    const ask = () => say(q.q[who].replace('×', T('곱하기', 'times')).replace('÷', T('나누기', 'divided by')).replace('−', T('빼기', 'minus')), who, 0.85);
    document.getElementById('hear').onclick = ask;
    // 어린 나이에는 문제를 자동으로 읽어 줍니다.
    if (me.age <= 5 && store.get('sfx', true)) ask();
    app.querySelector('.answers').onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      const result = document.getElementById('result');
      if (Number(b.dataset.n) !== q.answer) { missed = true; b.classList.add('wrong'); b.disabled = true; effect('bad'); result.textContent = T('✗ 힌트: ', '✗ Hint: ') + q.hint[who]; return; }
      if (!missed) right++;
      missed = false;
      b.classList.add('right');
      markDone('math:' + q.id);
      effect('good');
      app.querySelectorAll('.answers button').forEach(x => x.disabled = true);
      result.textContent = T('정답이에요! 🎉', 'Correct! 🎉');
      timer = setTimeout(() => ++n < set.length ? draw() : finish(), 900);
    };
  };
  const finish = () => {
    // 수학 도장은 하루에 한 번입니다.
    addStamp(`math-${me.id}-${today()}`, 'math');
    app.innerHTML = `<h1>${T('참 잘했어요!', 'Well done!')}</h1><div class="card" style="text-align:center;font-size:calc(var(--h)*24px)">${T(`한 번에 맞힌 문제 ${right} / ${set.length}`, `First try: ${right} / ${set.length}`)}<br>★</div><div class="row" style="justify-content:center"><button id="again" class="on">${T('다시 5문제', '5 more')}</button><a href="#rest"><button tabindex="-1">${T('쉬러 가기', 'Take a break')}</button></a></div>`;
    document.getElementById('again').onclick = () => route();
  };
  draw();
}

// 음악과 미술은 열 때만 불러옵니다.
// 음악 화면 위쪽의 건반·드럼 고르기(piano.js, drum.js 가 함께 씁니다).
const musicTabs = on => `<nav class="mtabs" aria-label="${T('악기', 'Instrument')}"><a href="#music" class="${on === 'piano' ? 'on' : ''}">🎹 ${T('건반', 'Piano')}</a><a href="#music/drum" class="${on === 'drum' ? 'on' : ''}">🥁 ${T('드럼', 'Drums')}</a></nav>`;
async function studio(file) {
  const ticket = visitNo;
  app.innerHTML = `<p>${T('불러오는 중…', 'Loading…')}</p>`;
  try {
    const lib = await import(`/kids/${file}.js`);
    if (ticket === visitNo) leave = lib.open();
  } catch { if (ticket === visitNo) app.innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p>`; }
}

// 휴식: 3D 장면은 이 화면을 열 때만 불러옵니다.
let leave = null;
const MENU = [['dino', '🦖', ['아르의 공룡 나라', "Ar's Dino Land"]], ['princess', '👑', ['엘의 공주 정원', "El's Garden"]], ['robot', '🤖', ['보의 로봇 마을', "Vo's Robot Town"]]];
const CALM = [['sea', '🐠', ['물멍', 'Fish tank'], ['물고기를 보며 쉬어요', 'Rest with the fish']], ['fire', '🔥', ['불멍', 'Campfire'], ['모닥불을 보며 쉬어요', 'Rest by the fire']]];
// 물멍·불멍: 이 화면에서는 배경음악과 눈 쉬기 알림을 멈추고, 나가면 되돌립니다.
async function calmRoom(kind) {
  const ticket = visitNo;
  document.body.dataset.calm = 'on';
  applyMusic();
  let shut = null;
  leave = () => { delete document.body.dataset.calm; shut?.(); };
  app.innerHTML = `<p>${T('불러오는 중…', 'Loading…')}</p>`;
  try {
    const lib = await import('/kids/calm.js');
    if (ticket === visitNo) shut = lib.open(kind);
  } catch { if (ticket === visitNo) app.innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p>`; }
}
async function rest(world) {
  if (CALM.some(m => m[0] === world)) return calmRoom(world);
  if (!MENU.some(m => m[0] === world)) {
    const rested = doneSet(), dim = k => rested.has('rest:' + k) ? 'is-done' : '';
    app.innerHTML = `<h1>${T('어디에서 쉴까요?', 'Where shall we rest?')}</h1><div class="worlds">${CALM.map(([k, icon, name, about]) => `<a href="#rest/${k}" class="${k} ${dim(k)}"><span>${icon}</span><b style="font-weight:400">${T(...name)}<small>${T(...about)} · ${myStamps().some(x => x.id === `calm-${k}-${current()?.id || 'guest'}-${today()}`) ? T('도장 받음 ✓', 'Stamp earned ✓') : T('3분 쉬면 도장 ★', '3 minutes for a stamp ★')}</small></b></a>`).join('')}${MENU.map(([k, icon, name]) => `<a href="#rest/${k}" class="${k} ${dim(k)}"><span>${icon}</span>${T(...name)}</a>`).join('')}</div>`;
    return;
  }
  if (world === 'princess') return dressRoom();
  const info = MENU.find(m => m[0] === world), ticket = ++visitNo;
  app.innerHTML = `<div class="row"><button id="sound" aria-pressed="${store.get('sound', true)}"></button></div>
    <h1>${info[1]} ${T(...info[2])}</h1><div id="scene"><p>${T('불러오는 중…', 'Loading…')}</p></div>
    <p>${T('친구를 콕 눌러 보세요.', 'Tap a friend.')}</p><div class="card" id="talk" hidden role="status"></div><div class="row" id="names" style="justify-content:center"></div>`;
  const $ = i => document.getElementById(i);
  const sound = () => { const on = store.get('sound', true); $('sound').textContent = on ? T('🔊 소리 켜짐', '🔊 Sound on') : T('🔇 소리 꺼짐', '🔇 Sound off'); $('sound').setAttribute('aria-pressed', on); };
  sound();
  $('sound').onclick = () => { store.set('sound', !store.get('sound', true)); hush(); sound(); };
  let lib, view = null;
  try { lib = await import('/kids/rest.js'); } catch { if (ticket === visitNo) $('scene').innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p>`; return; }
  if (ticket !== visitNo) return;
  const actors = lib.WORLDS[world].actors, i18n = who === 'en' ? 1 : 0;
  const talk = i => {
    hush();
    $('talk').hidden = i < 0;
    if (i < 0) return;
    const [, icon, name, words] = actors[i];
    $('talk').innerHTML = `<b>${icon} ${esc(name[i18n])}</b><br>${esc(words[i18n])}`;
    if (store.get('sound', true)) say(words[i18n], who, 0.9, null, world);
  };
  $('names').innerHTML = actors.map((a, i) => `<button data-i="${i}">${a[1]} ${esc(a[2][i18n])}</button>`).join('');
  $('scene').innerHTML = '';
  try { view = lib.start($('scene'), world, talk); }
  catch {
    // 3D를 못 그리는 기기에서는 그림 카드로 보여줍니다.
    $('scene').className = 'flat';
    $('scene').innerHTML = actors.map(a => `<span>${a[1]}</span>`).join('');
  }
  $('names').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (view) { view.select(Number(b.dataset.i)); $('scene').scrollIntoView({ behavior: 'smooth', block: 'start' }); } else talk(Number(b.dataset.i)); };
  const stopRest = restClock(world);
  leave = () => { stopRest(); view?.dispose(); };
}
// 휴식 화면 공통: 10분이면 눈 쉬기 안내, 보이는 동안 3분을 채우면 완료로 셉니다(도장은 주지 않습니다).
function restClock(world) {
  const eyes = setTimeout(() => {
    const d = popup(`<h1>👀 ${T('눈을 쉬어요', 'Rest your eyes')}</h1><p>${T('먼 곳을 20초 동안 바라봐요.', 'Look far away for 20 seconds.')}</p><button type="button" class="on">${T('알겠어요', 'OK')}</button>`, T('쉬는 시간', 'Break time'));
    // 팝업이 넣은 기록을 키즈홈으로 바꿔 이동합니다.
    d.querySelector('button:not(.x)').onclick = () => { d.close(true); location.replace('#home'); };
  }, 600000);
  let watched = 0;
  const watch = setInterval(() => { if (document.visibilityState === 'visible' && ++watched === 180) markDone('rest:' + world); }, 1000);
  return () => { clearTimeout(eyes); clearInterval(watch); };
}
// 엘의 공주 정원(kids/dress.js).
async function dressRoom() {
  const ticket = ++visitNo, stopRest = restClock('princess');
  let shut = null;
  leave = () => { stopRest(); shut?.(); };
  app.innerHTML = `<p>${T('불러오는 중…', 'Loading…')}</p>`;
  try {
    const lib = await import('/kids/dress.js');
    if (ticket === visitNo) shut = lib.open();
  } catch { if (ticket === visitNo) app.innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p>`; }
}
let visitNo = 0;

// 한글 마을(kids/hangul.js).
async function hangul(arg, more) {
  const ticket = ++visitNo;
  let shut = null;
  leave = () => shut?.();
  app.innerHTML = `<p>${T('불러오는 중…', 'Loading…')}</p>`;
  try {
    const lib = await import('/kids/hangul.js');
    if (ticket === visitNo) shut = lib.open(arg, more);
  } catch { if (ticket === visitNo) app.innerHTML = `<p>${T('불러오지 못했어요. 인터넷을 확인해 주세요.', 'Could not load. Check your connection.')}</p>`; }
}
const PAGES = { hangul, home, news: newsList, today: todayPage, preview: previewPage, stories, read, make, words, typing, math, music: arg => studio(arg === 'drum' ? 'drum' : 'piano'), art: () => studio('art'), rest, profile, stamps: album, voice: voicePage };
function route() {
  clearInterval(timer);
  dropMini();
  hush();
  visitNo++;
  leave?.();
  leave = null;
  ARV.closeDialogs();
  // 예전 주소(#news/ko)는 이야기 목록으로 잇습니다.
  if (/^#news\/(ko|en)/.test(location.hash)) history.replaceState(null, '', location.hash.replace('#news', '#stories'));
  const [page, arg, more] = location.hash.slice(1).split('/');
  migrate();
  chrome();
  // 뒤로가기는 방금 있던 곳의 윗 단계로 갑니다.
  const back = document.getElementById('back');
  back.hidden = !PAGES[page] || page === 'home';
  back.href = ['rest', 'typing', 'math', 'music', 'hangul'].includes(page) && arg ? '#' + page : page === 'today' ? '#news' : '#home';
  document.body.classList.toggle('preview', page === 'preview');
  document.body.dataset.page = PAGES[page] ? page : 'home';
  applyMusic(); // 음악 화면에서는 배경음악을 멈춥니다.
  USE.page(PAGES[page] ? page : 'home');
  (PAGES[page] || home)(arg, more);
  stamps();
  scrollTo(0, 0);
  // 프로필 화면을 닫으면 눌렀던 프로필 버튼으로 초점을 돌려줍니다.
  if (lastPage === 'profile' && page !== 'profile') document.getElementById('me').focus({ preventScroll: true });
  lastPage = page;
}
addEventListener('hashchange', () => { moved++; route(); });
document.getElementById('langs').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  who = b.dataset.lang;
  store.set('who', who);
  try { localStorage.setItem('lang', who); } catch {}
  route();
};
(async () => {
  if (undecided) {
    const c = await ARV.country();
    if (c) who = c === 'KR' ? 'ko' : 'en';
  }
  // 처음 온 아이는 프로필부터 고릅니다. 다시 온 아이는 로그인한 것처럼 바로 시작합니다.
  // 오래 보면 쉬라고 알려 줍니다. 시간은 보호자 화면에서 바꿉니다.
  let seen = 0;
  setInterval(() => {
    const minutes = store.get('break', 20);
    if (!minutes || document.body.dataset.calm || document.visibilityState !== 'visible' || document.querySelector('.break') || ++seen < minutes * 60) return;
    seen = 0;
    hush();
    const d = popup(`<h1>👀 ${T('눈을 쉬어요', 'Rest your eyes')}</h1><p>${T('먼 곳을 20초 동안 바라보고 기지개를 켜요.', 'Look far away for 20 seconds and stretch.')}</p><button type="button" class="on">${T('쉬었어요', 'Done')}</button>`, T('쉬는 시간', 'Break time'));
    d.querySelector('button:not(.x)').onclick = () => d.close();
  }, 1000);
  if (location.hash.startsWith('#preview')) return route();
  if (current()) enter(current());
  else if (!location.hash && !ARV.isBot()) { history.replaceState(null, '', '#home'); history.pushState(null, '', '#profile'); }
  route();
  codeStart();
})();

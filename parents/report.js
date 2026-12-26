// 부모님용 첫 화면: 우리 아이 리포트. 이 기기에 있는 아이 기록만 읽어 보여줍니다.
// 진행도는 키즈 화면과 같은 kids/progress.js 로 셉니다. 아래 전역 이름들은 progress.js 가 씁니다.
const EN = document.documentElement.lang === 'en';
const T = (ko, en) => EN ? en : ko;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('kids-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kids-' + k, JSON.stringify(v)); } catch {} }
};
const profiles = () => store.get('profiles', []).filter(p => ARV.KIDS[p.face]);
let picked = store.get('cur', '');
const current = () => profiles().find(p => p.id === picked) || profiles()[0] || null;
const myStamps = () => current() ? store.get('st-' + current().id, []) : [];
const lessons = () => [...window.STORIES, ...window.CONTENT.lessons];
const CALM = [['sea'], ['fire']], MENU = [['dino'], ['princess'], ['robot']];
const newsOpen = () => (current()?.age ?? 6) >= 4;
let newsList = null;
const fetchNews = () => newsList ||= fetch('/api/learn', { signal: AbortSignal.timeout(8000) }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => d.items);

const day = d => d.toLocaleDateString('sv-SE');
const KINDS = [['stories', ['동화', 'Stories'], '#ff8fb8'], ['news', ['뉴스', 'News'], '#19b5c9'], ['math', ['수학', 'Math'], '#5b7cfa'], ['hangul', ['한글', 'Hangul'], '#e5484d'], ['typing', ['타자', 'Typing'], '#2fbf71'], ['music', ['음악', 'Music'], '#f0a500'], ['art', ['그리기', 'Art'], '#9b6bef'], ['rest', ['휴식', 'Rest'], '#7f8db3']];
const name = (p, i) => p.nick || T(`아이 ${i + 1}`, `Child ${i + 1}`);
const kindOf = x => x.type === 'math' || String(x.id).startsWith('math-') ? 'math' : x.type === 'news' || String(x.id).startsWith('news-') ? 'news' : ['typing', 'music', 'art', 'hangul', 'rest', 'mission'].includes(x.type) ? x.type : 'stories';

// 한글 마을에서 자주 틀린 글자 (두 번 이상)
const tricky = id => {
  const list = Object.entries(store.get('hmiss-' + id, {})).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return list.length ? `<p>${T('한글에서 자주 틀려요', 'Tricky in Hangul')}: <b>${list.map(([k]) => esc(k)).join(' · ')}</b></p>` : '';
};
let posts = [], turn = 0;
function render() {
  const list = profiles(), me = current(), box = document.getElementById('report'), mine = ++turn;
  if (!me) {
    box.innerHTML = `<div class="card"><h1>${T('아직 아이 프로필이 없어요', 'No child profile yet')}</h1><p>${T('키즈에서 프로필을 만들면 도장과 진행도가 여기에 보여요. 다른 기기의 기록은 이어하기 코드로 불러올 수 있어요.', 'Make a profile in Kids and stamps and progress appear here. A resume code brings records from another device.')}</p><a class="pill" href="/#profile">${T('프로필 만들기', 'Make a profile')}</a></div>`;
    return;
  }
  const stamps = myStamps(), now = new Date(), monday = new Date(now); monday.setDate(now.getDate() - (now.getDay() + 6) % 7);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return day(d); });
  const week = stamps.filter(x => days.includes(x.date)), learned = new Set(week.map(x => x.date));
  const who = name(me, list.indexOf(me));
  // 이번 주에 도장이 없는 메뉴를 하나 권합니다.
  const did = new Set(week.map(kindOf)), todo = ['art', 'music', 'math', 'stories', 'typing'].find(k => !did.has(k));
  const tip = todo ? KINDS.find(k => k[0] === todo)[1] : null;
  box.innerHTML = `${list.length > 1 ? `<div class="tabs" role="group" aria-label="${T('아이 고르기', 'Choose a child')}">${list.map((p, i) => `<button type="button" data-id="${esc(p.id)}" aria-pressed="${p.id === me.id}">${ARV.kidFace(p.face)}${esc(name(p, i))} · ${T(`${Number(p.age)}살`, `age ${Number(p.age)}`)}</button>`).join('')}</div>` : ''}
    <div class="grid"><div class="col">
      <section class="card"><h1>${T(`이번 주 ${esc(who)}`, `${esc(who)} this week`)}</h1>
        <div class="nums"><div><b>${week.length}</b><span>${T('받은 도장', 'stamps')}</span></div><div><b>${learned.size}${T('일', '')}</b><span>${T('배운 날', 'days learning')}</span></div><div><b>Lv.${Math.floor(stamps.length / 10) + 1}</b><span>${T(`도장 모두 ${stamps.length}개`, `${stamps.length} stamps in all`)}</span></div></div>
        <ul class="week" aria-label="${T('요일별 기록', 'Days this week')}">${days.map((d, i) => `<li class="${learned.has(d) ? 'on' : ''} ${d === day(now) ? 'now' : ''}" aria-label="${T('월화수목금토일'[i], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i])} ${learned.has(d) ? T('배움', 'learned') : T('기록 없음', 'none')}">${T('월화수목금토일'[i], 'MTWTFSS'[i])}</li>`).join('')}</ul>
      </section>
      <section class="card next"><h2>${T('다음에 해볼 것', 'Try next')}</h2>
        <p>${tip ? T(`이번 주에는 ${tip[0]} 도장이 아직 없어요. 오늘 함께 해 보세요.`, `No ${tip[1].toLowerCase()} stamp yet this week. Try it together today.`) : T('이번 주에 골고루 해냈어요. 크게 칭찬해 주세요!', 'A well-rounded week. Praise your child!')}</p>
        ${todo ? `<a class="pill" href="/#${todo}">${T(`${tip[0]} 하러 가기`, `Open ${tip[1].toLowerCase()}`)}</a>` : ''}
      </section>
    </div><div class="col">
      <section class="card"><h2>${T('무엇을 했나요', 'Progress')}</h2><ul class="bars">${KINDS.map(([k, n, c]) => `<li data-kind="${k}" style="--c:${c}"><span>${T(...n)}</span><i><b style="width:0"></b></i><em>…</em></li>`).join('')}</ul>
        ${tricky(me.id)}<p class="fine">${T('이 기기에 있는 기록이에요. 한 것 / 전체 개수입니다.', 'Records on this device: done / total.')}</p></section>
    </div></div>`;
  for (const [k] of KINDS) progressOf(k).catch(() => null).then(p => {
    const row = mine === turn && box.querySelector(`[data-kind="${k}"]`);
    if (!row) return;
    if (!p) return row.remove();
    row.querySelector('b').style.width = (p[1] ? p[0] / p[1] * 100 : 0) + '%';
    row.querySelector('em').textContent = `${p[0]}/${p[1]}`;
  });
}

function notices() {
  const box = document.getElementById('notices');
  box.replaceChildren(...posts.map(p => {
    const card = Object.assign(document.createElement('article'), { className: 'card notice' });
    card.innerHTML = `<h2>📢 ${T('공지', 'Notice')}</h2><time>${new Date(p.time).toLocaleDateString(EN ? 'en-US' : 'ko-KR', { month: 'long', day: 'numeric' })}</time><p></p>`;
    card.querySelector('p').textContent = p.text;
    const survey = ARV.survey(p, EN ? 'en' : 'ko');
    if (survey) card.append(survey);
    return card;
  }));
}
// 예전에 공유한 기사 링크로 들어오면 원문 링크만 보여줍니다.
async function shared() {
  const params = new URLSearchParams(location.search), key = ['id', 'd'].find(k => params.has(k));
  if (!key) return;
  try {
    const r = await fetch(`/api/article?json=1&${key}=${encodeURIComponent(params.get(key))}`);
    if (!r.ok) return;
    const n = await r.json();
    if (!/^https?:\/\//.test(n.link)) return;
    document.getElementById('shared').innerHTML = `<section class="card"><h2>${T('공유받은 기사', 'Shared story')}</h2><p>${esc(n.title)}</p><a class="pill" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${T('원문 보기', 'Read the original')} ↗</a></section>`;
  } catch {}
}

(async () => {
  // 직접 고른 언어가 없으면 접속 국가를 따릅니다.
  const params = new URLSearchParams(location.search);
  let chosen = '';
  try {
    if (params.get('lang') === 'ko') localStorage.setItem('lang', 'ko');
    chosen = localStorage.getItem('lang') || '';
  } catch {}
  if (!ARV.isBot() && !params.has('id') && !params.has('d')) {
    if (!EN && chosen === 'en') return location.replace('/parents/en/');
    if (!chosen) {
      const c = await ARV.country();
      if (c && (c === 'KR') === EN) return location.replace(EN ? '/parents/' : '/parents/en/');
    }
  }
  document.getElementById('lang').onclick = () => {
    try { localStorage.setItem('lang', EN ? 'ko' : 'en'); } catch {}
    location.href = EN ? '/parents/?lang=ko' : '/parents/en/';
  };
  document.getElementById('report').addEventListener('click', e => {
    const b = e.target.closest('[data-id]');
    if (!b) return;
    picked = b.dataset.id;
    render();
    document.querySelector(`[data-id="${CSS.escape(picked)}"]`)?.focus({ preventScroll: true });
  });
  render();
  shared();
  const me = current();
  if (me) ARV.log({ kind: 'adult', face: me.face, p: 1 }, 'adult');
  // 방문자는 브라우저마다 하루 한 번만 셉니다.
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  try {
    if (localStorage.getItem('visited') !== today) fetch('/api/stats?type=visits', { method: 'POST', keepalive: true }).then(r => { if (r.ok) localStorage.setItem('visited', today); }).catch(() => {});
  } catch {}
  try { posts = (await (await fetch('/api/notice', { signal: AbortSignal.timeout(4000) })).json()).posts || []; notices(); } catch {}
})();

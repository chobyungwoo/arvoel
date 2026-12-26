// 키즈 뉴스 관리: 초안·예약·게시 목록과 7단계 글쓰기. AI를 부르지 않고, 외부에서 만든 글을 붙여 넣습니다(admin-paste.js).
(() => {
const P = window.ArvPaste;
const TOPICS = ['우주', '과학', '동물·자연', '발명', '문화', '스포츠'];
const el = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const BANDS = [['ko', 'B', '한글 5~7살 (3~4문장)'], ['ko', 'C', '한글 8~10살 (6~8문장)'], ['en', 'B', 'English 5~7 (3~4)'], ['en', 'C', 'English 8~10 (6~8)']];
const MAX = 100, LOW = 7, DAY = 86400e3, DRAFT_KEY = 'admin-draft';
let list = [], editing = null, current = '', busy = false, filling = false, undoIds = [], tab = 'draft', dirty = false, seen = false, copied = false;
const picked = new Set(), finder = {};

// 원문과 다른 숫자·이름, 긴 문장, 어려운 낱말을 알려 줍니다. 참고용이며 사람이 다시 봐야 합니다.
const nums = s => (String(s).match(/\d[\d,.]*/g) || []).map(x => x.replace(/,/g, '').replace(/\.+$/, ''));
const MONTHS = /\b(January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/g;
const HARD_KO = /추진|구축|확대|지원|협력|기반|활성화|도모|제고|방안|정책|사업|관계자|실시|개최|선정|분야|역량|체계/g;
function warnings(n) {
  const source = `${n.original.title} ${P.source(n.original.body)}`, have = new Set(nums(source)), low = source.toLowerCase(), out = [];
  for (const [lang, band, name] of BANDS) {
    const l = n[lang]?.[band];
    if (!l) continue;
    const all = [n[lang].title, ...l.s, ...l.w.map(w => w[1]), ...l.q.flatMap(q => [q.q, ...q.o])].join(' ');
    const lost = [...new Set(nums([n[lang].title, ...l.s].join(' ')).filter(x => !have.has(x)))];
    if (lost.length) out.push(`${name}: 원문에 없는 숫자 ${lost.join(', ')}`);
    if (lang === 'en') {
      const dates = [...new Set((all.match(MONTHS) || []).filter(m => !source.includes(m) && !source.includes(m.slice(0, 3) + '.') && !source.includes(m.slice(0, 3) + ' ')))];
      if (dates.length) out.push(`${name}: 원문에 없는 날짜 낱말 ${dates.join(', ')}`);
      const names = [...new Set(l.s.flatMap(s => s.split(/\s+/).slice(1)).map(w => w.replace(/[^\p{L}]/gu, '')).filter(w => /^\p{Lu}/u.test(w) && w !== 'I' && !low.includes(w.toLowerCase()) && !new RegExp(MONTHS.source).test(w)))];
      if (names.length) out.push(`${name}: 원문에 없는 이름 ${names.join(', ')}`);
    }
    const limit = lang === 'ko' ? (band === 'B' ? 35 : 55) : (band === 'B' ? 12 : 18);
    const long = l.s.filter(s => (lang === 'ko' ? s.length : s.split(/\s+/).length) > limit);
    if (long.length) out.push(`${name}: 긴 문장 ${long.length}개 — ${long[0]}`);
    const hard = lang === 'ko' ? [...new Set(l.s.join(' ').match(HARD_KO) || [])] : [...new Set(l.s.join(' ').match(/\b[A-Za-z]{11,}\b/g) || [])];
    if (hard.length) out.push(`${name}: 어려운 낱말 ${hard.join(', ')}`);
  }
  return out;
}

const empty = () => ({ topic: '과학', source: '', license: '', url: '', date: '', original: { title: '', body: '' }, ko: { title: '', B: { s: [], w: [], q: [] }, C: { s: [], w: [], q: [] } }, en: { title: '', B: { s: [], w: [], q: [] }, C: { s: [], w: [], q: [] } } });
const lines = v => v.split('\n').map(s => s.trim()).filter(Boolean);
function collect() {
  const v = id => el(id).value.trim(), n = { topic: v('nTopic'), source: v('nSource'), license: v('nLicense'), url: v('nUrl'), date: v('nDate'), original: { title: v('nOtitle'), body: v('nObody') }, ko: { title: v('nTko') }, en: { title: v('nTen') } };
  for (const [lang, band] of BANDS) {
    const k = lang + band;
    n[lang][band] = {
      s: lines(el(k + 's').value),
      w: lines(el(k + 'w').value).map(x => { const [w, ...m] = x.split('|'); return [w.trim(), m.join('|').trim()]; }),
      q: lines(el(k + 'q').value).map(x => { const p = x.split('|').map(s => s.trim()); return { q: p[0], o: p.slice(1, 4), a: Number(p[4]) - 1 }; })
    };
  }
  return n;
}
function fill(n) {
  el('nTopic').value = n.topic; el('nSource').value = n.source; el('nLicense').value = n.license; el('nUrl').value = n.url; el('nDate').value = n.date || '';
  el('nOtitle').value = n.original.title; el('nObody').value = n.original.body; el('nTko').value = n.ko.title; el('nTen').value = n.en.title;
  for (const [lang, band] of BANDS) {
    const k = lang + band, l = n[lang][band];
    el(k + 's').value = l.s.join('\n');
    el(k + 'w').value = l.w.map(w => w.join(' | ')).join('\n');
    el(k + 'q').value = l.q.map(q => [q.q, ...q.o, q.a + 1].join(' | ')).join('\n');
  }
  check();
}
const HOST = /(^|\.)(korea\.kr|nasa\.gov|noaa\.gov|nps\.gov|fws\.gov)$/;
const hostOk = url => { try { const u = new URL(url); return /^https?:$/.test(u.protocol) && HOST.test(u.hostname); } catch { return false; } };
// 단계마다 빠진 것: [칸 id, 설명]
function missing(n = collect()) {
  const need = (ok, id, text) => ok ? [] : [[id, text]];
  return {
    1: [...need(hostOk(n.url), 'nUrl', '원문 주소를 적어 주세요 (허용된 기관만)'), ...need(n.source, 'nSource', '출처를 적어 주세요'), ...need(n.license, 'nLicense', '이용 조건을 적어 주세요'), ...need(n.date, 'nDate', '원문 날짜를 적어 주세요'), ...need(n.original.title, 'nOtitle', '원문 제목을 적어 주세요'), ...need(P.source(n.original.body), 'nObody', '원문 본문을 붙여 주세요')],
    3: P.textProblems(n).map(x => [x.at[0] === 'T' ? 'n' + x.at : x.at, x.text]),
    4: (byId(editing)?.problems || []).filter(x => x.startsWith('사진')).map(x => ['nPhoto', x]),
    5: need(el('nChecked').checked, 'nChecked', '원문과 대조하고 확인란에 표시해 주세요')
  };
}
function check() {
  const n = collect(), w = warnings(n), m = missing(n), text = !m[3].length;
  el('nWarn').innerHTML = w.length ? `<b>확인할 것 ${w.length}개</b>${w.map(x => `<p>⚠️ ${esc(x)}</p>`).join('')}` : '<p>자동 점검에서 걸린 것은 없습니다. 원문과 직접 대조해 주세요.</p>';
  el('nCompare').innerHTML = `<div><h4>원문</h4><p>${link(n.url, '원문 페이지 열기')}</p><b>${esc(n.original.title)}</b><p class="orig">${esc(n.original.body)}</p></div><div><h4>아이용 글</h4>${['ko', 'en'].map(l => `<b>${esc(n[l].title)}</b>${BANDS.filter(b => b[0] === l).map(([, b, name]) => levelView(n[l][b], name)).join('')}`).join('')}</div>`;
  const photo = byId(editing)?.photo, done = { 1: !m[1].length, 2: copied || text, 3: text, 4: !m[4].length && !!photo, 5: !m[5].length, 6: seen, 7: !!editing && !isDraft(byId(editing) || { status: '' }) };
  const now = [1, 3, 5].find(k => m[k].length) || 7, todo = [1, 3, 4, 5].flatMap(k => m[k].map(x => [k, ...x]));
  el('nSteps').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(k => `<button type="button" data-step="${k}" class="${done[k] ? 'done' : ''}${k === now ? ' now' : ''}" ${k === now ? 'aria-current="step"' : ''}>${done[k] ? '✓' : k} ${P.GUIDE[k][0]}</button>`).join('');
  el('nTodo').innerHTML = todo.length ? `<b>아직 할 일 ${todo.length}개</b> ${todo.slice(0, 3).map(([k, id, text]) => `<button type="button" class="linkish" data-goto="${id}">${k}. ${esc(text)}</button>`).join('')}` : '✅ 게시할 준비가 됐습니다.';
  return todo;
}
function goTo(id) {
  const node = el(id);
  if (!node) return;
  for (let d = node.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  node.scrollIntoView({ block: 'center' });
  node.focus?.({ preventScroll: true });
}

const when = t => new Date(t).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' });
const local = t => new Date(t - new Date(t).getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
const kind = n => n.status !== 'published' ? 'draft' : n.publishAt > Date.now() ? 'plan' : 'live';
const state = n => ({ draft: '초안', plan: `예약 ${when(n.publishAt)}`, live: '게시 중' })[kind(n)];
// 꼭 고칠 것: 게시를 막는 이유, 원문에 없는 숫자·이름·날짜, 사진 경고. 참고: 긴 문장·어려운 낱말·자동 처리 안내.
function checks(n) {
  // 써 둔 초안은 원문 칸에 짧은 메모만 있어 숫자·이름 비교가 자주 어긋납니다. 이때만 참고로 보여 줍니다.
  const memo = n.original.body.startsWith('[확인용 사실 메모'), auto = warnings(n), soft = x => memo || /긴 문장|어려운 낱말/.test(x);
  return {
    must: [...(n.problems || []), ...(n.photo?.warnings || []).map(x => `사진: ${x}`), ...auto.filter(x => !soft(x))],
    note: [...(memo && auto.length ? ['원문 칸에 짧은 메모만 있어 숫자·이름은 자동으로 확인하지 못합니다. 원문 링크를 열어 대조하세요.'] : []), ...auto.filter(soft), ...(n.photoNote ? [`사진: ${n.photoNote}`] : []), ...(n.photo?.autoCredit ? [`사진 저작자를 원문에서 찾지 못해 "${n.photo.credit}"(으)로 자동 입력했어요.`] : [])]
  };
}
const isDraft = n => n.status !== 'published';
const clean = n => isDraft(n) && !checks(n).must.length;
const byId = id => list.find(n => n.id === id);
const title = n => n.ko.title || n.original.title || '(제목 없음)';
const link = (url, label) => /^https?:\/\//.test(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '';
const small = u => /nasa\.gov\/wp-content\//.test(u) ? u.split('?')[0] + '?w=600' : u;
const msg = text => { el('newsMsg').textContent = text; };

const levelView = (l, name) => `<h5>${name}</h5><ol>${l.s.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
  <p><b>낱말</b> ${l.w.map(w => `${esc(w[0])} (${esc(w[1])})`).join(' · ')}</p>
  ${l.q.map(q => `<p><b>퀴즈</b> ${esc(q.q)}<br>${q.o.map((o, i) => i === q.a ? `<mark>✔ ${esc(o)}</mark>` : esc(o)).join(' / ')}</p>`).join('')}`;


// ── 사진: 파일은 올리지 않고 주소만 저장합니다. 허용한 곳은 api/_photos.js 의 PHOTO_HOST 와 같습니다.
const PHOTO_HOST = /^(([a-z0-9-]+\.)*(nasa|noaa|nps|fws)\.gov|d2pn8kiwq2w21t\.cloudfront\.net|([a-z0-9-]+\.)*korea\.kr)$/;
const photoHost = url => { try { const u = new URL(url); return u.protocol === 'https:' && !u.port && PHOTO_HOST.test(u.hostname) ? u.hostname : ''; } catch { return ''; } };
const HOW = '<br>컴퓨터: 사진에서 오른쪽 클릭 → “이미지 주소 복사”<br>휴대폰: 사진을 길게 누르기 → “새 탭에서 이미지 열기” → 주소창의 주소 복사';
const FIELDS = [['credit', '저작자 (사진 아래 Credit에 적힌 그대로)'], ['license', '이용 조건'], ['page', '사진이 있던 페이지 주소'], ['altKo', '사진 설명 (한글)'], ['altEn', '사진 설명 (English)']];
function photoView(n, key) {
  const p = n.photo, f = finder[key];
  return `<div class="media" data-photo="${esc(key)}">
    ${p ? `<figure><img src="${esc(small(p.url))}" alt="${esc(p.altKo || '')}" loading="lazy" referrerpolicy="no-referrer"><figcaption>사진: ${esc(p.credit || '(저작자 표시 없음)')}${p.autoCredit ? ' <em>자동 입력</em>' : ''}<br>${link(p.page, '사진이 있는 페이지')}</figcaption></figure>` : '<p class="nophoto">사진 없음<br><small>아이 화면에는 아르볼 그림이 나옵니다.</small></p>'}
    <div class="tools"><button type="button" data-act="popen">${p ? '사진 바꾸기·정보 고치기' : '사진 주소 넣기'}</button>${p ? '<button type="button" data-act="premove" class="grey">사진 빼기</button>' : ''}</div>
    ${f ? `<div class="finder">
      <label>사진 주소<input data-f="url" type="url" inputmode="url" placeholder="https://… .jpg" value="${esc(f.v.url)}"></label>
      <p class="hint">쓸 수 있는 곳: nasa.gov · noaa.gov · nps.gov · fws.gov · korea.kr(공공누리 1유형)</p>
      <div data-f="state" role="status"></div>
      ${FIELDS.map(([k, name]) => `<label>${name}<input data-f="${k}" value="${esc(f.v[k])}"></label>`).join('')}
      <button type="button" data-act="palt" class="grey">사진 설명용 AI 문장 복사</button><textarea data-f="alt" rows="2" aria-label="AI가 쓴 사진 설명 붙여 넣기" placeholder="AI가 쓴 사진 설명을 여기에 붙여 넣으면 두 칸이 채워집니다"></textarea><textarea data-f="out" rows="4" readonly hidden aria-label="복사할 문장"></textarea>
      <label class="check"><input type="checkbox" data-f="ok"> 사진이 있던 페이지에서 이용 허락과 저작자를 확인했어요</label>
      <div class="tools"><button type="button" data-act="psave">사진 저장</button><button type="button" data-act="pclose" class="grey">닫기</button></div>
      <details ${f.items ? 'open' : ''}><summary>기관 사진에서 고르기 <small class="free">AI 사용 안 함</small></summary>
      <div class="find"><input data-f="query" aria-label="NASA 이미지 검색어 (영어)" placeholder="검색어 (영어)" value="${esc(f.query)}"><button type="button" data-act="pfind">찾기</button></div>
      ${(f.notes || []).map(x => `<p class="hint">${esc(x)}</p>`).join('')}
      <div class="grid">${(f.items || []).map((c, i) => `<div><img src="${esc(c.thumb)}" alt="${esc(c.title || '사진 후보')}" loading="lazy" referrerpolicy="no-referrer"><small><b>${esc(c.from)}</b><br>${esc(c.title)}<br>저작자: ${esc(c.credit || '표시 없음')}</small>${c.warnings.map(x => `<small class="warnline">⚠️ ${esc(x)}</small>`).join('')}<p>${link(c.page, '출처 확인')}</p><button type="button" data-act="ppick" data-i="${i}">위 칸에 채우기</button></div>`).join('')}</div></details></div>` : ''}
  </div>`;
}
const target = key => key === 'new' ? { ...collect(), photo: null } : byId(key);
const paint = key => { if (el('nEditor').hidden) redraw(key); else drawPhoto(); };
function drawPhoto() {
  const key = editing || 'new', n = target(key);
  el('nPhoto').innerHTML = photoView({ ...n, photo: byId(editing)?.photo }, key);
  if (finder[key]?.v.url) testPhoto(el('nPhoto').firstElementChild);
  check();
}
const readPhoto = box => { const f = finder[box.dataset.photo]; for (const k of ['url', ...FIELDS.map(x => x[0])]) f.v[k] = box.querySelector(`[data-f=${k}]`).value.trim(); f.query = box.querySelector('[data-f=query]').value; return f; };
// 주소를 넣자마자 열리는지 보여 줍니다. 허용하지 않은 곳은 불러오지도 않습니다.
function testPhoto(box) {
  const input = box.querySelector('[data-f=url]'), out = box.querySelector('[data-f=state]'), url = input.value.trim(), license = box.querySelector('[data-f=license]');
  if (!url) return out.replaceChildren();
  const host = photoHost(url);
  if (!host) return out.innerHTML = `<p class="bad">${/^https:\/\//.test(url) ? '이 사이트의 사진은 쓸 수 없습니다. 이용 허락을 확인할 수 있는 위의 기관만 됩니다.' : '주소는 https:// 로 시작해야 합니다. 전체 주소를 붙여 넣어 주세요.'}</p>`;
  if (!license.value) license.value = /nasa|cloudfront/.test(host) ? 'NASA 이용 지침 (로고·후원 표시 금지)' : /korea/.test(host) ? '공공누리 1유형 (사진마다 확인)' : '미국 정부 저작물 (따로 표시된 자료 제외)';
  out.innerHTML = '<p>사진을 여는 중…</p>';
  const img = new Image();
  const mine = () => out.isConnected && input.value.trim() === url;
  img.referrerPolicy = 'no-referrer'; img.alt = '사진 미리보기';
  img.onload = () => { if (mine()) { out.innerHTML = `<p class="good">✓ 사진이 열립니다. (${img.naturalWidth}×${img.naturalHeight})</p>`; out.prepend(img); } };
  img.onerror = () => { if (mine()) out.innerHTML = `<p class="bad">사진이 열리지 않습니다. 사진이 아니라 웹페이지 주소일 수 있어요.${HOW}</p>`; };
  img.src = small(url);
}
async function savePhoto(key, photo, done) {
  let id = key;
  if (key === 'new') { if (!await save()) return; id = editing; }
  if (!await api({ action: 'newsPhoto', id, photo, checked: true })) return;
  delete finder[id];
  paint(id);
  msg(done);
}
async function photoAct(name, key, data, box) {
  const n = target(key);
  if (name === 'popen') { const p = n.photo || {}; finder[key] = { v: { url: '', credit: '', license: '', page: '', altKo: '', altEn: '', ...p }, query: searchWords(n) }; paint(key); if (p.url) testPhoto(document.querySelector(`[data-photo="${CSS.escape(key)}"]`)); return; }
  if (name === 'pclose') { delete finder[key]; return paint(key); }
  if (name === 'premove') return confirm('사진을 뺄까요? 아이 화면에는 아르볼 그림이 나옵니다.') && savePhoto(key, null, '사진을 뺐습니다.');
  const f = readPhoto(box);
  if (name === 'palt') return P.copy(P.KINDS.alt[1](n), box.querySelector('[data-f=out]'), msg);
  if (name === 'pfind') {
    const d = await api({ action: 'newsPhotos', url: n.url, query: f.query });
    if (!d || !finder[key]) return;
    Object.assign(f, d.photos);
    paint(key);
    return msg(`사진 후보 ${d.photos.items.length}개를 찾았습니다.`);
  }
  if (name === 'ppick') {
    const c = f.items[data.i];
    f.v = { ...f.v, url: c.url, credit: c.credit || '', license: c.license, page: c.page, title: c.title, caption: c.caption, altKo: `${n.ko.title || n.original.title} 관련 사진`, altEn: c.title || `Photo for ${n.en.title}` };
    paint(key);
    const node = document.querySelector(`[data-photo="${CSS.escape(key)}"]`);
    testPhoto(node); node.querySelector('[data-f=url]').scrollIntoView({ block: 'center' });
    return msg('칸을 채웠습니다. 출처 페이지를 확인하고 저장하세요.');
  }
  if (name === 'psave') {
    if (!photoHost(f.v.url)) return msg('사진 주소를 확인해 주세요. 허용된 기관의 https 주소만 됩니다.');
    const lost = FIELDS.find(([k]) => !f.v[k]);
    if (lost) { box.querySelector(`[data-f=${lost[0]}]`).focus(); return msg(`사진의 “${lost[1]}” 칸을 채워 주세요.`); }
    if (!box.querySelector('[data-f=ok]').checked) return msg('이용 허락과 저작자를 확인하고 표시해 주세요.');
    const { auto, autoCredit, warnings: w, ...photo } = f.v;
    await savePhoto(key, photo, '사진을 저장했습니다.');
  }
}

// ── 글 목록
function cardView(n) {
  const c = checks(n), id = esc(n.id), k = kind(n);
  const alerts = (items, type, name) => items.length ? `<div class="alerts ${type}"><b>${name} ${items.length}</b>${items.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : '';
  const body = `<div class="body">${photoView(n, n.id)}<div class="texts">${['ko', 'en'].map(lang => `<div>${BANDS.filter(b => b[0] === lang).map(([, band, name]) => levelView(n[lang][band], name)).join('')}</div>`).join('')}</div></div>
    <details class="memo"><summary>원문 메모</summary><p><b>${esc(n.original.title)}</b></p><p class="orig">${esc(n.original.body)}</p><p class="hint">${esc(n.license)}</p></details>`;
  return `<article class="ncard ${picked.has(n.id) ? 'on' : ''}" data-id="${id}" tabindex="0" aria-label="${esc(title(n))}">
    <header><label class="pickline"><input type="checkbox" data-pickid="${id}" ${picked.has(n.id) ? 'checked' : ''}><span><b>${esc(title(n))}</b><small>${esc(n.en.title)}</small></span></label>
      <p class="meta"><em class="${k}">${esc(state(n))}</em> ${esc(n.topic)} · 원문 날짜 ${esc(n.date || '없음')} · ${esc(n.source)} · ${link(n.url, '원문 링크')}</p></header>
    ${k === 'plan' ? `<div class="tools move"><input type="datetime-local" data-when aria-label="예약 날짜" value="${local(n.publishAt)}"><button type="button" data-act="move">날짜 바꾸기</button></div>` : ''}
    ${alerts(c.must, 'must', '⚠️ 꼭 고칠 것')}${alerts(c.note, 'note', '참고')}
    ${k === 'draft' ? body : `<details class="more" ${finder[n.id] ? 'open' : ''}><summary>글과 사진 보기</summary>${body}</details>`}
    <div class="tools"><button type="button" data-act="edit">글 수정</button>${k === 'draft' ? '' : `<button type="button" data-act="off" class="grey">${k === 'plan' ? '예약 취소' : '게시 취소'}</button>`}${k === 'live' ? '<button type="button" data-act="insta" class="grey">인스타 만들기</button>' : ''}<button type="button" data-act="del" class="red">삭제</button></div>
  </article>`;
}

const plans = () => list.filter(n => kind(n) === 'plan').sort((a, b) => a.publishAt - b.publishAt);
const shown = () => tab === 'plan' ? plans() : tab === 'live' ? list.filter(n => kind(n) === 'live').sort((a, b) => b.publishAt - a.publishAt) : list.filter(isDraft);
const cardEl = id => el('nCards').querySelector(`[data-id="${CSS.escape(id)}"]`);
const NONE = { draft: '초안이 없습니다. 위의 버튼으로 초안을 불러오거나 새 글을 쓰세요.', plan: '예약한 글이 없습니다. 초안을 고르고 “하루씩 예약”을 누르세요.', live: '게시 중인 글이 없습니다.' };
function draw() {
  el('nCards').innerHTML = shown().map(cardView).join('') || `<p class="hint">${NONE[tab]}</p>`;
  bar();
}
// 한 카드만 다시 그려 화면 위치가 흔들리지 않게 합니다.
function redraw(id) {
  const node = cardEl(id), n = byId(id);
  if (!node || !n || kind(n) !== tab) return draw();
  const box = document.createElement('div'), open = node.querySelector('.more')?.open;
  box.innerHTML = cardView(n);
  if (open) box.querySelector('.more').open = true;
  node.replaceWith(box.firstElementChild);
  bar();
}
function bar() {
  const editor = !el('nEditor').hidden, drafts = [...picked].filter(id => byId(id) && isDraft(byId(id))).length, plan = plans();
  el('batchBar').hidden = editor;
  el('editBar').hidden = !editor;
  el('nTabs').innerHTML = [['draft', '초안'], ['plan', '예약'], ['live', '게시 중']].map(([k, name]) => `<button type="button" data-tab="${k}" aria-pressed="${k === tab}">${name} ${list.filter(n => kind(n) === k).length}</button>`).join('');
  el('nRoom').innerHTML = `보관 ${list.length}/${MAX}편${list.length >= MAX - 10 ? ' <b class="bad">⚠️ 곧 가득 찹니다. 지난 글을 정리해 주세요.</b>' : ''}${plan.length ? ` · 마지막 예약 ${when(plan.at(-1).publishAt)}` : ''}`;
  el('nLow').hidden = plan.length > LOW;
  el('nLow').textContent = `📝 새 글이 필요해요. 남은 예약이 ${plan.length}편입니다.`;
  el('nSelected').textContent = `${picked.size}개 선택`;
  el('nMany').textContent = `지금 게시${drafts ? ` (${drafts})` : ''}`;
  el('nPlan').textContent = `하루씩 예약${drafts ? ` (${drafts})` : ''}`;
  el('nUndo').hidden = !undoIds.length;
  // 고른 글이 있을 때만 게시·예약 줄을 보여 화면을 덜 가립니다.
  el('nGo').hidden = !drafts;
  el('nNone').hidden = el('nManyDel').hidden = !picked.size;
  // 마지막 예약 다음 날, 없으면 내일 아침 7시부터
  if (!el('nStart').value) { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(7, 0, 0, 0); el('nStart').value = local(plan.length ? plan.at(-1).publishAt + DAY : d.getTime()); }
}

async function api(body) {
  if (busy) { msg('앞의 작업을 처리 중이에요. 잠시만요.'); return null; }
  busy = true;
  if (!filling) msg('처리 중…');
  const r = await window.adminCall(body);
  busy = false;
  if (!r.ok) msg(r.data.error);
  else if (!filling) msg('');
  if (r.ok && r.data.news) {
    list = r.data.news;
    for (const id of picked) if (!byId(id)) picked.delete(id);
  }
  return r.ok ? r.data : null;
}
// 초안의 사진·저작자·설명·날짜를 원문에서 채웁니다. 한 번에 한 글씩 처리합니다.
async function fill_(ids) {
  if (!ids.length || filling) return 0;
  filling = true;
  let done = 0, got = 0;
  for (const id of ids) {
    msg(`원문에서 사진을 찾는 중… ${++done}/${ids.length}`);
    if (!await api({ action: 'newsAutofill', id })) break;
    if (byId(id)?.photo) got++;
    if (el('nEditor').hidden) redraw(id);
  }
  filling = false;
  msg(`사진 ${got}장을 채웠습니다.${ids.length > got ? ` ${ids.length - got}개 글은 카드의 ‘참고’를 확인해 주세요.` : ''}`);
  return got;
}
const locked = () => { if (filling) msg('사진을 채우는 중이에요. 끝나면 눌러 주세요.'); return filling; };


// ── 쓰던 글은 이 기기에만 잠시 저장합니다. 비밀번호는 저장하지 않습니다.
let timer = 0;
const keep = () => { dirty = true; clearTimeout(timer); timer = setTimeout(() => { if (dirty) try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ id: editing, t: Date.now(), item: collect() })); } catch {} }, 600); };
const forget = () => { dirty = false; clearTimeout(timer); try { localStorage.removeItem(DRAFT_KEY); } catch {} el('nKept').hidden = true; };
function offer() {
  let k = null;
  try { k = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch {}
  el('nKept').hidden = !k?.item;
  if (!k?.item) return;
  el('nKept').innerHTML = `✏️ 저장하지 않은 글이 있어요: <b>${esc(k.item.ko?.title || k.item.original?.title || '제목 없음')}</b> (${when(k.t)}) <span class="tools"><button type="button" id="nResume">이어 쓰기</button><button type="button" id="nDrop" class="grey">버리기</button></span>`;
  el('nResume').onclick = () => { edit({ ...k.item, id: byId(k.id) ? k.id : null }); keep(); };
  el('nDrop').onclick = () => { if (confirm('쓰던 글을 버릴까요?')) forget(); };
}
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });

function edit(n) {
  editing = n.id || null;
  dirty = seen = copied = false;
  delete finder.new;
  const old = byId(editing);
  el('nEditor').hidden = false;
  el('nList').hidden = true;
  el('nPaste').value = '';
  el('nPasted').innerHTML = '';
  el('nPreviewBox').hidden = true;
  el('nChecked').checked = false;
  el('nWhen').value = old && kind(old) === 'plan' ? local(old.publishAt) : '';
  el('nLiveNote').hidden = !old || isDraft(old);
  msg('');
  fill(n);
  drawPhoto();
  bar();
  el('nEditor').scrollIntoView({ block: 'start' });
}
function closeEditor() {
  el('nEditor').hidden = true;
  el('nList').hidden = false;
  const n = byId(editing);
  if (n) tab = kind(n);
  draw();
  offer();
  if (n) cardEl(editing)?.scrollIntoView({ block: 'start' });
}
async function save() {
  const box = el('nPhoto').querySelector('.media'), typed = finder[editing || 'new'] && box?.querySelector('.finder') ? readPhoto(box) : null;
  const d = await api({ action: 'newsSave', id: editing, item: collect() });
  if (!d) return null;
  // 새 글은 저장하면서 번호가 생기므로 쓰던 사진 칸도 그 번호로 옮깁니다.
  const fresh = !editing;
  editing = d.saved;
  if (fresh) { delete finder.new; if (typed) finder[editing] = typed; drawPhoto(); }
  picked.delete(d.saved);
  forget();
  el('nLiveNote').hidden = true;
  check();
  msg(d.problems.length ? `초안으로 저장했습니다. 게시 전에 고칠 것: ${d.problems[0]}` : '초안으로 저장했습니다.');
  return d;
}
async function publishOne(plan) {
  const todo = check(), at = el('nWhen').value ? new Date(el('nWhen').value).getTime() : 0;
  if (todo.length) { goTo(todo[0][1]); return msg(`아직 할 일: ${todo[0][2]}`); }
  if (plan && !(at > Date.now())) { goTo('nWhen'); return msg('예약할 날짜를 지금보다 뒤로 골라 주세요.'); }
  if (!plan && !confirm('지금 바로 게시할까요? 아이 화면에 바로 나갑니다.')) return;
  if (!await save()) return;
  if (!await api({ action: 'newsPublish', id: editing, checked: true, publishAt: plan ? at : 0 })) return;
  undoIds = [editing];
  closeEditor();
  msg(plan ? `${when(at)}에 나가도록 예약했습니다.` : '게시했습니다. 1~2분 안에 아이 화면에 나옵니다.');
}
const searchWords = n => n.original.title.replace(/\bNASA(['’]s)?\b/g, '').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(the|and|for|from|with|first|releases|images|image|photos|snaps|spots|nancy|grace|mission|becomes|completes|makes|history|helping|its|new)$/i.test(w)).slice(0, 3).join(' ');
async function act(name, id, data, node) {
  const n = byId(id);
  if (!n || locked()) return;
  if (name[0] === 'p') return photoAct(name, id, data, node.querySelector('.media'));
  if (name === 'edit') edit(n);
  else if (name === 'insta') window.adminTab?.('insta', id);
  else if (name === 'move') {
    const at = new Date(node.querySelector('[data-when]').value).getTime();
    if (!(at > Date.now())) return msg('지금보다 뒤의 날짜를 골라 주세요.');
    if (await api({ action: 'newsMove', id, publishAt: at })) { draw(); cardEl(id)?.scrollIntoView({ block: 'center' }); msg(`${when(at)}로 바꿨습니다.`); }
  }
  else if (name === 'off') { const p = kind(n) === 'plan'; if (confirm(p ? '예약을 취소하고 초안으로 돌릴까요?' : '게시를 취소할까요?') && await api({ action: 'newsUnpublish', id })) { draw(); msg(p ? '예약을 취소했습니다. 초안 칸에 있습니다.' : '게시를 취소했습니다.'); } }
  else if (name === 'del' && confirm(`“${title(n)}” 글을 삭제할까요? 되돌릴 수 없습니다.`)) { if (await api({ action: 'newsDelete', id })) { draw(); msg('삭제했습니다.'); } }
}

async function publishMany(plan) {
  if (locked()) return;
  const items = list.filter(n => picked.has(n.id) && isDraft(n));
  if (!items.length) return msg('게시할 초안을 체크해 주세요.');
  const start = new Date(el('nStart').value).getTime(), perDay = plan ? Number(el('nPerDay').value) : 0;
  if (plan && !(start > Date.now())) return msg('예약 시작 시각을 지금보다 뒤로 골라 주세요.');
  if (plan && !(perDay >= 1)) return msg('하루 게시 수는 1 이상이어야 합니다.');
  const names = items.map(n => `• ${title(n)}${checks(n).must.length ? '  ⚠️ 확인 필요' : ''}`).join('\n');
  if (!confirm(`${items.length}편을 ${plan ? `${when(start)}부터 하루 ${perDay}편씩 예약` : '지금 게시'}할까요?\n\n${names}\n\n원문·사진의 이용 조건을 확인하고 원문과 대조했다면 [확인]을 누르세요.`)) return;
  if (!plan && items.length > 1 && !confirm(`한 번 더 확인합니다.\n\n${items.length}편이 지금 한꺼번에 공개됩니다. 하루 한 편씩 내려면 [취소]를 누르고 “하루씩 예약”을 쓰세요.`)) return;
  const d = await api({ action: 'newsPublishMany', ids: items.map(n => n.id), checked: true, publishAt: plan ? start : 0, perDay });
  if (!d) return;
  d.done.forEach(id => picked.delete(id));
  undoIds = d.done;
  if (d.done.length) { tab = plan ? 'plan' : 'live'; el('nStart').value = ''; }
  draw();
  msg(`${d.done.length}편을 ${plan ? '예약' : '게시'}했습니다.${d.failed.length ? ` 못 한 글 ${d.failed.length}편: ` + d.failed.map(f => `${f.title} — ${f.why}`).join(' / ') : ''}`);
}

const free = '<small class="free">AI 사용 안 함</small>';
function mount() {
  const area = (id, label, rows, hint) => `<label>${label}<textarea id="${id}" rows="${rows}" placeholder="${hint}"></textarea></label>`;
  const step = (k, body) => `<section class="step" id="step${k}"><h3>${'①②③④⑤⑥⑦'[k - 1]} ${P.GUIDE[k][0]}</h3>${P.guide(k)}${body}</section>`;
  el('news').innerHTML = `<div id="nList">
  <h2>어린이 뉴스</h2>
  <p class="hint">이 화면은 AI를 부르지 않아 토큰이나 요금이 들지 않습니다.</p>
  <p id="nLow" class="notice" hidden></p><p id="nKept" class="notice" hidden></p>
  ${P.guide('list')}
  <div class="tools"><button type="button" id="nNew">✏️ 새 글 쓰기 (7단계)</button><button type="button" id="nBulk">여러 편 한 번에 넣기</button></div>
  <div class="tools"><button type="button" id="nFind" class="grey">오늘의 원문 후보 찾기 ${free}</button><button type="button" id="nSeed" class="grey">써 둔 초안 불러오기 ${free}</button><button type="button" id="nFill" class="grey">빈 사진 채우기 ${free}</button></div>
  <section id="nBulkBox" class="step" hidden><h3>여러 편 한 번에 넣기</h3>${P.guide('many')}<button type="button" id="nManyCopy">외부 AI용 문장 복사</button><textarea id="nManyOut" rows="4" readonly hidden aria-label="복사할 문장"></textarea>${area('nManyPaste', 'AI가 만든 결과 붙여 넣기', 6, '[ { … }, { … } ]')}<div id="nManyBad"></div><div class="tools"><button type="button" id="nManySave">초안으로 저장</button><button type="button" id="nBulkClose" class="grey">닫기</button></div></section>
  <ul id="nCand"></ul>
  <div id="nTabs" class="tabs" role="group" aria-label="글 상태"></div><p class="hint" id="nRoom"></p>
  <div id="nCards"></div></div>
  <section id="nEditor" hidden>
    <h2>글쓰기</h2><p id="nLiveNote" class="notice" hidden>게시·예약 중인 글입니다. 저장하면 초안으로 돌아가 아이 화면에서 내려갑니다. 사진만 바꾸면 그대로 유지됩니다.</p>
    <nav id="nSteps" aria-label="글쓰기 단계"></nav><div id="nTodo" role="status"></div>
    ${step(1, `<label>원문 주소<input id="nUrl" type="url"></label><div class="two"><label>출처 (기관 이름)<input id="nSource" placeholder="NASA (nasa.gov)"></label><label>이용 조건<input id="nLicense" placeholder="NASA 이용 지침 (로고·후원 표시 금지)"></label><label>원문 날짜<input id="nDate" type="date"></label><label>주제<select id="nTopic">${TOPICS.map(t => `<option>${t}</option>`).join('')}</select></label></div><label>원문 제목<input id="nOtitle"></label>${area('nObody', '원문 본문 (4,000자까지)', 8, '원문을 복사해 붙여 넣으세요. 아이 화면에는 나오지 않습니다.')}`)}
    ${step(2, `<div class="tools" id="nKinds">${Object.entries(P.KINDS).map(([k, [name]]) => `<button type="button" data-kind="${k}" ${k === 'all' ? '' : 'class="grey"'}>${name} 복사</button>`).join('')}</div><textarea id="nOut" rows="5" readonly hidden aria-label="복사할 문장"></textarea>`)}
    ${step(3, `${area('nPaste', 'AI가 만든 결과 붙여 넣기', 5, '{ &quot;ko&quot;: …, &quot;en&quot;: … }')}<button type="button" id="nApply">자동으로 정리하기</button><div id="nPasted" role="status"></div>
      <div class="two"><label>한글 제목<input id="nTko"></label><label>English title<input id="nTen"></label></div>
      ${BANDS.map(([lang, band, name]) => `<details><summary>${name} 직접 고치기</summary>${area(lang + band + 's', '문장 (한 줄에 하나)', 6, '')}${area(lang + band + 'w', '낱말 3개 (낱말 | 뜻)', 3, '')}${area(lang + band + 'q', '퀴즈 2개 (질문 | 보기1 | 보기2 | 보기3 | 정답번호)', 3, '')}</details>`).join('')}`)}
    ${step(4, '<div id="nPhoto" tabindex="-1"></div>')}
    ${step(5, '<div id="nWarn" role="status"></div><div id="nCompare" class="two compare"></div><label class="check"><input type="checkbox" id="nChecked"> 이용 조건(공공누리 1유형 / 미국 기관 이용 조건)을 확인했고, 글을 원문과 대조했어요</label>')}
    ${step(6, '<button type="button" id="nPreview">미리보기 열기</button><div id="nPreviewBox" hidden><select id="nPvBand" aria-label="미리보기 나이"><option value="ko|6">한글 5~7살</option><option value="ko|9">한글 8~10살</option><option value="en|6">English 5~7</option><option value="en|9">English 8~10</option></select><iframe id="nFrame" title="아이 화면 미리보기"></iframe></div>')}
    ${step(7, '<label>예약 날짜 (예약할 때만)<input id="nWhen" type="datetime-local"></label><div class="tools"><button type="button" id="nPublish" class="go">지금 게시</button><button type="button" id="nBook">이 날짜로 예약</button></div>')}
  </section>
  <div class="actions">
    <div id="batchBar">
      <div class="tools"><button type="button" id="nAll">문제없는 글 모두 선택</button><span id="nSelected"></span><button type="button" id="nNone" class="grey">해제</button><button type="button" id="nManyDel" class="red">선택 삭제</button><button type="button" id="nUndo" class="grey" hidden>↩ 되돌리기</button></div>
      <div class="tools plan" id="nGo"><button type="button" id="nPlan">하루씩 예약</button><label>시작<input id="nStart" type="datetime-local"></label><label>하루<input id="nPerDay" type="number" min="1" max="10" value="1">편</label><button type="button" id="nMany" class="go">지금 게시</button></div>
    </div>
    <div id="editBar" hidden><div class="tools"><button type="button" id="nSave">초안 저장</button><button type="button" id="nClose" class="grey">목록으로</button></div></div>
    <p id="newsMsg" role="status" aria-live="polite"></p>
  </div>`;
  el('nTabs').onclick = e => { if (e.target.dataset.tab) { tab = e.target.dataset.tab; picked.clear(); draw(); } };
  el('nSeed').onclick = async () => {
    if (locked()) return;
    const before = new Set(list.map(n => n.id)), d = await api({ action: 'newsSeed' });
    if (!d) return;
    tab = 'draft';
    draw();
    const fresh = list.filter(n => !before.has(n.id));
    if (!fresh.length) return msg('새로 불러올 초안이 없습니다.');
    await fill_(fresh.filter(n => isDraft(n) && !n.photo).map(n => n.id));
  };
  el('nFill').onclick = async () => {
    if (locked()) return;
    const ids = list.filter(n => isDraft(n) && !n.photo).map(n => n.id);
    if (!ids.length) return msg('사진이 없는 초안이 없습니다.');
    tab = 'draft';
    draw();
    await fill_(ids);
  };
  el('nNew').onclick = () => { if (!locked()) edit(empty()); };
  el('nBulk').onclick = () => { el('nBulkBox').hidden = false; el('nBulkBox').scrollIntoView({ block: 'start' }); };
  el('nBulkClose').onclick = () => { el('nBulkBox').hidden = true; };
  el('nManyCopy').onclick = () => P.copy(P.MANY, el('nManyOut'), msg);
  el('nManySave').onclick = async () => {
    if (locked()) return;
    el('nManyBad').innerHTML = '';
    let d;
    try { d = P.read(el('nManyPaste').value); } catch (e) { el('nManyBad').innerHTML = `<p class="bad">${esc(e.message)}</p>`; return; }
    const all = Array.isArray(d) ? d : Array.isArray(d.articles) ? d.articles : [d], ok = [], bad = [];
    all.forEach((x, i) => {
      if (!x?.ko || !x?.en) return bad.push(`${i + 1}번째 글: ko 또는 en이 없습니다.`);
      if (!hostOk(x.url)) return bad.push(`${i + 1}번째 글: 원문 주소가 없거나 허용된 기관이 아닙니다.`);
      ok.push(x);
    });
    const r = ok.length ? await api({ action: 'newsSaveMany', items: ok }) : null;
    if (ok.length && !r) return;
    el('nManyBad').innerHTML = bad.map(x => `<p class="bad">${esc(x)}</p>`).join('');
    if (r) { tab = 'draft'; draw(); if (!bad.length) { el('nManyPaste').value = ''; el('nBulkBox').hidden = true; } }
    msg(r ? `${r.added}편을 초안으로 저장했습니다.${ok.length > r.added ? ` 이미 있는 글 ${ok.length - r.added}편은 건너뛰었습니다.` : ''} 원문 링크를 하나씩 확인해 주세요.` : '저장한 글이 없습니다.');
  };
  el('nFind').onclick = async () => {
    if (locked()) return;
    const d = await api({ action: 'newsCandidates' });
    if (!d) return;
    const { items, errors } = d.candidates;
    el('nCand').innerHTML = errors.map(e => `<li>⚠️ ${esc(e)}</li>`).join('') + (items.length ? items.map((c, i) => `<li><b>[${esc(c.topic)}]</b> ${esc(c.title)}<br><small>${esc(c.source)} · ${esc(c.date)}</small><br><button type="button" data-pick="${i}">이 원문으로 쓰기</button></li>`).join('') : '<li>오늘은 맞는 후보가 없습니다.</li>');
    msg(`후보 ${items.length}개를 찾았습니다.`);
    el('nCand').onclick = e => {
      const i = e.target.dataset.pick;
      if (i === undefined) return;
      const c = items[i], n = empty();
      Object.assign(n, { topic: c.topic, source: c.source, license: c.license, url: c.url, date: c.date, original: { title: c.title, body: c.body } });
      edit(n);
    };
  };
  const toggle = (id, on) => {
    on ? picked.add(id) : picked.delete(id);
    const node = cardEl(id);
    node.classList.toggle('on', on);
    node.querySelector('[data-pickid]').checked = on;
    bar();
  };
  el('nCards').onclick = e => {
    const node = e.target.closest('.ncard');
    if (!node) return;
    current = node.dataset.id;
    if (e.target.dataset.pickid) return toggle(current, e.target.checked);
    const b = e.target.closest('[data-act]');
    if (b && !b.closest("#nEditor")) act(b.dataset.act, current, b.dataset, node);
  };
  el('nCards').onkeydown = e => {
    const node = e.target.closest('.ncard'), onCard = e.target === node || e.target.matches('[data-pickid]');
    if (!node || !onCard) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? node.nextElementSibling : node.previousElementSibling;
      if (next) { next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'start' }); }
    } else if (e.key === ' ' && e.target === node) { e.preventDefault(); toggle(node.dataset.id, !picked.has(node.dataset.id)); }
  };
  el('nAll').onclick = () => {
    if (locked()) return;
    tab = 'draft';
    const ok = list.filter(clean);
    ok.forEach(n => picked.add(n.id));
    draw();
    const left = list.filter(isDraft).length - ok.length;
    msg(`${ok.length}개를 선택했습니다.${left ? ` 꼭 고칠 것이 있는 초안 ${left}개는 뺐어요.` : ''}`);
  };
  el('nNone').onclick = () => { picked.clear(); draw(); msg(''); };
  el('nMany').onclick = () => publishMany(false);
  el('nPlan').onclick = () => publishMany(true);
  el('nUndo').onclick = async () => {
    if (locked()) return;
    const count = undoIds.length;
    if (!await api({ action: 'newsUnpublishMany', ids: undoIds })) return;
    undoIds = [];
    draw();
    msg(`${count}개의 게시를 되돌렸습니다.`);
  };
  el('nManyDel').onclick = async () => {
    if (locked()) return;
    if (!picked.size) return msg('삭제할 글을 체크해 주세요.');
    if (!confirm(`선택한 ${picked.size}개 글을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    const count = picked.size;
    if (await api({ action: 'newsDeleteMany', ids: [...picked] })) { picked.clear(); draw(); msg(`${count}개를 삭제했습니다.`); }
  };
  el('nKinds').onclick = e => {
    const k = e.target.dataset.kind, n = collect();
    if (!k) return;
    if (['all', 'sum', 'en'].includes(k) && !P.source(n.original.body)) { goTo('nObody'); return msg('원문 본문을 먼저 붙여 주세요.'); }
    if (['en', 'quiz', 'insta'].includes(k) && !n.ko.B.s.length) { goTo('nPaste'); return msg('한글 글이 있어야 합니다. “어린이 글 전체”부터 하세요.'); }
    P.copy(P.KINDS[k][1](n), el('nOut'), msg);
    copied = true;
    check();
  };
  el('nApply').onclick = () => {
    const raw = el('nPaste').value, show = (done, bad) => {
      el('nPasted').innerHTML = `${done.length ? `<p class="good">✓ 넣은 칸: ${esc(done.join(', '))}</p>` : ''}${bad.map(x => `<p class="bad">${esc(x)}</p>`).join('')}${bad.length && raw.trim() ? '<button type="button" id="nRepair">고쳐 달라는 문장 복사</button><textarea id="nRepairOut" rows="4" readonly hidden aria-label="복사할 문장"></textarea>' : ''}`;
      if (el('nRepair')) el('nRepair').onclick = () => P.copy(P.repair(bad, raw), el('nRepairOut'), msg);
    };
    try {
      const { n, done, bad, photo } = P.merge(collect(), P.read(raw));
      fill(n);
      if (Object.keys(photo).length) {
        const key = editing || 'new', f = finder[key] || (finder[key] = { v: { url: '', credit: '', license: '', page: '', altKo: '', altEn: '', ...(byId(editing)?.photo || {}) }, query: searchWords(n) });
        if (el('nPhoto').querySelector('.finder')) readPhoto(el('nPhoto').firstElementChild);
        Object.assign(f.v, photo);
        drawPhoto();
      }
      el('nChecked').checked = false;
      if (done.length) keep();
      check();
      show(done, bad);
      msg(bad.length ? '넣지 못한 칸이 있습니다. 빨간 글을 확인하세요.' : '정리했습니다. 원문과 대조해 주세요.');
    } catch (e) { show([], [e.message]); msg('결과를 읽지 못했습니다.'); }
  };
  el('nEditor').addEventListener('input', e => {
    if (e.target.closest('#nPhoto')) return;
    if (e.target.id === 'nChecked') return check();
    if (!['nPaste', 'nPvBand', 'nWhen'].includes(e.target.id)) { el('nChecked').checked = false; keep(); check(); }
  });
  el('nEditor').onclick = e => {
    const { step: k, goto: id } = e.target.dataset, b = e.target.closest('#nPhoto [data-act]');
    if (k) el('step' + k).scrollIntoView({ block: 'start' });
    else if (id) goTo(id);
    else if (b && !locked()) photoAct(b.dataset.act, editing || 'new', b.dataset, b.closest('.media'));
  };
  // 사진 주소를 붙이면 바로 확인하고, AI가 쓴 사진 설명을 붙이면 두 칸을 채웁니다.
  el('news').addEventListener('input', e => {
    const box = e.target.closest('.media'), f = e.target.dataset.f;
    if (!box) return;
    if (f === 'url') testPhoto(box);
    if (f === 'alt') try {
      const d = P.read(e.target.value), p = d.photo || d;
      for (const k of ['altKo', 'altEn']) if (typeof p[k] === 'string') box.querySelector(`[data-f=${k}]`).value = p[k];
      e.target.value = '';
      msg('사진 설명을 채웠습니다.');
    } catch {}
  });
  el('nSave').onclick = save;
  el('nClose').onclick = () => { if (dirty && !confirm('저장하지 않은 글입니다. 목록으로 갈까요? 쓰던 글은 이 기기에 잠시 남아 있습니다.')) return; if (dirty) try { localStorage.setItem(DRAFT_KEY, JSON.stringify({ id: editing, t: Date.now(), item: collect() })); } catch {} dirty = false; clearTimeout(timer); msg(''); closeEditor(); };
  const preview = () => {
    const [lang, age] = el('nPvBand').value.split('|');
    try { localStorage.setItem('kids-preview', JSON.stringify({ lang, age: Number(age), item: { ...collect(), photo: byId(editing)?.photo, id: 'preview', publishAt: Date.now() } })); } catch {}
    el('nPreviewBox').hidden = false;
    el('nFrame').src = '/?t=' + Date.now() + '#preview';
    seen = true;
    check();
    el('nPreviewBox').scrollIntoView({ block: 'start' });
  };
  el('nPreview').onclick = preview;
  el('nPvBand').onchange = preview;
  el('nPublish').onclick = () => { if (!locked()) publishOne(false); };
  el('nBook').onclick = () => { if (!locked()) publishOne(true); };
  bar();
  offer();
  api({ action: 'newsList' }).then(d => { if (d) { tab = list.some(isDraft) ? 'draft' : 'plan'; draw(); offer(); } });
}
window.KidNewsAdmin = { mount, warnings, live: () => list.filter(n => kind(n) === 'live').sort((a, b) => b.publishAt - a.publishAt) };
})();

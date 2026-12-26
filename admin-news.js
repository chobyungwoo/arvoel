// 키즈 뉴스 검수 화면: 후보 → AI용 문장 복사 → 붙여 넣기 → 원문과 대조 → 미리보기 → 승인
(() => {
const TOPICS = ['우주', '과학', '동물·자연', '발명', '문화', '스포츠'];
const el = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const BANDS = [['ko', 'B', '한글 5~7살 (3~4문장)'], ['ko', 'C', '한글 8~10살 (6~8문장)'], ['en', 'B', 'English 5~7 (3~4)'], ['en', 'C', 'English 8~10 (6~8)']];
let list = [], editing = null, current = '', busy = false, filling = false, undoIds = [];
const picked = new Set(), finder = {};
const prompt_ = o => `아래 원문을 어린이 뉴스로 바꿔 주세요. 원문에 있는 사실만 쓰고, 숫자·이름·날짜는 원문 그대로 씁니다. 지어내지 마세요. 죽음·전쟁·범죄·재난·정치 이야기는 넣지 마세요.
한글과 영어를 모두 만듭니다. B는 5~7살(3~4문장, 짧고 쉬운 말), C는 8~10살(6~8문장). 각각 낱말 3개(낱말은 본문에 나온 것)와 뜻, 퀴즈 2개(보기 3개, 정답 번호는 0,1,2)를 만듭니다.
설명 없이 아래 모양의 JSON만 답하세요.
{"ko":{"title":"","B":{"s":["문장"],"w":[["낱말","뜻"]],"q":[{"q":"질문","o":["","",""],"a":0}]},"C":{"s":[],"w":[],"q":[]}},"en":{"title":"","B":{"s":[],"w":[],"q":[]},"C":{"s":[],"w":[],"q":[]}}}

[원문 제목] ${o.title}
[원문 본문]
${o.body}`;

// 원문과 다른 숫자·이름, 긴 문장, 어려운 낱말을 알려 줍니다. 참고용이며 사람이 다시 봐야 합니다.
const nums = s => (String(s).match(/\d[\d,.]*/g) || []).map(x => x.replace(/,/g, '').replace(/\.+$/, ''));
const MONTHS = /\b(January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/g;
const HARD_KO = /추진|구축|확대|지원|협력|기반|활성화|도모|제고|방안|정책|사업|관계자|실시|개최|선정|분야|역량|체계/g;
function warnings(n) {
  const source = `${n.original.title} ${n.original.body}`, have = new Set(nums(source)), low = source.toLowerCase(), out = [];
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

// AI 답에서 JSON만 꺼냅니다. 코드 표시나 앞뒤 설명은 버립니다.
function parse(text) {
  const a = text.indexOf('{'), z = text.lastIndexOf('}');
  const d = JSON.parse(text.slice(a, z + 1));
  if (!d.ko?.B || !d.ko?.C || !d.en?.B || !d.en?.C) throw new Error();
  return d;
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
function check() {
  const w = warnings(collect());
  el('nWarn').innerHTML = w.length ? `<b>확인할 것 ${w.length}개</b>${w.map(x => `<p>⚠️ ${esc(x)}</p>`).join('')}` : '<p>자동 점검에서 걸린 것은 없습니다. 원문과 직접 대조해 주세요.</p>';
}

const state = n => n.status !== 'published' ? '초안' : n.publishAt > Date.now() ? `예약 ${new Date(n.publishAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}` : '게시 중';
// 꼭 고칠 것: 게시를 막는 이유, 원문에 없는 숫자·이름·날짜, 사진 경고. 참고: 긴 문장·어려운 낱말·자동 처리 안내.
function checks(n) {
  const auto = warnings(n), soft = x => /긴 문장|어려운 낱말/.test(x);
  return {
    must: [...(n.problems || []), ...(n.photo?.warnings || []).map(x => `사진: ${x}`), ...auto.filter(x => !soft(x))],
    note: [...auto.filter(soft), ...(n.photoNote ? [`사진: ${n.photoNote}`] : []), ...(n.photo?.autoCredit ? [`사진 저작자를 원문에서 찾지 못해 "${n.photo.credit}"(으)로 자동 입력했어요.`] : [])]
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

function photoView(n) {
  const p = n.photo, f = finder[n.id];
  const tools = p ? `<button type="button" data-act="pchange">바꾸기</button><button type="button" data-act="premove" class="grey">빼기</button>` : `<button type="button" data-act="pchange">사진 찾기</button>`;
  return `<div class="media">
    ${p ? `<figure><img src="${esc(small(p.url))}" alt="${esc(p.altKo || '')}" loading="lazy" referrerpolicy="no-referrer"><figcaption>사진: ${esc(p.credit || '(저작자 표시 없음)')}${p.autoCredit ? ' <em>자동 입력</em>' : ''}<br>${link(p.page, '사진이 있는 페이지')}</figcaption></figure>` : '<p class="nophoto">사진 없음<br><small>아이 화면에는 아르볼 그림이 나옵니다.</small></p>'}
    <div class="tools">${tools}</div>
    ${f ? `<div class="finder">${p ? `<label>저작자 표시<input data-f="credit" value="${esc(p.credit)}"></label><label>사진 설명 (한글)<input data-f="altKo" value="${esc(p.altKo)}"></label><label>Photo description (English)<input data-f="altEn" value="${esc(p.altEn)}"></label><div class="tools"><button type="button" data-act="psave">사진 정보 저장</button></div>` : ''}
      <div class="find"><input data-f="query" aria-label="NASA 이미지 검색어 (영어)" placeholder="검색어 (영어)" value="${esc(f.query)}"><button type="button" data-act="pfind">검색</button></div>
      ${(f.notes || []).map(x => `<p class="hint">${esc(x)}</p>`).join('')}
      <div class="grid">${(f.items || []).map((c, i) => `<div><img src="${esc(c.thumb)}" alt="${esc(c.title || '사진 후보')}" loading="lazy" referrerpolicy="no-referrer"><small><b>${esc(c.from)}</b><br>${esc(c.title)}<br>저작자: ${esc(c.credit || '표시 없음')}</small>${c.warnings.map(x => `<small class="warnline">⚠️ ${esc(x)}</small>`).join('')}<p>${link(c.page, '출처 확인')}</p><button type="button" data-act="ppick" data-i="${i}">이 사진 쓰기</button></div>`).join('')}</div>
      <div class="tools"><button type="button" data-act="pclose" class="grey">사진 창 닫기</button></div></div>` : ''}
  </div>`;
}

// 글마다 카드 하나: 사진, 글, 낱말, 퀴즈, 경고, 원문 링크를 한눈에 봅니다.
function cardView(n) {
  const c = checks(n), id = esc(n.id);
  const alerts = (items, kind, name) => items.length ? `<div class="alerts ${kind}"><b>${name} ${items.length}</b>${items.map(x => `<p>${esc(x)}</p>`).join('')}</div>` : '';
  return `<article class="ncard ${picked.has(n.id) ? 'on' : ''}" data-id="${id}" tabindex="0" aria-label="${esc(title(n))}">
    <header><label class="pickline"><input type="checkbox" data-pickid="${id}" ${picked.has(n.id) ? 'checked' : ''}><span><b>${esc(title(n))}</b><small>${esc(n.en.title)}</small></span></label>
      <p class="meta"><em class="${state(n) === '게시 중' ? 'live' : ''}">${esc(state(n))}</em> ${esc(n.topic)} · 원문 날짜 ${esc(n.date || '없음')} · ${esc(n.source)} · ${link(n.url, '원문 링크')}</p></header>
    ${alerts(c.must, 'must', '⚠️ 꼭 고칠 것')}${alerts(c.note, 'note', '참고')}
    <div class="body">${photoView(n)}<div class="texts">${['ko', 'en'].map(lang => `<div>${BANDS.filter(b => b[0] === lang).map(([, band, name]) => levelView(n[lang][band], name)).join('')}</div>`).join('')}</div></div>
    <details class="memo"><summary>원문 메모</summary><p><b>${esc(n.original.title)}</b></p><p class="orig">${esc(n.original.body)}</p><p class="hint">${esc(n.license)}</p></details>
    ${isDraft(n) ? '' : '<details class="instabox"><summary>인스타 게시물 만들기</summary><div class="insta"></div></details>'}
    <div class="tools"><button type="button" data-act="edit">글 수정</button>${isDraft(n) ? '' : '<button type="button" data-act="off" class="grey">게시 취소</button>'}<button type="button" data-act="del" class="red">삭제</button></div>
  </article>`;
}

// 초안을 먼저, 게시한 글은 뒤에 보여줍니다.
const ordered = () => [...list].sort((a, b) => Number(!isDraft(a)) - Number(!isDraft(b)));
const cardEl = id => el('nCards').querySelector(`[data-id="${CSS.escape(id)}"]`);
function wire(node) {
  const box = node.querySelector('.instabox');
  box?.addEventListener('toggle', () => { if (box.open && !box.querySelector('.insta').childElementCount) window.ArvInsta?.mount(box.querySelector('.insta'), byId(node.dataset.id)); });
}
function draw() {
  el('nCards').innerHTML = list.length ? ordered().map(cardView).join('') : '<p class="hint">저장된 글이 없습니다. “출시용 초안 불러오기”를 눌러 시작하세요.</p>';
  el('nCards').querySelectorAll('.ncard').forEach(wire);
  bar();
}
// 한 카드만 다시 그려 화면 위치가 흔들리지 않게 합니다.
function redraw(id) {
  const node = cardEl(id), n = byId(id);
  if (!node || !n) return draw();
  const box = document.createElement('div');
  box.innerHTML = cardView(n);
  const next = box.firstElementChild;
  node.replaceWith(next);
  wire(next);
  bar();
}
function bar() {
  const editor = !el('nEditor').hidden, drafts = [...picked].filter(id => byId(id) && isDraft(byId(id))).length;
  el('batchBar').hidden = editor;
  el('editBar').hidden = !editor;
  el('nSelected').textContent = `${picked.size}개 선택 · 초안 ${list.filter(isDraft).length}개`;
  el('nMany').textContent = `게시${drafts ? ` (${drafts})` : ''}`;
  el('nUndo').hidden = !undoIds.length;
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

function edit(n) {
  editing = n.id || null;
  el('nEditor').hidden = false;
  el('nCards').hidden = el('nPick').hidden = true;
  el('nPaste').value = '';
  el('nPreviewBox').hidden = true;
  el('nChecked').checked = false;
  el('nWhen').value = '';
  msg('');
  fill(n);
  bar();
  el('nEditor').scrollIntoView({ block: 'start' });
}
function closeEditor() {
  el('nEditor').hidden = true;
  el('nCards').hidden = el('nPick').hidden = false;
  draw();
  if (editing) cardEl(editing)?.scrollIntoView({ block: 'start' });
}
async function save() {
  const fresh = !editing, d = await api({ action: 'newsSave', id: editing, item: collect() });
  if (!d) return null;
  editing = d.saved;
  picked.delete(d.saved);
  msg(d.problems.length ? `초안으로 저장했습니다. 게시 전에 고칠 것: ${d.problems[0]}` : '초안으로 저장했습니다.');
  if (fresh) await fill_([d.saved]);
  return d;
}

const searchWords = n => n.original.title.replace(/\bNASA(['’]s)?\b/g, '').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(the|and|for|from|with|first|releases|images|image|photos|snaps|spots|nancy|grace|mission|becomes|completes|makes|history|helping|its|new)$/i.test(w)).slice(0, 3).join(' ');
async function savePhoto(id, photo, done) {
  if (!await api({ action: 'newsPhoto', id, photo })) return;
  delete finder[id];
  picked.delete(id);
  redraw(id);
  msg(done);
}

async function act(name, id, data, node) {
  const n = byId(id);
  if (!n || locked()) return;
  const value = f => node.querySelector(`[data-f=${f}]`)?.value || '';
  if (name === 'edit') edit(n);
  else if (name === 'off' && confirm('게시를 취소할까요?')) { if (await api({ action: 'newsUnpublish', id })) { draw(); msg('게시를 취소했습니다.'); } }
  else if (name === 'del' && confirm(`“${title(n)}” 글을 삭제할까요? 되돌릴 수 없습니다.`)) { if (await api({ action: 'newsDelete', id })) { draw(); msg('삭제했습니다.'); } }
  else if (name === 'pchange') { finder[id] = { query: searchWords(n) }; redraw(id); await find(id, searchWords(n)); }
  else if (name === 'pfind') await find(id, value('query'));
  else if (name === 'pclose') { delete finder[id]; redraw(id); }
  else if (name === 'ppick') {
    const c = finder[id].items[data.i];
    await savePhoto(id, { url: c.url, credit: c.credit || 'NASA', autoCredit: !c.credit, license: c.license, page: c.page, title: c.title, caption: c.caption, altKo: `${n.ko.title} 관련 사진`, altEn: c.title || `Photo for ${n.en.title}` }, '사진을 바꿨습니다.');
  } else if (name === 'psave') await savePhoto(id, { ...n.photo, credit: value('credit'), autoCredit: n.photo.autoCredit && value('credit') === n.photo.credit, altKo: value('altKo'), altEn: value('altEn') }, '사진 정보를 저장했습니다.');
  else if (name === 'premove') await savePhoto(id, null, '사진을 뺐습니다.');
}
async function find(id, query) {
  const d = await api({ action: 'newsPhotos', url: byId(id).url, query });
  if (!d || !finder[id]) return;
  finder[id] = { query, ...d.photos };
  redraw(id);
  msg(`사진 후보 ${d.photos.items.length}개를 찾았습니다.`);
}

async function publishMany() {
  if (locked()) return;
  const items = ordered().filter(n => picked.has(n.id) && isDraft(n));
  if (!items.length) return msg('게시할 초안을 체크해 주세요.');
  const scheduled = el('nSchedule').open, start = el('nStart').value, perDay = scheduled ? Number(el('nPerDay').value) : 0;
  if (scheduled && (!start || !(perDay >= 1))) return msg('예약 시작 시각과 하루 게시 수를 입력해 주세요. 바로 게시하려면 ‘예약 게시’를 접어 주세요.');
  const names = items.map(n => `• ${title(n)}${checks(n).must.length ? '  ⚠️ 확인 필요' : ''}`).join('\n');
  if (!confirm(`${items.length}개를 ${scheduled ? `하루 ${perDay}개씩 예약` : '지금 게시'}할까요?\n\n${names}\n\n원문·사진의 이용 조건을 확인하고 원문과 대조했다면 [확인]을 누르세요.`)) return;
  const d = await api({ action: 'newsPublishMany', ids: items.map(n => n.id), checked: true, publishAt: scheduled ? new Date(start).getTime() : 0, perDay });
  if (!d) return;
  d.done.forEach(id => picked.delete(id));
  undoIds = d.done;
  draw();
  msg(`${d.done.length}개를 ${scheduled ? '예약' : '게시'}했습니다.${d.failed.length ? ` 못 한 글 ${d.failed.length}개: ` + d.failed.map(f => `${f.title} — ${f.why}`).join(' / ') : ''}`);
}

function mount() {
  const area = (id, label, rows, hint) => `<label>${label}<textarea id="${id}" rows="${rows}" placeholder="${hint}"></textarea></label>`;
  el('news').innerHTML = `<h2>키즈 뉴스 검수</h2>
  <div class="tools"><button type="button" id="nSeed">출시용 초안 불러오기</button><button type="button" id="nFill">사진 한 번에 채우기</button><button type="button" id="nFind">오늘의 후보 원문 찾기</button><button type="button" id="nNew">직접 새 글 쓰기</button></div>
  <ul id="nCand"></ul>
  <p class="hint" id="nPick">카드를 훑어보고 체크한 뒤 게시하세요. 키보드: ↓ ↑ 글 이동, Space 체크.</p>
  <div id="nCards"></div>
  <section id="nEditor" hidden>
    <h3>글 수정</h3>
    <label>허용 주제<select id="nTopic">${TOPICS.map(t => `<option>${t}</option>`).join('')}</select></label>
    <label>출처<input id="nSource"></label><label>이용 조건<input id="nLicense"></label><label>원문 주소<input id="nUrl" type="url"></label><label>원문 기사 날짜<input id="nDate" type="date"></label>
    <button type="button" id="nCopy">AI용 문장 복사</button>
    ${area('nPaste', 'AI가 만든 결과 붙여 넣기', 4, '{ "ko": …, "en": … }')}
    <button type="button" id="nApply">자동으로 정리하기</button>
    <div class="two">
      <div><h4>원문</h4><input id="nOtitle" aria-label="원문 제목">${area('nObody', '원문 본문', 24, '원문 본문')}</div>
      <div><h4>아이용 글</h4><label>한글 제목<input id="nTko"></label><label>English title<input id="nTen"></label>
      ${BANDS.map(([lang, band, name]) => `<details ${lang === 'ko' ? 'open' : ''}><summary>${name}</summary>${area(lang + band + 's', '문장 (한 줄에 하나)', 6, '')}${area(lang + band + 'w', '낱말 3개 (낱말 | 뜻)', 3, '')}${area(lang + band + 'q', '퀴즈 2개 (질문 | 보기1 | 보기2 | 보기3 | 정답번호)', 3, '')}</details>`).join('')}</div>
    </div>
    <div id="nWarn" role="status"></div>
    <div id="nPreviewBox" hidden><select id="nPvBand" aria-label="미리보기 나이"><option value="ko|6">한글 5~7살</option><option value="ko|9">한글 8~10살</option><option value="en|6">English 5~7</option><option value="en|9">English 8~10</option></select><iframe id="nFrame" title="아이 화면 미리보기"></iframe></div>
  </section>
  <div class="actions">
    <div id="batchBar">
      <div class="tools"><button type="button" id="nAll">문제없는 글 모두 선택</button><button type="button" id="nMany">게시</button><span id="nSelected"></span><button type="button" id="nUndo" class="grey" hidden>↩ 되돌리기</button><button type="button" id="nNone" class="grey">선택 해제</button><button type="button" id="nManyDel" class="red">선택 삭제</button></div>
      <details id="nSchedule"><summary>예약 게시 (펼치면 예약으로 처리)</summary><label>시작 시각<input id="nStart" type="datetime-local"></label><label>하루 게시 수<input id="nPerDay" type="number" min="1" max="10" value="1"></label></details>
    </div>
    <div id="editBar" hidden>
      <label class="check"><input type="checkbox" id="nChecked"> 원문 이용 조건(공공누리 1유형 표시 / 미국 기관 이용 조건)을 확인했고, 글을 원문과 대조했어요</label>
      <div class="tools"><button type="button" id="nSave">초안 저장</button><button type="button" id="nPreview">아이 화면 미리보기</button><button type="button" id="nPublish">승인하고 게시</button><button type="button" id="nClose" class="grey">닫기</button></div>
      <label class="when">예약 시각 (비우면 바로 게시)<input id="nWhen" type="datetime-local"></label>
    </div>
    <p id="newsMsg" role="status" aria-live="polite"></p>
  </div>`;
  el('nSeed').onclick = async () => {
    if (locked()) return;
    const before = new Set(list.map(n => n.id)), d = await api({ action: 'newsSeed' });
    if (!d) return;
    draw();
    const fresh = list.filter(n => !before.has(n.id));
    if (!fresh.length) return msg('새로 불러올 초안이 없습니다.');
    await fill_(fresh.filter(n => isDraft(n) && !n.photo).map(n => n.id));
  };
  el('nFill').onclick = async () => {
    if (locked()) return;
    const ids = list.filter(n => isDraft(n) && !n.photo).map(n => n.id);
    if (!ids.length) return msg('사진이 없는 초안이 없습니다.');
    await fill_(ids);
  };
  el('nNew').onclick = () => { if (!locked()) edit(empty()); };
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
    if (b) act(b.dataset.act, current, b.dataset, node);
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
    const ok = list.filter(clean);
    ok.forEach(n => picked.add(n.id));
    draw();
    const left = list.filter(isDraft).length - ok.length;
    msg(`${ok.length}개를 선택했습니다.${left ? ` 꼭 고칠 것이 있는 초안 ${left}개는 뺐어요.` : ''}`);
  };
  el('nNone').onclick = () => { picked.clear(); draw(); msg(''); };
  el('nMany').onclick = publishMany;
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
  el('nCopy').onclick = async () => {
    const text = prompt_(collect().original);
    try { await navigator.clipboard.writeText(text); msg('복사했습니다. AI 앱에 붙여 넣으세요.'); }
    catch { el('nPaste').value = text; el('nPaste').select(); msg('자동 복사가 안 됩니다. 선택된 글을 직접 복사하세요.'); }
  };
  el('nApply').onclick = () => {
    try { const d = parse(el('nPaste').value); fill({ ...collect(), ko: d.ko, en: d.en }); el('nChecked').checked = false; msg('정리했습니다. 원문과 나란히 확인해 주세요.'); }
    catch { msg('결과를 읽지 못했습니다. { 로 시작하는 부분 전체를 붙여 넣어 주세요.'); }
  };
  el('nEditor').addEventListener('input', e => { if (!['nPaste', 'nPvBand'].includes(e.target.id)) { check(); el('nChecked').checked = false; } });
  el('nSave').onclick = save;
  el('nClose').onclick = () => { msg(''); closeEditor(); };
  const preview = () => {
    const [lang, age] = el('nPvBand').value.split('|');
    try { localStorage.setItem('kids-preview', JSON.stringify({ lang, age: Number(age), item: { ...collect(), photo: byId(editing)?.photo, id: 'preview', publishAt: Date.now() } })); } catch {}
    el('nPreviewBox').hidden = false;
    el('nFrame').src = '/?t=' + Date.now() + '#preview';
    el('nPreviewBox').scrollIntoView({ block: 'start' });
  };
  el('nPreview').onclick = preview;
  el('nPvBand').onchange = preview;
  el('nPublish').onclick = async () => {
    if (!el('nChecked').checked) return msg('원문 대조와 이용 조건 확인에 표시해 주세요.');
    const when = el('nWhen').value;
    if (!await save()) return;
    const d = await api({ action: 'newsPublish', id: editing, checked: true, publishAt: when ? new Date(when).getTime() : 0 });
    if (d) { undoIds = [editing]; closeEditor(); msg(when ? '예약했습니다.' : '게시했습니다. 1분 안에 아이 화면에 나옵니다.'); }
  };
  bar();
  api({ action: 'newsList' }).then(d => d && draw());
}
window.KidNewsAdmin = { mount, warnings, parse };
})();

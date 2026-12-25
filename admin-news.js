// 키즈 뉴스 검수 화면: 후보 → AI용 문장 복사 → 붙여 넣기 → 원문과 대조 → 미리보기 → 승인
(() => {
const TOPICS = ['우주', '과학', '동물·자연', '발명', '문화', '스포츠'];
const el = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const BANDS = [['ko', 'B', '한글 5~7살 (3~4문장)'], ['ko', 'C', '한글 8~10살 (6~8문장)'], ['en', 'B', 'English 5~7 (3~4)'], ['en', 'C', 'English 8~10 (6~8)']];
let list = [], editing = null, current = null, found = null, busy = false;
// seen: 펼쳐 본 글, picked: 체크한 글. 내용이 바뀌면 다시 펼쳐 봐야 합니다.
const seen = new Set(), picked = new Set();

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
// 자동 점검에서 걸린 것. 하나라도 있으면 '전체 선택'에서 뺍니다.
const notes = n => [...(n.problems || []).map(x => `게시 전에 고칠 것: ${x}`), ...(n.photo?.warnings || []).map(x => `사진: ${x}`), ...warnings(n)];
const byId = id => list.find(n => n.id === id);
const link = (url, label) => /^https?:\/\//.test(url) ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '';
const msg = text => { el('newsMsg').textContent = text; };

function draw() {
  el('nList').innerHTML = list.length ? list.map(n => {
    const count = notes(n).length, id = esc(n.id);
    return `<li class="${n.id === current ? 'on' : ''}"><input type="checkbox" data-pickid="${id}" aria-label="${esc(n.ko.title || n.original.title)} 선택" ${picked.has(n.id) ? 'checked' : ''} ${seen.has(n.id) ? '' : 'disabled title="먼저 펼쳐 보세요"'}>
      <button type="button" class="item" data-open="${id}"><b>${esc(n.ko.title || n.original.title || '(제목 없음)')}</b>
      <span class="tags"><em class="${state(n) === '게시 중' ? 'live' : ''}">${esc(state(n))}</em><em>${esc(n.topic)}</em>${n.photo ? '<em>사진</em>' : '<em class="none">사진 없음</em>'}${count ? `<em class="warn">⚠️ ${count}</em>` : ''}${seen.has(n.id) ? '<em>확인함</em>' : ''}</span></button></li>`;
  }).join('') : '<li>저장된 글이 없습니다. “출시용 초안 불러오기”를 눌러 시작하세요.</li>';
  bar();
}
function bar() {
  const editor = !el('nEditor').hidden, drafts = [...picked].filter(id => byId(id)?.status !== 'published').length;
  el('batchBar').hidden = editor;
  el('editBar').hidden = !editor;
  el('nSelected').textContent = `${picked.size}개 선택 · 확인한 글 ${list.filter(n => seen.has(n.id)).length}/${list.length}`;
  el('nMany').textContent = `선택한 글 게시${drafts ? ` (${drafts})` : ''}`;
}

const levelView = (l, name) => `<h4>${name}</h4><ol>${l.s.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
  <p><b>낱말</b> ${l.w.map(w => `${esc(w[0])} (${esc(w[1])})`).join(' · ')}</p>
  ${l.q.map(q => `<p><b>퀴즈</b> ${esc(q.q)}<br>${q.o.map((o, i) => i === q.a ? `<mark>✔ ${esc(o)}</mark>` : esc(o)).join(' / ')}</p>`).join('')}`;

// 한 글의 원문 링크, 쉬운 글, 낱말, 퀴즈, 사진, 경고를 함께 보여줍니다. 열면 '확인함'이 됩니다.
function show(id, scroll) {
  const n = byId(id);
  el('nEditor').hidden = true;
  if (!n) { current = null; el('nView').innerHTML = '<p class="hint">왼쪽 목록에서 글을 누르면 여기에 펼쳐집니다.</p>'; return draw(); }
  if (current !== id) found = null;
  current = id;
  seen.add(id);
  const w = notes(n), p = n.photo, next = list[(list.indexOf(n) + 1) % list.length];
  el('nView').innerHTML = `<header><h3 tabindex="-1">${esc(n.ko.title || n.original.title)}</h3><p>${esc(n.en.title)}</p>
      <p class="meta">${esc(state(n))} · ${esc(n.topic)} · 원문 날짜 ${esc(n.date || '없음')} · ${esc(n.source)} · ${esc(n.license)}</p>
      <p>${link(n.url, '원문 페이지 열기')}</p>
      <div class="tools"><button type="button" data-act="edit">글 수정</button>${n.status === 'published' ? '<button type="button" data-act="off" class="grey">게시 취소</button>' : ''}<button type="button" data-act="del" class="red">삭제</button>${next !== n ? `<button type="button" data-act="next" data-next="${esc(next.id)}">다음 글 →</button>` : ''}</div></header>
    <div class="alerts ${w.length ? '' : 'ok'}">${w.length ? `<b>확인할 것 ${w.length}개</b>${w.map(x => `<p>⚠️ ${esc(x)}</p>`).join('')}` : '<p>자동 점검에서 걸린 것은 없습니다. 원문과 직접 대조해 주세요.</p>'}</div>
    ${n.status === 'published' ? '<section class="insta" id="insta"></section>' : '<p class="hint">게시(또는 예약)한 글은 인스타 게시물도 만들 수 있어요.</p>'}
    <div class="two"><section><h4>원문</h4><p><b>${esc(n.original.title)}</b></p><p class="orig">${esc(n.original.body)}</p></section>
      <section class="easy">${BANDS.map(([lang, band, name]) => levelView(n[lang][band], name)).join('')}</section></div>
    <section class="photo"><h4>사진</h4>
      ${p ? `<figure><img src="${esc(p.url)}" alt="${esc(p.altKo || '')}" referrerpolicy="no-referrer"><figcaption>사진: ${esc(p.credit || '(저작자 표시 없음)')} · ${esc(p.license)}<br>${link(p.page, '사진이 있는 페이지')}</figcaption></figure>
      <label>저작자 표시<input id="pCredit" value="${esc(p.credit)}"></label>
      <label>사진 설명 (한글, 화면 읽기용)<input id="pAltKo" value="${esc(p.altKo)}"></label>
      <label>Photo description (English)<input id="pAltEn" value="${esc(p.altEn)}"></label>
      <div class="tools"><button type="button" data-act="psave">사진 정보 저장</button><button type="button" data-act="premove" class="grey">사진 빼기</button></div>` : '<p class="hint">사진이 없으면 아이 화면에는 아르볼이 만든 그림이 나옵니다.</p>'}
      <div class="find"><input id="pQuery" aria-label="NASA 이미지 검색어 (영어)" placeholder="검색어 (영어)" value="${esc(searchWords(n))}"><button type="button" data-act="pfind">사진 찾기</button></div>
      <div id="pFound">${foundView()}</div>
    </section>`;
  if (el('insta')) window.ArvInsta?.mount(el('insta'), n);
  draw();
  if (scroll) el('nView').scrollIntoView({ block: 'start' });
}
const searchWords = n => n.original.title.replace(/\bNASA(['’]s)?\b/g, '').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(the|and|for|from|with|first|releases|images|image|photos|snaps|spots|nancy|grace|mission|becomes|completes|makes|history|helping|its|new)$/i.test(w)).slice(0, 3).join(' ');
function foundView() {
  if (!found) return '';
  return found.notes.map(x => `<p class="hint">${esc(x)}</p>`).join('') + `<div class="grid">${found.items.map((c, i) => `<div><img src="${esc(c.thumb)}" alt="${esc(c.title || '사진 후보')}" loading="lazy" referrerpolicy="no-referrer"><small><b>${esc(c.from)}</b><br>${esc(c.title)}<br>저작자: ${esc(c.credit || '표시 없음')}</small>${c.warnings.map(x => `<small class="warnline">⚠️ ${esc(x)}</small>`).join('')}<p>${link(c.page, '출처 확인')}</p><button type="button" data-act="ppick" data-i="${i}">이 사진 쓰기</button></div>`).join('')}</div>`;
}

async function api(body) {
  if (busy) return null;
  busy = true;
  msg('처리 중…');
  const r = await window.adminCall(body);
  busy = false;
  msg(r.ok ? '' : r.data.error);
  if (r.ok && r.data.news) {
    list = r.data.news;
    for (const set of [seen, picked]) for (const id of set) if (!byId(id)) set.delete(id);
    draw();
  }
  return r.ok ? r.data : null;
}
function edit(n) {
  editing = n.id || null;
  el('nEditor').hidden = false;
  el('nPaste').value = '';
  el('nPreviewBox').hidden = true;
  el('nChecked').checked = false;
  el('nWhen').value = '';
  el('nView').innerHTML = '';
  msg('');
  fill(n);
  bar();
  el('nEditor').scrollIntoView({ block: 'start' });
}
async function save() {
  const d = await api({ action: 'newsSave', id: editing, item: collect() });
  if (!d) return null;
  editing = current = d.saved;
  picked.delete(d.saved);
  msg(d.problems.length ? `초안으로 저장했습니다. 게시 전에 고칠 것: ${d.problems[0]}` : '초안으로 저장했습니다.');
  return d;
}
async function savePhoto(photo, done) {
  const id = current, d = await api({ action: 'newsPhoto', id, photo });
  if (!d) return;
  picked.delete(id);
  show(id);
  msg(done);
}

async function act(name, data) {
  const n = byId(current);
  if (name === 'edit') edit(n);
  else if (name === 'next') show(data.next, true);
  else if (name === 'off' && confirm('게시를 취소할까요?')) { if (await api({ action: 'newsUnpublish', id: n.id })) { show(n.id); msg('게시를 취소했습니다.'); } }
  else if (name === 'del' && confirm('이 글을 삭제할까요? 되돌릴 수 없습니다.')) { if (await api({ action: 'newsDelete', id: n.id })) { show(null); msg('삭제했습니다.'); } }
  else if (name === 'pfind') {
    const id = n.id, d = await api({ action: 'newsPhotos', url: n.url, query: el('pQuery').value });
    if (!d || current !== id) return;
    found = d.photos;
    el('pFound').innerHTML = foundView();
    msg(`사진 후보 ${found.items.length}개를 찾았습니다.`);
  } else if (name === 'ppick') {
    const c = found.items[data.i];
    await savePhoto({ url: c.url, credit: c.credit, license: c.license, page: c.page, title: c.title, caption: c.caption, altKo: `${n.ko.title} 관련 사진`, altEn: c.title || `Photo for ${n.en.title}` }, '사진을 넣었습니다. 저작자 표시와 설명을 확인해 주세요.');
  } else if (name === 'psave') await savePhoto({ ...n.photo, credit: el('pCredit').value, altKo: el('pAltKo').value, altEn: el('pAltEn').value }, '사진 정보를 저장했습니다.');
  else if (name === 'premove') await savePhoto(null, '사진을 뺐습니다.');
}

async function publishMany() {
  const ids = list.filter(n => picked.has(n.id) && n.status !== 'published').map(n => n.id);
  if (!ids.length) return msg('게시할 초안을 먼저 펼쳐 보고 체크해 주세요.');
  if (!el('nBatchOk').checked) return msg('원문 대조와 이용 조건 확인에 표시해 주세요.');
  const scheduled = el('nSchedule').open, start = el('nStart').value, perDay = scheduled ? Number(el('nPerDay').value) : 0;
  if (scheduled && (!start || !(perDay >= 1))) return msg('예약 시작 시각과 하루 게시 수를 입력해 주세요. 바로 게시하려면 ‘예약 게시’를 접어 주세요.');
  if (!confirm(scheduled ? `${ids.length}개를 하루 ${perDay}개씩 예약할까요?` : `${ids.length}개를 지금 게시할까요?`)) return;
  const d = await api({ action: 'newsPublishMany', ids, checked: true, publishAt: scheduled ? new Date(start).getTime() : 0, perDay });
  if (!d) return;
  d.done.forEach(id => picked.delete(id));
  el('nBatchOk').checked = false;
  show(current);
  msg(`${d.done.length}개를 ${scheduled ? '예약' : '게시'}했습니다.${d.failed.length ? ` 못 한 글 ${d.failed.length}개: ` + d.failed.map(f => `${f.title} — ${f.why}`).join(' / ') : ''}`);
}

function mount() {
  const area = (id, label, rows, hint) => `<label>${label}<textarea id="${id}" rows="${rows}" placeholder="${hint}"></textarea></label>`;
  el('news').innerHTML = `<h2>키즈 뉴스 검수</h2>
  <div class="tools"><button type="button" id="nSeed">출시용 초안 불러오기</button><button type="button" id="nFind">오늘의 후보 원문 찾기</button><button type="button" id="nNew">직접 새 글 쓰기</button></div>
  <ul id="nCand"></ul>
  <div class="work">
    <aside><div class="tools"><button type="button" id="nAll">전체 선택</button><button type="button" id="nNone" class="grey">선택 해제</button></div>
      <p class="hint">펼쳐 본 글만 체크할 수 있어요. ‘전체 선택’은 확인한 글 중 경고가 없는 초안만 고릅니다.</p><ul id="nList"></ul></aside>
    <div class="pane">
      <article id="nView"></article>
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
    </div>
  </div>
  <div class="actions">
    <div id="batchBar">
      <label class="check"><input type="checkbox" id="nBatchOk"> 선택한 글의 원문 이용 조건(공공누리 1유형 / NASA)과 사진을 확인했고, 원문과 대조했어요</label>
      <div class="tools"><span id="nSelected"></span><button type="button" id="nMany">선택한 글 게시</button><button type="button" id="nManyDel" class="red">선택 삭제</button></div>
      <details id="nSchedule"><summary>예약 게시 (펼치면 예약으로 처리)</summary><label>시작 시각<input id="nStart" type="datetime-local"></label><label>하루 게시 수<input id="nPerDay" type="number" min="1" max="10" value="2"></label></details>
    </div>
    <div id="editBar" hidden>
      <label class="check"><input type="checkbox" id="nChecked"> 원문 이용 조건(공공누리 1유형 표시 / NASA)을 확인했고, 글을 원문과 대조했어요</label>
      <div class="tools"><button type="button" id="nSave">초안 저장</button><button type="button" id="nPreview">아이 화면 미리보기</button><button type="button" id="nPublish">승인하고 게시</button><button type="button" id="nClose" class="grey">닫기</button></div>
      <label class="when">예약 시각 (비우면 바로 게시)<input id="nWhen" type="datetime-local"></label>
    </div>
    <p id="newsMsg" role="status" aria-live="polite"></p>
  </div>`;
  el('nSeed').onclick = async () => { const before = list.length, d = await api({ action: 'newsSeed' }); if (d) msg(list.length > before ? `초안 ${list.length - before}개를 불러왔습니다.` : '새로 불러올 초안이 없습니다.'); };
  el('nNew').onclick = () => { current = null; edit(empty()); };
  el('nFind').onclick = async () => {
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
      current = null;
      edit(n);
    };
  };
  el('nList').onclick = e => {
    const open = e.target.closest('[data-open]');
    if (open) return show(open.dataset.open, true);
    const id = e.target.dataset.pickid;
    if (id) { e.target.checked ? picked.add(id) : picked.delete(id); el('nBatchOk').checked = false; bar(); }
  };
  el('nView').onclick = e => { const b = e.target.closest('[data-act]'); if (b) act(b.dataset.act, b.dataset); };
  el('nAll').onclick = () => {
    const ok = list.filter(n => seen.has(n.id) && n.status !== 'published' && !notes(n).length);
    ok.forEach(n => picked.add(n.id));
    el('nBatchOk').checked = false;
    draw();
    const unseen = list.filter(n => !seen.has(n.id)).length, warned = list.filter(n => seen.has(n.id) && n.status !== 'published' && notes(n).length).length;
    msg(`${ok.length}개를 선택했습니다. 제외: 아직 안 펼친 글 ${unseen}개, 경고 있는 글 ${warned}개.`);
  };
  el('nNone').onclick = () => { picked.clear(); draw(); msg(''); };
  el('nMany').onclick = publishMany;
  el('nManyDel').onclick = async () => {
    if (!picked.size) return msg('삭제할 글을 체크해 주세요.');
    if (!confirm(`선택한 ${picked.size}개 글을 삭제할까요? 되돌릴 수 없습니다.`)) return;
    const count = picked.size;
    if (await api({ action: 'newsDeleteMany', ids: [...picked] })) { picked.clear(); show(byId(current) ? current : null); msg(`${count}개를 삭제했습니다.`); }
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
  el('nClose').onclick = () => { msg(''); show(current); };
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
    if (d) { show(editing); msg(when ? '예약했습니다.' : '게시했습니다. 1분 안에 아이 화면에 나옵니다.'); }
  };
  show(null);
  api({ action: 'newsList' });
}
window.KidNewsAdmin = { mount, warnings, parse };
})();

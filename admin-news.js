// 키즈 뉴스 검수 화면: 후보 → AI용 문장 복사 → 붙여 넣기 → 원문과 대조 → 미리보기 → 승인
(() => {
const TOPICS = ['우주', '과학', '동물·자연', '발명', '문화', '스포츠'];
const el = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const BANDS = [['ko', 'B', '한글 5~7살 (3~4문장)'], ['ko', 'C', '한글 8~10살 (6~8문장)'], ['en', 'B', 'English 5~7 (3~4)'], ['en', 'C', 'English 8~10 (6~8)']];
let list = [], editing = null;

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

const empty = () => ({ topic: '과학', source: '', license: '', url: '', original: { title: '', body: '' }, ko: { title: '', B: { s: [], w: [], q: [] }, C: { s: [], w: [], q: [] } }, en: { title: '', B: { s: [], w: [], q: [] }, C: { s: [], w: [], q: [] } } });
const lines = v => v.split('\n').map(s => s.trim()).filter(Boolean);
function collect() {
  const v = id => el(id).value.trim(), n = { topic: v('nTopic'), source: v('nSource'), license: v('nLicense'), url: v('nUrl'), original: { title: v('nOtitle'), body: v('nObody') }, ko: { title: v('nTko') }, en: { title: v('nTen') } };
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
  el('nTopic').value = n.topic; el('nSource').value = n.source; el('nLicense').value = n.license; el('nUrl').value = n.url;
  el('nOtitle').value = n.original.title; el('nObody').value = n.original.body; el('nTko').value = n.ko.title; el('nTen').value = n.en.title;
  for (const [lang, band] of BANDS) {
    const k = lang + band, l = n[lang][band];
    el(k + 's').value = l.s.join('\n');
    el(k + 'w').value = l.w.map(w => w.join(' | ')).join('\n');
    el(k + 'q').value = l.q.map(q => [q.q, ...q.o, q.a + 1].join(' | ')).join('\n');
  }
  const a = el('nLink');
  a.href = /^https?:\/\//.test(n.url) ? n.url : '#';
  a.hidden = !/^https?:\/\//.test(n.url);
  check();
}
function check() {
  const w = warnings(collect());
  el('nWarn').innerHTML = w.length ? `<b>확인할 것 ${w.length}개</b>${w.map(x => `<p>⚠️ ${esc(x)}</p>`).join('')}` : '<p>자동 점검에서 걸린 것은 없습니다. 원문과 직접 대조해 주세요.</p>';
}

const state = n => n.status !== 'published' ? '초안' : n.publishAt > Date.now() ? `예약 ${new Date(n.publishAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })}` : '게시 중';
function draw() {
  el('nList').innerHTML = list.length ? list.map(n => `<li><b>[${esc(state(n))}]</b> ${esc(n.ko.title || n.original.title)} <small>· ${esc(n.topic)}</small><br><button type="button" data-edit="${n.id}">검수·수정</button> ${n.status === 'published' ? `<button type="button" data-off="${n.id}">게시 취소</button>` : ''} <button type="button" data-del="${n.id}">삭제</button></li>`).join('') : '<li>저장된 글이 없습니다. “출시용 초안 불러오기”를 눌러 시작하세요.</li>';
}
async function api(body) {
  el('status').textContent = '처리 중…';
  const r = await window.adminCall(body);
  el('status').textContent = r.ok ? '' : r.data.error;
  if (r.ok && r.data.news) { list = r.data.news; draw(); }
  return r.ok ? r.data : null;
}
function open(n) {
  editing = n.id || null;
  el('nEditor').hidden = false;
  el('nPaste').value = '';
  el('nChecked').checked = false;
  el('nPreviewBox').hidden = true;
  fill(n);
  el('nEditor').scrollIntoView({ block: 'start' });
}
async function save() {
  const d = await api({ action: 'newsSave', id: editing, item: collect() });
  if (!d) return null;
  editing = d.saved;
  el('status').textContent = d.problems.length ? `초안으로 저장했습니다. 게시 전에 고칠 것: ${d.problems[0]}` : '초안으로 저장했습니다.';
  return d;
}

function mount() {
  const area = (id, label, rows, hint) => `<label>${label}<textarea id="${id}" rows="${rows}" placeholder="${hint}"></textarea></label>`;
  el('news').innerHTML = `<h2>키즈 뉴스 검수</h2>
  <button type="button" id="nSeed">출시용 초안 불러오기</button><button type="button" id="nFind">오늘의 후보 원문 찾기</button><button type="button" id="nNew">직접 새 글 쓰기</button>
  <ul id="nCand"></ul><ul id="nList"></ul>
  <section id="nEditor" hidden>
    <h2>글 검수</h2>
    <label>허용 주제<select id="nTopic">${TOPICS.map(t => `<option>${t}</option>`).join('')}</select></label>
    <label>출처<input id="nSource"></label><label>이용 조건<input id="nLicense"></label><label>원문 주소<input id="nUrl" type="url"></label>
    <p><a id="nLink" target="_blank" rel="noopener">원문 페이지 열기 ↗</a></p>
    <button type="button" id="nCopy">AI용 문장 복사</button>
    ${area('nPaste', 'AI가 만든 결과 붙여 넣기', 4, '{ "ko": …, "en": … }')}
    <button type="button" id="nApply">자동으로 정리하기</button>
    <div class="two">
      <div><h3>원문</h3><input id="nOtitle">${area('nObody', '', 24, '원문 본문')}</div>
      <div><h3>아이용 글</h3><label>한글 제목<input id="nTko"></label><label>English title<input id="nTen"></label>
      ${BANDS.map(([lang, band, name]) => `<details ${lang === 'ko' ? 'open' : ''}><summary>${name}</summary>${area(lang + band + 's', '문장 (한 줄에 하나)', 6, '')}${area(lang + band + 'w', '낱말 3개 (낱말 | 뜻)', 3, '')}${area(lang + band + 'q', '퀴즈 2개 (질문 | 보기1 | 보기2 | 보기3 | 정답번호)', 3, '')}</details>`).join('')}</div>
    </div>
    <div id="nWarn" role="status"></div>
    <button type="button" id="nSave">초안 저장</button><button type="button" id="nPreview">아이 화면 미리보기</button>
    <div id="nPreviewBox" hidden><select id="nPvBand"><option value="ko|6">한글 5~7살</option><option value="ko|9">한글 8~10살</option><option value="en|6">English 5~7</option><option value="en|9">English 8~10</option></select><iframe id="nFrame" title="아이 화면 미리보기"></iframe></div>
    <label class="check"><input type="checkbox" id="nChecked"> 원문 이용 조건(공공누리 1유형 표시 / NASA)을 확인했고, 글을 원문과 대조했어요</label>
    <label>예약 시각 (비워 두면 바로 게시)<input id="nWhen" type="datetime-local"></label>
    <button type="button" id="nPublish">승인하고 게시</button>
  </section>`;
  el('nSeed').onclick = () => api({ action: 'newsSeed' });
  el('nNew').onclick = () => open(empty());
  el('nFind').onclick = async () => {
    const d = await api({ action: 'newsCandidates' });
    if (!d) return;
    const { items, errors } = d.candidates;
    el('nCand').innerHTML = errors.map(e => `<li>⚠️ ${esc(e)}</li>`).join('') + (items.length ? items.map((c, i) => `<li><b>[${esc(c.topic)}]</b> ${esc(c.title)}<br><small>${esc(c.source)} · ${esc(c.date)}</small><br><button type="button" data-pick="${i}">이 원문으로 쓰기</button></li>`).join('') : '<li>오늘은 맞는 후보가 없습니다.</li>');
    el('nCand').onclick = e => {
      const i = e.target.dataset.pick;
      if (i === undefined) return;
      const c = items[i], n = empty();
      Object.assign(n, { topic: c.topic, source: c.source, license: c.license, url: c.url, original: { title: c.title, body: c.body } });
      open(n);
    };
  };
  el('nList').onclick = e => {
    const { edit, off, del } = e.target.dataset;
    if (edit) open(list.find(n => n.id === edit));
    else if (off && confirm('게시를 취소할까요?')) api({ action: 'newsUnpublish', id: off });
    else if (del && confirm('이 글을 삭제할까요? 되돌릴 수 없습니다.')) api({ action: 'newsDelete', id: del });
  };
  el('nCopy').onclick = async () => {
    const text = prompt_(collect().original);
    try { await navigator.clipboard.writeText(text); el('status').textContent = '복사했습니다. AI 앱에 붙여 넣으세요.'; }
    catch { el('nPaste').value = text; el('nPaste').select(); el('status').textContent = '자동 복사가 안 됩니다. 선택된 글을 직접 복사하세요.'; }
  };
  el('nApply').onclick = () => {
    try { const d = parse(el('nPaste').value); fill({ ...collect(), ko: d.ko, en: d.en }); el('status').textContent = '정리했습니다. 원문과 나란히 확인해 주세요.'; }
    catch { el('status').textContent = '결과를 읽지 못했습니다. { 로 시작하는 부분 전체를 붙여 넣어 주세요.'; }
  };
  el('nEditor').addEventListener('input', e => { if (!['nPaste', 'nChecked', 'nWhen', 'nPvBand'].includes(e.target.id)) { check(); el('nChecked').checked = false; } });
  el('nSave').onclick = save;
  const preview = () => {
    const [lang, age] = el('nPvBand').value.split('|');
    try { localStorage.setItem('kids-preview', JSON.stringify({ lang, age: Number(age), item: { ...collect(), id: 'preview', publishAt: Date.now() } })); } catch {}
    el('nPreviewBox').hidden = false;
    el('nFrame').src = '/?t=' + Date.now() + '#preview';
  };
  el('nPreview').onclick = preview;
  el('nPvBand').onchange = preview;
  el('nPublish').onclick = async () => {
    if (!el('nChecked').checked) return el('status').textContent = '원문 대조와 이용 조건 확인에 표시해 주세요.';
    const checked = true, when = el('nWhen').value;
    if (!await save()) return;
    const d = await api({ action: 'newsPublish', id: editing, checked, publishAt: when ? new Date(when).getTime() : 0 });
    if (d) { el('nEditor').hidden = true; el('nWhen').value = ''; el('status').textContent = when ? '예약했습니다.' : '게시했습니다. 1분 안에 아이 화면에 나옵니다.'; }
  };
  api({ action: 'newsList' });
}
window.KidNewsAdmin = { mount, warnings, parse };
})();

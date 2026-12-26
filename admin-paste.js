// 관리자 화면의 외부 AI용 문장, 붙여 넣은 답 읽기, 단계 설명. 이 화면은 AI를 부르지 않습니다. 글자를 복사하고 읽기만 합니다.
(() => {
const LANG = { ko: '한글', en: 'English' }, BAND = { B: '5~7살', C: '8~10살' }, COUNT = { B: [3, 4], C: [6, 8] };
// 이 표시 아래의 글은 AI가 쓴 것이라 원문 대조와 AI용 문장에서 뺍니다.
const MARK = '[AI 요약 — 원문 아님]';
const source = body => String(body).split(MARK)[0].trim();
const RULE = `지킬 것
- 아래 원문에 있는 사실만 쓰고, 숫자·이름·날짜는 원문 그대로 씁니다. 모르는 것은 쓰지 마세요.
- 원문 문장을 그대로 옮기지 말고 쉬운 말로 새로 씁니다.
- 죽음, 전쟁, 무기, 범죄, 사고, 재난, 술·담배, 정치인·선거 이야기는 넣지 마세요.
- 설명 없이 아래 모양의 JSON만 답하세요.`;
const LEVEL = `B는 5~7살용(3~4문장, 짧고 쉬운 말), C는 8~10살용(6~8문장)입니다. 문장은 모두 200자보다 짧게 씁니다.
B와 C마다 낱말 3개(본문에 나온 낱말, 쉬운 뜻)와 퀴즈 2개(보기 3개, a는 정답 순서로 0·1·2 중 하나, 정답 자리는 섞기)를 만듭니다.`;
const BODY = '{"s":["문장"],"w":[["낱말","뜻"],["낱말","뜻"],["낱말","뜻"]],"q":[{"q":"질문","o":["보기","보기","보기"],"a":0},{"q":"질문","o":["보기","보기","보기"],"a":2}]}';
const WQ = BODY.replace('"s":["문장"],', '');
const pack = body => `{"title":"제목","B":${body},"C":${body}}`;
const orig = n => `\n\n[원문 제목] ${n.original.title}\n[원문 본문]\n${source(n.original.body)}`;
const kid = (n, lang) => ['B', 'C'].map(b => `[${b}] ${n[lang][b].s.join(' ')}`).join('\n');
const KINDS = {
  all: ['어린이 글 전체', n => `아래 원문으로 어린이 뉴스를 한글과 영어로 만들어 주세요.\n${LEVEL}\n제목은 한글 60자, 영어 90자보다 짧게 씁니다.\n${RULE}\n{"ko":${pack(BODY)},"en":${pack(BODY)}}${orig(n)}`],
  sum: ['원문 요약', n => `아래 원문을 한국어 사실 목록으로 요약해 주세요. 8줄 이내로, 숫자·이름·날짜는 원문 그대로 씁니다.\n${RULE}\n{"summary":"한 줄에 사실 하나씩"}${orig(n)}`],
  en: ['영어 번역', n => `아래 어린이 글을 쉬운 영어로 옮겨 주세요.\n${LEVEL}\n${RULE}\n{"en":${pack(BODY)}}\n\n[한글 제목] ${n.ko.title}\n${kid(n, 'ko')}${orig(n)}`],
  quiz: ['낱말·퀴즈', n => `아래 어린이 글에 맞는 낱말과 퀴즈만 만들어 주세요. 글은 바꾸지 마세요.\nB와 C마다 낱말 3개와 퀴즈 2개(보기 3개, a는 0·1·2)를 만듭니다.\n${RULE}\n{"ko":{"B":${WQ},"C":${WQ}},"en":{"B":${WQ},"C":${WQ}}}\n\n[한글]\n${kid(n, 'ko')}\n[English]\n${kid(n, 'en')}`],
  alt: ['사진 설명', n => `함께 붙인 사진을 보고 설명을 써 주세요. (이 문장과 사진을 함께 AI에 넣으세요)\n보이는 것만 한 문장으로 쓰고, 사람 이름은 짐작하지 마세요. 한글 60자, 영어 120자 이내로 씁니다.\n설명 없이 아래 모양의 JSON만 답하세요.\n{"photo":{"altKo":"한글 설명","altEn":"English description"}}\n\n[글 제목] ${n.ko.title || n.original.title}`],
  insta: ['인스타 글', n => `아래 어린이 뉴스를 부모님께 소개하는 인스타그램 글을 한국어로 써 주세요.\n5줄 이내, 해시태그 5개 이내로 씁니다. 글에 없는 사실이나 "최고·1위" 같은 과장은 쓰지 마세요.\n마지막에 "프로필 링크 arvoel.com"과 "출처: ${n.source}"를 넣어 주세요. JSON이 아니라 글만 답하세요.\n\n[제목] ${n.ko.title}\n${kid(n, 'ko')}`]
};
const MANY = `공공기관 자료로 어린이 뉴스를 여러 편 만들어 주세요. 원문은 아래에 붙인 것만 쓰고, 주소를 지어내지 마세요.
원문은 nasa.gov, noaa.gov, nps.gov, fws.gov, korea.kr(공공누리 1유형)만 됩니다.
topic은 우주, 과학, 동물·자연, 발명, 문화, 스포츠 중 하나입니다. date는 원문 날짜(2026-01-31 모양)입니다.
original.body에는 원문에서 확인한 사실을 적습니다.
${LEVEL}
${RULE}
[{"topic":"과학","source":"기관 이름","license":"이용 조건","url":"https://원문 주소","date":"2026-01-31","original":{"title":"원문 제목","body":"원문의 사실"},"ko":${pack(BODY)},"en":${pack(BODY)}}]

[원문 1] 주소:
날짜:
본문:

[원문 2] 주소:
날짜:
본문:`;

// 앞뒤 설명과 코드 표시를 버리고 JSON만 꺼냅니다. 못 읽으면 어디가 문제인지 한국어로 알려 줍니다.
function read(text) {
  const t = String(text), a = t.search(/[{[]\s*["{[]/);
  if (!t.trim()) throw new Error('붙여 넣은 글이 없습니다.');
  if (a < 0) throw new Error('{ 로 시작하는 부분이 없습니다. AI 답 전체를 복사했는지 확인하세요.');
  let depth = 0, quoted = false, end = -1;
  for (let i = a; i < t.length; i++) {
    const c = t[i];
    if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === '{' || c === '[') depth++;
    else if ((c === '}' || c === ']') && !--depth) { end = i; break; }
  }
  const raw = t.slice(a, end < 0 ? t.length : end + 1);
  for (const x of [raw, raw.replace(/,(\s*[}\]])/g, '$1'), raw.replace(/[“”]/g, '"').replace(/,(\s*[}\]])/g, '$1')]) try { return JSON.parse(x); } catch {}
  if (end < 0) throw new Error('답이 중간에 끊겼거나 따옴표·괄호가 빠졌습니다. AI에 “이어서 전체를 다시 써 줘”라고 해 보세요.');
  let at = -1;
  try { JSON.parse(raw); } catch (e) { at = Number(e.message.match(/position (\d+)/)?.[1] ?? -1); }
  throw new Error(`쉼표나 따옴표가 잘못됐습니다.${at >= 0 ? ` 이 근처를 보세요: …${raw.slice(Math.max(0, at - 25), at + 25)}…` : ''}`);
}

const str = v => typeof v === 'string' && v.trim() !== '';
// 부분마다 모양을 살펴 틀린 곳을 알려 줍니다.
const CHECK = {
  s: (v, b) => !Array.isArray(v) || !v.every(str) ? ['문장이 목록 모양이 아닙니다.'] : [...(v.length < COUNT[b][0] || v.length > COUNT[b][1] ? [`문장이 ${v.length}개입니다. ${COUNT[b].join('~')}개여야 합니다.`] : []), ...(v.some(x => x.length > 200) ? ['200자가 넘는 문장이 있습니다.'] : [])],
  w: v => !Array.isArray(v) || v.length !== 3 ? [`낱말이 ${Array.isArray(v) ? v.length : 0}개입니다. 3개여야 합니다.`] : v.flatMap((w, i) => Array.isArray(w) && str(w[0]) && str(w[1]) ? [] : [`낱말 ${i + 1}에 낱말이나 뜻이 없습니다.`]),
  q: v => !Array.isArray(v) || v.length !== 2 ? [`퀴즈가 ${Array.isArray(v) ? v.length : 0}개입니다. 2개여야 합니다.`] : v.flatMap((q, i) => [...(str(q?.q) ? [] : [`퀴즈 ${i + 1}에 질문이 없습니다.`]), ...(Array.isArray(q?.o) && q.o.length === 3 && q.o.every(str) ? [] : [`퀴즈 ${i + 1}의 보기가 3개가 아닙니다.`]), ...([0, 1, 2].includes(q?.a) ? [] : [`퀴즈 ${i + 1}의 정답 번호가 없거나 틀립니다.`])])
};
const PART = { s: '문장', w: '낱말', q: '퀴즈' };
const textProblems = n => Object.keys(LANG).flatMap(l => [...(str(n[l]?.title) ? [] : [{ at: 'T' + l, text: `${LANG[l]} 제목이 없습니다.` }]), ...['B', 'C'].flatMap(b => Object.keys(CHECK).flatMap(k => CHECK[k](n[l]?.[b]?.[k], b).map(x => ({ at: l + b + k, text: `${LANG[l]} ${BAND[b]}: ${x}` }))))]);

// 붙여 넣은 부분만 바꿉니다. 모양이 틀린 부분은 넣지 않고 이유를 돌려줍니다.
function merge(old, d) {
  const n = structuredClone(old), done = [], bad = [], photo = {};
  if (Array.isArray(d)) { if (d.length === 1) d = d[0]; else throw new Error('글이 여러 편입니다. 글 목록 화면의 “여러 편 한 번에 넣기”를 쓰세요.'); }
  for (const l of Object.keys(LANG)) {
    if (!d[l] || typeof d[l] !== 'object') continue;
    if (str(d[l].title)) { n[l].title = d[l].title.trim(); done.push(`${LANG[l]} 제목`); }
    for (const b of ['B', 'C']) for (const k of Object.keys(CHECK)) {
      let v = d[l][b]?.[k];
      if (v === undefined) continue;
      if (k === 'q' && Array.isArray(v)) v = v.map(q => ({ ...q, a: q?.a === null || q?.a === '' || q?.a === undefined ? -1 : Number(q.a) }));
      const why = CHECK[k](v, b), name = `${LANG[l]} ${BAND[b]}`;
      if (why.length) bad.push(...why.map(x => `${name}: ${x}`)); else { n[l][b][k] = v; done.push(`${name} ${PART[k]}`); }
    }
  }
  const sum = Array.isArray(d.summary) ? d.summary.join('\n') : d.summary;
  if (str(sum)) { n.original.body = `${source(n.original.body)}\n\n${MARK}\n${sum.trim()}`.trim(); done.push('원문 요약'); }
  for (const k of ['altKo', 'altEn']) if (str(d.photo?.[k])) { photo[k] = d.photo[k].trim(); done.push(k === 'altKo' ? '사진 설명(한글)' : '사진 설명(English)'); }
  if (!done.length && !bad.length) bad.push('넣을 수 있는 칸을 찾지 못했습니다. ko, en, summary, photo 중 하나가 있어야 합니다.');
  return { n, done, bad, photo };
}
const repair = (bad, text) => `방금 준 답에 틀린 곳이 있습니다. 아래를 고쳐 JSON 전체를 다시 써 주세요. 설명은 쓰지 마세요.\n${bad.map(x => `- ${x}`).join('\n')}\n\n[방금 준 답]\n${text}`;

// 단계 설명: [할 일, 누를 버튼, 잘 됐을 때, 자주 나는 문제와 해결]
const GUIDE = {
  1: ['원문 고르기', '공공기관 원문을 열어 제목·본문·날짜·이용 조건을 옮깁니다. 글 목록의 “오늘의 원문 후보 찾기”에서 고르면 저절로 채워집니다.', '없음 (빈칸 채우기)', '위쪽 ①에 ✓ 가 생깁니다.', ['원문 주소는 korea.kr, nasa.gov, noaa.gov, nps.gov, fws.gov 만 됩니다.', 'korea.kr 글은 페이지 아래에 “공공누리 1유형”이 있어야 합니다.', '날짜가 없으면 원문 페이지의 게시일이나 수정일을 적습니다.']],
  2: ['외부 AI에 부탁하기', '필요한 것의 복사 버튼을 누르고, 쓰시는 AI 앱에 붙여 넣어 답을 받습니다. 처음이라면 “어린이 글 전체”를 쓰세요.', '어린이 글 전체 (또는 필요한 것)', '“복사했습니다”가 나오고, AI가 { 로 시작하는 답을 줍니다.', ['복사가 안 되면 아래에 나온 글을 길게 눌러 직접 복사합니다.', 'AI가 설명만 하면 “JSON만 답해 줘”라고 다시 말합니다.', '이 화면은 AI를 부르지 않아 토큰을 쓰지 않습니다.']],
  3: ['결과 붙여 넣기', 'AI 답 전체를 붙여 넣고 정리하기를 누릅니다. 앞뒤 설명이 섞여도 됩니다. 일부만 붙여 넣으면 그 칸만 바뀝니다.', '자동으로 정리하기', '“넣은 칸”에 바뀐 곳이 나오고 아래 칸이 채워집니다.', ['빨간 글이 나오면 “고쳐 달라는 문장 복사”를 눌러 AI에 다시 보냅니다.', '한두 글자만 틀렸다면 아래 칸에서 직접 고치는 것이 빠릅니다.', '정답 번호는 화면에서는 1~3으로 적습니다.']],
  4: ['사진 주소 넣기 (선택)', '사진의 주소를 붙여 넣고 저작자, 이용 조건, 사진이 있던 페이지를 적습니다. 사진이 없으면 아르볼 그림이 나옵니다.', '사진 저장', '사진 미리보기가 나오고 “사진을 저장했습니다”가 보입니다.', ['컴퓨터: 사진에서 오른쪽 클릭 → “이미지 주소 복사”.', '휴대폰: 사진을 길게 누르기 → “새 탭에서 이미지 열기” → 주소창 복사.', '저작자가 SpaceX처럼 다른 곳이면 넣을 수 없습니다. 다른 사진을 고르세요.']],
  5: ['원문과 대조하기', '왼쪽 원문과 오른쪽 아이 글을 견주어 숫자·이름·날짜가 같은지 봅니다. 다 봤으면 확인란에 표시합니다.', '확인란 표시', '노란 칸에 걸린 것이 없고 확인란이 켜집니다.', ['“원문에 없는 숫자”가 나오면 단위를 바꾼 것인지, 틀린 것인지 확인합니다.', '글을 고치면 확인란이 꺼집니다. 다시 보고 표시하세요.', '자동 점검은 참고용이라 모든 잘못을 찾지는 못합니다.']],
  6: ['아이 화면 미리보기', '나이와 언어를 바꿔 가며 아이에게 보일 모습을 확인합니다.', '미리보기 열기', '휴대폰 모양 안에 글이 나옵니다.', ['빈 화면이면 버튼을 한 번 더 누릅니다.', '미리보기의 도장과 기록은 저장되지 않습니다.']],
  7: ['게시 또는 예약', '바로 내보내려면 지금 게시, 나중에 내보내려면 날짜를 고르고 예약합니다.', '지금 게시 / 이 날짜로 예약', '“게시했습니다” 또는 “예약했습니다”가 나옵니다. 아이 화면에는 1~2분 안에 나옵니다.', ['막히면 “아직 할 일”을 눌러 빠진 칸으로 갑니다.', '잘못 게시했으면 글 목록에서 “게시 취소”를 누릅니다.']],
  list: ['글 목록 쓰는 법', '초안을 훑어보고 체크한 뒤 아래 막대에서 한 번에 게시하거나 예약합니다.', '문제없는 글 모두 선택 → 하루씩 예약', '글이 “예약” 칸으로 옮겨집니다.', ['여러 편을 하루 한 편씩 내려면 초록 버튼이 아니라 “하루씩 예약”을 누르세요.', '“꼭 고칠 것”이 있는 글은 게시되지 않습니다.', '예약 날짜는 “예약” 칸에서 글마다 바꿀 수 있습니다.']],
  many: ['여러 편 한 번에 넣기', '문장을 복사해 원문과 함께 AI에 넣고, 받은 답을 붙여 넣습니다.', '초안으로 저장', '저장한 편수가 나오고 초안 칸에 글이 생깁니다.', ['AI가 원문 주소를 지어낼 수 있습니다. 저장한 뒤 글마다 원문 링크를 꼭 열어 보세요.', '이미 있는 원문 주소는 건너뜁니다.', '답이 끊기면 두세 편씩 나눠서 부탁하세요.']],
  insta: ['인스타 올리는 법', '게시 중인 글을 고르고 카드 그림을 만들어 저장한 뒤, 인스타 앱에서 직접 올립니다.', '카드 만들기 → 그림 저장 → 글 복사', '카드 그림이 나오고 “복사했습니다”가 보입니다.', ['사진에 경고가 있으면 카드에는 글만 들어갑니다.', '글을 다르게 쓰고 싶으면 “외부 AI용 문장 복사”를 쓰세요.']],
  notice: ['공지 쓰는 법', '공지 내용을 쓰고 필요하면 만족도 조사를 붙입니다.', '공지 게시', '아래 “게시 중인 공지”에 나옵니다. 사이트에는 1분 안에 보입니다.', ['공지를 삭제하면 설문 결과도 함께 지워집니다. 먼저 CSV로 내려받으세요.']],
  users: ['유저 관리 보는 법', '키즈 프로필마다 접속수, 체류시간, 도장을 봅니다. 아이가 입력한 별명과 번호로 나옵니다. 별명이 없거나 새 안내 뒤에 저장하지 않은 유저는 캐릭터 이름으로 나옵니다.', '새로 불러오기', '유저 목록과 요약이 나옵니다.', ['체류시간은 마지막으로 누른 시각에서 들어온 시각을 뺀 추정값입니다. 30분 넘게 조작이 없으면 새 접속으로 셉니다.', '도장 개수는 아이가 마지막으로 접속했을 때의 값입니다.', '이상한 별명은 "순위에서 숨기기"를 누르세요. 순위표에는 10분 안에 반영됩니다.', '180일 동안 접속하지 않은 유저는 저절로 지워집니다.']],
  logs: ['접속 기록 보는 법', '최근 30일 접속을 불러와 별명·국가로 찾습니다.', '기록 불러오기', '표에 기록이 나옵니다.', ['30일이 지난 기록은 저절로 지워집니다.', '검색으로 바로 들어온 동화·안내 페이지 방문은 여기에 없습니다.']]
};
const KEY = 'admin-help', saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
function guide(id) {
  const [name, todo, button, good, tips] = GUIDE[id];
  return `<details class="guide" data-guide="${id}" ${saved()[id] === false ? '' : 'open'}><summary>📘 ${name} 설명</summary><dl><dt>할 일</dt><dd>${todo}</dd><dt>누를 버튼</dt><dd>${button}</dd><dt>잘 됐을 때</dt><dd>${good}</dd><dt>막힐 때</dt><dd><ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul></dd></dl></details>`;
}
document.addEventListener('toggle', e => { const id = e.target.dataset?.guide; if (id) try { localStorage.setItem(KEY, JSON.stringify({ ...saved(), [id]: e.target.open })); } catch {} }, true);

async function copy(text, area, say) {
  try { await navigator.clipboard.writeText(text); area.hidden = true; say('복사했습니다. 쓰시는 AI 앱에 붙여 넣으세요.'); }
  catch { area.value = text; area.hidden = false; area.select(); say('자동 복사가 안 됩니다. 아래 글을 직접 복사하세요.'); }
}
window.ArvPaste = { KINDS, MANY, read, merge, repair, textProblems, guide, GUIDE, copy, source };
})();

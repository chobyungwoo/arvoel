// 게시(승인)한 뉴스를 인스타그램 @arvoel.news 에 올릴 카드 그림과 글로 만듭니다. 올리는 것은 사람이 직접 합니다.
(() => {
const W = 1080, H = 1350, FONT = '"Apple SD Gothic Neo", "Noto Sans KR", system-ui, sans-serif';
const load = src => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });
const dateText = (d, lang) => d ? new Date(d + 'T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-GB' : 'ko-KR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }) : '';
const TAGS = { ko: '#아르볼 #어린이뉴스 #키즈뉴스 #초등읽기', en: '#arvoel #kidsnews #learnenglish #readingforkids' };
const TOPIC_TAGS = { '우주': ['#우주', '#space'], '과학': ['#과학', '#science'], '동물·자연': ['#자연관찰', '#nature'], '발명': ['#발명', '#inventions'], '문화': ['#문화', '#culture'], '스포츠': ['#스포츠', '#sports'] };

const caption = (n, lang) => {
  const ko = lang === 'ko', l = n[lang].B;
  return [`📰 ${n[lang].title}`, '', l.s.join(' '), '', (ko ? '오늘의 낱말: ' : "Today's words: ") + l.w.map(w => w[0]).join(', '),
    `${ko ? '퀴즈' : 'Quiz'}: ${l.q[0]?.q || ''}`, '', ko ? '아이와 함께 읽기 👉 프로필 링크 arvoel.com' : 'Read it together 👉 link in bio: arvoel.com',
    `${ko ? '출처' : 'Source'}: ${n.source}${n.date ? ` (${dateText(n.date, lang)})` : ''}. ${ko ? '원문을 바탕으로 아르볼이 쉽게 다시 썼어요.' : 'Rewritten in easy words by Arvoel.'}`,
    '', `${TAGS[lang]} ${TOPIC_TAGS[n.topic]?.[ko ? 0 : 1] || ''}`].join('\n');
};

// 낱말 단위로 줄을 나눕니다. 한 낱말이 너무 길면 글자 단위로 자릅니다.
function wrap(x, text, width) {
  const out = [];
  let line = '';
  for (const word of String(text).split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (x.measureText(next).width <= width) { line = next; continue; }
    if (line) out.push(line);
    line = '';
    for (const ch of word) { if (x.measureText(line + ch).width > width) { out.push(line); line = ''; } line += ch; }
  }
  if (line) out.push(line);
  return out;
}

async function card(n, lang, photo) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), l = n[lang].B;
  c.width = W; c.height = H;
  x.fillStyle = '#fff7d6'; x.fillRect(0, 0, W, H);
  const logo = await load('/logo-arv.png').catch(() => null);
  if (logo) x.drawImage(logo, 60, 50, 330, 330 * logo.height / logo.width);
  x.textBaseline = 'alphabetic';
  const write = (text, y, size, { color = '#1d2150', weight = 700, align = 'left', max = 3, left = 60 } = {}) => {
    x.font = `${weight} ${size}px ${FONT}`; x.fillStyle = color; x.textAlign = align;
    for (const line of wrap(x, text, W - 120).slice(0, max)) { x.fillText(line, align === 'right' ? W - 60 : left, y); y += size * 1.35; }
    return y;
  };
  write(lang === 'ko' ? '오늘의 어린이 뉴스' : 'Kids news today', 115, 36, { align: 'right' });
  let y = 190;
  if (photo) {
    const h = 580, s = Math.max((W - 120) / photo.width, h / photo.height), sw = (W - 120) / s, sh = h / s;
    x.drawImage(photo, (photo.width - sw) / 2, (photo.height - sh) / 2, sw, sh, 60, y, W - 120, h);
    write(`${lang === 'ko' ? '사진' : 'Photo'}: ${n.photo.credit}`, y + h + 34, 24, { color: '#4a506f', weight: 400, align: 'right', max: 1 });
    y += h + 110;
  } else y = 320;
  y = write(n[lang].title, y, 62, { max: 2 }) + 20;
  for (const s of l.s.slice(0, photo ? 3 : 4)) y = write(s, y, photo ? 36 : 44, { weight: 400, max: photo ? 2 : 3 }) + 8;
  x.fillStyle = '#1d2150'; x.fillRect(0, H - 130, W, 130);
  write(`${lang === 'ko' ? '출처' : 'Source'}: ${n.source} ${dateText(n.date, lang)}`, H - 80, 26, { color: '#cfd5ee', weight: 400, max: 1 });
  write('arvoel.com · @arvoel.news', H - 35, 36, { color: '#ffd23f', max: 1 });
  return new Promise(done => c.toBlob(done, 'image/png'));
}

async function copy(text, area, say) {
  try { await navigator.clipboard.writeText(text); say('복사했습니다.'); }
  catch { area.value = text; area.hidden = false; area.select(); say('자동 복사가 안 됩니다. 선택된 글을 직접 복사하세요.'); }
}

function mount(box, n) {
  box.innerHTML = `<h4>인스타 게시물 (@arvoel.news)</h4>
    <p class="hint">카드 그림을 저장해 인스타에 올리고, 글을 붙여 넣으세요. 스토리에는 ‘뉴스 주소’를 링크 스티커로 붙이면 이 뉴스로 바로 옵니다.</p>
    <div class="tools"><select aria-label="게시물 언어"><option value="ko">한글</option><option value="en">English</option></select><button type="button" data-i="make">카드 만들기</button><button type="button" data-i="caption" class="grey">글 복사</button><button type="button" data-i="link" class="grey">뉴스 주소 복사</button><button type="button" data-i="ask" class="grey">외부 AI용 문장 복사</button></div>
    <p class="msg" role="status"></p><div class="out"></div><textarea rows="8" readonly hidden aria-label="복사할 글"></textarea>`;
  const q = s => box.querySelector(s), say = t => { q('.msg').textContent = t; };
  box.onclick = async e => {
    const what = e.target.dataset.i, lang = q('select').value;
    if (!what) return;
    if (what === 'caption') return copy(caption(n, lang), q('textarea'), say);
    if (what === 'link') return copy(`https://www.arvoel.com/#today/${n.id}`, q('textarea'), say);
    if (what === 'ask') return copy(window.ArvPaste.KINDS.insta[1](n), q('textarea'), say);
    say('만드는 중…');
    let photo = null, note = '';
    if (n.photo && n.photo.warnings?.length) note = ' 경고가 있는 사진은 카드에 넣지 않았어요.';
    else if (n.photo) {
      const r = await window.adminCall({ action: 'newsPhotoData', id: n.id });
      photo = r.ok ? await load(r.data.image).catch(() => null) : null;
      if (!photo) note = ' 사진을 받아오지 못해 글만 넣었어요.';
    }
    const blob = await card(n, lang, photo), url = URL.createObjectURL(blob);
    q('.out').innerHTML = `<img alt="인스타 카드 미리보기" src="${url}"><a class="dl" href="${url}" download="arvoel-${n.id}-${lang}.png">그림 저장 ⬇</a>`;
    say('카드를 만들었습니다.' + note);
  };
}
window.ArvInsta = { mount, caption };
})();

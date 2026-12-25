// 오늘 소식으로 어린이 학습 글 5개를 만듭니다. AI를 쓰지 않고 정해진 규칙으로 만듭니다.
// 한글: 정책브리핑 정책뉴스 API(공공누리 1유형, 출처표시). 공공데이터포털 인증키(DATA_GO_KR_KEY)가 필요합니다.
// 영어: NASA 보도자료 RSS. 사진은 가져오지 않습니다.
const KO_API = 'https://apis.data.go.kr/1371000/policyNewsService2/policyNewsList2';
const EN_FEED = 'https://www.nasa.gov/news-release/feed/';

// 아이에게 맞지 않는 주제는 제목이나 본문에 있으면 통째로 뺍니다.
const BLOCK = {
  ko: /사망|살인|살해|자살|자해|성범죄|성폭|성착취|마약|폭력|폭행|학대|범죄|피살|총격|테러|전쟁|미사일|도박|음주|흡연|담배|참사|추락|붕괴|화재|익사|실종|사기|피싱|구속|징역|혐의|탄핵|선거|대통령|총리|장관|정당|국회/,
  en: /\b(death|dead|die[sd]?|kill|murder|suicide|abuse|drug|weapon|war|missile|shoot|attack|crash|victim|assault|gambl|alcohol|tobacco|president|congress|election)/i
};
// 제목으로 고릅니다. 어려운 제도·경제 기사는 빼고, 아이가 흥미를 가질 주제를 앞에 둡니다.
const HARD = /금리|물가|부담금|부과금|요금|가격|과태료|세금|세제|예산|재정|등록금|보험|연금|임금|고용|일자리|대출|부동산|주택|주가|증시|환율|관세|통상|수출|수입|투자|규제|법안|개정|시행령|입법|외교|회담|협력|협상|국방|북한|단속|위반|처벌|감염|질병|환자|피해|사고|재난|수급|지원금|보조금|산업|기업|경제|금융|채무|노동|의결|위원회/;
const FUN = /어린이|아이들|학교|방학|동물|식물|곤충|새 |숲|바다|갯벌|강 |우주|별|달 |과학|로봇|날씨|눈길|함박눈|겨울|여름|봄맞이|가을|성탄|새해|설날|추석|도서관|독서|그림책|박물관|미술관|문화유산|국가유산|전통|축제|놀이|체험|환경|재활용|생태|음식|농촌|체육|운동|올림픽|공원|여행|한글/;
export function pick(news) {
  const score = n => (FUN.test(n.title) ? 2 : 0) - (HARD.test(n.title) ? 10 : 0);
  return news.filter(n => score(n) >= 0).sort((a, b) => score(b) - score(a));
}

const STOP = new Set('about after also been before being between from have into more most other over such than that their them then there these they this those through under were what when where which while will with would nasa said says agency'.split(' '));

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', middot: '·', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' };
const decode = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== '#') return NAMED[e] ?? m;
  const n = /x/i.test(e[1]) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const raw = (xml, tag) => (xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
const plain = html => decode(decode(html)
  .replace(/<(script|style|figure|figcaption|table)[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, '\n')
  .replace(/<[^>]*>/g, ' ')).replace(/[^\S\n]+/g, ' ').trim();

function sentences(body, lang) {
  const list = body.split('\n').flatMap(line => line.split(/(?<=[.!?])\s+(?=["“‘A-Z가-힣0-9])/)).map(s => s.trim());
  return list.filter(s => lang === 'ko'
    ? s.length >= 20 && s.length <= 110 && /(다|요)\.$/.test(s) && !/[ⓒ©=@■◇▶※△]|저작권|무단|기자|사진|문의/.test(s)
    : s.length >= 30 && s.split(' ').length <= 26 && /[.!?]$/.test(s) && /^["“A-Z]/.test(s) && !/https?:|@|©|credit|for more|media|contact/i.test(s));
}

const hash = s => [...s].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);
const bare = w => w.replace(/^[^A-Za-z가-힣]+|[^A-Za-z가-힣]+$/g, '');
const usable = (w, lang) => lang === 'ko' ? /^[가-힣]{3,7}$/.test(w) : /^[A-Za-z]{4,12}$/.test(w) && !STOP.has(w.toLowerCase());

// 글에 나온 낱말을 빈칸으로 만들고, 보기는 같은 글의 다른 낱말에서 고릅니다.
// 한글은 조사가 같은 낱말끼리 보기를 만듭니다. 모양이 다르면 정답이 바로 보이기 때문입니다.
const JOSA = [/(을|를)$/, /(은|는)$/, /(이|가)$/, /에서$/, /(으로|로)$/, /(와|과)$/, /에$/, /의$/];
const VERB = /(하|되|있|없|았|었|였|겠|받|같|높|낮|많)(은|는|이|을)$|(다|며|고|면|지|서|해|게)$/;
const josa = w => VERB.test(w) || /(에서|에|으로|로)(은|는)$/.test(w) ? -1 : JOSA.findIndex(r => r.test(w));

function makeQuiz(list, lang, all = list) {
  if (lang === 'ko') {
    const words = [...new Set(all.flatMap(s => s.split(' ').map(bare)).filter(w => usable(w, lang) && josa(w) >= 0))];
    const used = new Set(), quiz = [];
    for (const s of list) {
      if (quiz.length === 3) break;
      const fits = s.split(' ').map(bare).filter(w => words.includes(w) && !used.has(w) && s.split(w).length === 2
        && words.filter(o => josa(o) === josa(w) && !s.includes(o)).length >= 2);
      if (!fits.length) continue;
      const answer = fits[hash(s) % fits.length];
      const options = words.filter(o => josa(o) === josa(answer) && !s.includes(o))
        .sort((a, b) => Math.abs(a.length - answer.length) - Math.abs(b.length - answer.length) || hash(a + s) - hash(b + s)).slice(0, 2);
      used.add(answer);
      const at = hash(answer) % 3;
      options.splice(at, 0, answer);
      quiz.push({ q: '빈칸에 들어갈 말은? ' + s.replace(answer, '_____'), options, answer: at });
    }
    if (quiz.length === 3) return quiz;
  }
  const pool = [...new Set(list.flatMap(s => s.split(' ').map(bare)).filter(w => usable(w, lang)))];
  const used = new Set();
  const quiz = [];
  for (const s of list) {
    if (quiz.length === 3) break;
    const words = s.split(' ').map(bare).filter(w => usable(w, lang) && !used.has(w) && s.split(w).length === 2);
    if (!words.length) continue;
    const answer = words[hash(s) % words.length];
    const others = pool.filter(w => !s.toLowerCase().includes(w.toLowerCase()))
      .sort((a, b) => Math.abs(a.length - answer.length) - Math.abs(b.length - answer.length) || hash(a + s) - hash(b + s)).slice(0, 2);
    if (others.length < 2) continue;
    used.add(answer);
    const at = hash(answer) % 3;
    const options = [...others];
    options.splice(at, 0, answer);
    quiz.push({ q: (lang === 'ko' ? '빈칸에 들어갈 말은? ' : 'Fill in the blank: ') + s.replace(answer, '_____'), options, answer: at });
  }
  return quiz;
}

export function lesson({ id, title, body, date }, lang) {
  if (!title || BLOCK[lang].test(title + ' ' + body)) return null;
  const all = sentences(body, lang);
  // 한글은 짧은 문장을 먼저 골라 원래 순서대로 보여줍니다.
  const short = [...all].sort((a, b) => a.length - b.length).slice(0, 6);
  const list = lang === 'ko' ? all.filter(x => short.includes(x)).slice(0, 6) : all.slice(0, 6);
  const quiz = makeQuiz(list, lang, all);
  if (list.length < 3 || quiz.length < 3) return null;
  return {
    id: `today-${lang}-${id}`, lang, title, date, auto: true,
    source: lang === 'ko' ? '대한민국 정책브리핑(korea.kr)' : 'NASA (nasa.gov)',
    levels: { easy: list.filter(x => [...list].sort((a, b) => a.length - b.length).slice(0, 3).includes(x)), normal: list },
    words: {}, quiz
  };
}

const day = back => new Date(Date.now() + 9 * 3600e3 - back * 86400e3).toISOString().slice(0, 10).replaceAll('-', '');

async function load(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (arvoel.com)' }, signal: AbortSignal.timeout(8000) });
  const text = await r.text();
  // 거절 이유가 본문에 있으면 함께 알려 원인을 바로 찾습니다.
  if (!r.ok) throw new Error(`HTTP ${r.status} ${raw(text, 'returnAuthMsg') || raw(text, 'resultMsg') || plain(text)}`.trim());
  return text;
}

async function korean(key) {
  // 인증키는 '디코딩' 키와 '인코딩' 키 어느 쪽을 넣어도 되게 합니다.
  const encoded = key.includes('%') ? key : encodeURIComponent(key);
  const xml = await load(`${KO_API}?serviceKey=${encoded}&startDate=${day(2)}&endDate=${day(0)}`);
  if (!/<resultCode>\s*0+\s*<\/resultCode>/.test(xml)) throw new Error(raw(xml, 'resultMsg') || raw(xml, 'returnAuthMsg') || 'API error');
  return (xml.match(/<NewsItem>[\s\S]*?<\/NewsItem>/g) ?? []).map(item => {
    const d = raw(item, 'ApproveDate').match(/^(\d\d)\/(\d\d)\/(\d{4})/);
    return { id: raw(item, 'NewsItemId'), title: plain(raw(item, 'Title')), body: plain(raw(item, 'DataContents')), date: d ? `${d[3]}-${d[1]}-${d[2]}` : '', order: raw(item, 'ApproveDate').replace(/^(\d\d)\/(\d\d)\/(\d{4})/, '$3$1$2') };
  }).sort((a, b) => b.order.localeCompare(a.order));
}

async function english() {
  const xml = await load(EN_FEED);
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? []).map(item => {
    const link = raw(item, 'link'), time = Date.parse(raw(item, 'pubDate'));
    return { id: hash(link).toString(36), title: plain(raw(item, 'title')), body: plain(raw(item, 'content:encoded') || raw(item, 'description')), date: time ? new Date(time).toISOString().slice(0, 10) : '' };
  });
}

export default async function handler(req, res) {
  const lang = req.query?.lang === 'en' ? 'en' : 'ko';
  const key = process.env.DATA_GO_KR_KEY;
  if (lang === 'ko' && !key) return res.status(503).json({ error: 'NO_KEY', items: [] });
  try {
    const items = (lang === 'ko' ? pick(await korean(key)) : await english()).map(n => lesson(n, lang)).filter(Boolean).slice(0, 5);
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=600');
    res.status(200).json({ items });
  } catch (e) {
    // 주소에 인증키가 들어가므로 오류 내용은 짧은 문구만 돌려줍니다.
    res.status(502).json({ error: String(e.message).slice(0, 80).replace(/serviceKey=\S+/gi, ''), items: [] });
  }
}

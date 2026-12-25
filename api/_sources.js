// 키즈 뉴스의 원문 후보를 가져옵니다. 관리자만 쓰며, 아이 화면에는 검수해 게시한 글만 나갑니다.
// 한글: 정책브리핑 정책뉴스 API(공공누리 1유형 글). 영어: 아래 FEEDS(미국 정부 기관 자료). 사진은 여기서 가져오지 않습니다.
// Nature 같은 학술지·잡지와 일반 언론사 글은 저작권이 있어 넣지 않습니다.
const KO_API = 'https://apis.data.go.kr/1371000/policyNewsService2/policyNewsList2';
// topic: 제목에서 분야를 못 찾았을 때 쓰는 분야. page: 목록에 한 줄 요약만 있어 원문 페이지에서 본문을 읽는 곳.
export const FEEDS = [
  { name: 'NASA 지구 관측', url: 'https://science.nasa.gov/feed/?science_org=19791%2C22453', topic: '동물·자연', source: 'NASA (nasa.gov)', license: 'NASA 이용 지침 (로고·후원 표시 금지)' },
  { name: 'NOAA 바다', url: 'https://oceanservice.noaa.gov/rss/nosnews.xml', topic: '동물·자연', page: true, source: 'NOAA National Ocean Service (noaa.gov)', license: '미국 정부 저작물 (따로 표시된 자료 제외)' },
  { name: '옐로스톤 국립공원', url: 'https://www.nps.gov/feeds/getNewsRSS.htm?id=yell', topic: '동물·자연', page: true, source: 'National Park Service (nps.gov)', license: '미국 정부 저작물 (따로 표시된 자료 제외)' },
  { name: '그랜드캐니언 국립공원', url: 'https://www.nps.gov/feeds/getNewsRSS.htm?id=grca', topic: '동물·자연', page: true, source: 'National Park Service (nps.gov)', license: '미국 정부 저작물 (따로 표시된 자료 제외)' },
  { name: 'NASA 보도자료', url: 'https://www.nasa.gov/news-release/feed/', topic: '', source: 'NASA (nasa.gov)', license: 'NASA 이용 지침 (로고·후원 표시 금지)' }
];
// 자연 소식에 섞여 오는 재난·행정 글은 제목에서 뺍니다.
const ROUGH = /\b(fires?|wildfire|flood\w*|hurricane|storm surge|drought|spill|rescue\w*|injur\w*|missing|incident|recover(y|ed)|closures?|closed|fees?|permits?|comment|proposal|proposed|director|superintendent|appoint\w*|serve as|report|economy|economic|sector|lottery|reservation\w*)\b/i;

// 아이에게 맞지 않는 주제는 제목이나 본문에 있으면 통째로 뺍니다.
export const BLOCK = {
  ko: /사망|살인|살해|자살|자해|성범죄|성폭|성착취|마약|폭력|폭행|학대|범죄|피살|총격|테러|전쟁|미사일|도박|음주|흡연|담배|참사|추락|붕괴|화재|익사|실종|사기|피싱|구속|징역|혐의|탄핵|선거|대통령|총리|장관|정당|국회/,
  en: /\b(death|dead|die[sd]?|kill\w*|murder\w*|suicide|abuse\w*|drugs?|weapons?|wars?|missiles?|shoot\w*|shot|attack\w*|crash\w*|victims?|assault\w*|gambl\w*|alcohol\w*|tobacco|president\w*|congress\w*|election\w*)\b/i
};

// 허용 주제. 제목에 낱말이 있어야 후보가 됩니다.
export const TOPICS = {
  '우주': /우주|별|달 |행성|위성|탐사|누리호|망원경|화성|astronaut|space|moon|mars|planet|telescope|rocket|star|galaxy|asteroid|orbit|artemis|webb|satellite/i,
  '과학': /과학|실험|연구|로봇|에너지|날씨|science|research|experiment|earth|weather|climate|physics/i,
  '동물·자연': /동물|식물|곤충|새 |숲|바다|갯벌|생태|천연기념물|animal|wildlife|forest|ocean|bird|plant|\b(sea|whales?|corals?|reef|fish|turtles?|sharks?|dolphins?|seals?|bears?|bison|wol(f|ves)|river|lake|mountain|glacier|island|coast|park)\b/i,
  '발명': /발명|특허|신기술|개발했|invent|prototype|technology/i,
  '문화': /문화|박물관|미술관|도서관|전통|국가유산|문화유산|한글|축제|그림책|museum|culture|art /i,
  '스포츠': /우승|금메달|선수단|체육|올림픽|패럴림픽|sports|olympic/i
};
const HARD = /금리|물가|부담금|요금|세금|예산|재정|보험|연금|임금|고용|대출|부동산|주가|환율|관세|수출|수입|투자|규제|법안|개정|외교|회담|협상|국방|북한|단속|위반|처벌|감염|질병|환자|피해|사고|재난|보조금|금융|채무|노동|의결|contract|budget|hearing|nomination|statement/i;
export const topicOf = title => Object.keys(TOPICS).find(k => TOPICS[k].test(title)) || '';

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

const hash = s => [...s].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);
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
    return { url: plain(raw(item, 'OriginalUrl')), id: raw(item, 'NewsItemId'), title: plain(raw(item, 'Title')), body: plain(raw(item, 'DataContents')), date: d ? `${d[3]}-${d[1]}-${d[2]}` : '', order: raw(item, 'ApproveDate').replace(/^(\d\d)\/(\d\d)\/(\d{4})/, '$3$1$2') };
  }).sort((a, b) => b.order.localeCompare(a.order));
}

const pageText = html => (html.match(/<p[\s>][\s\S]*?<\/p>/gi) ?? []).map(plain).filter(t => t.length > 60).join('\n').slice(0, 4000);

async function english(feed) {
  const xml = await load(feed.url);
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? []).slice(0, 25).map(item => {
    const link = plain(raw(item, 'link')), time = Date.parse(raw(item, 'pubDate'));
    return { url: link.replace(/^http:/, 'https:'), id: hash(link).toString(36), title: plain(raw(item, 'title')), body: plain(raw(item, 'content:encoded') || raw(item, 'description')), date: time ? new Date(time).toISOString().slice(0, 10) : '' };
  });
}

// 오늘의 후보: 허용 주제이고 금지 낱말이 없는 글만 남깁니다.
export function filter(items, lang, feed) {
  return items.map(n => ({ ...n, topic: topicOf(n.title) || feed?.topic || '' }))
    .filter(n => n.topic && n.url && !HARD.test(n.title) && !(feed && feed.topic && ROUGH.test(n.title)) && !BLOCK[lang].test(n.title + ' ' + n.body))
    .slice(0, feed ? 4 : 12)
    .map(n => ({ id: n.id, lang, topic: n.topic, title: n.title, body: n.body.slice(0, 4000), date: n.date, url: n.url,
      source: feed ? feed.source : '대한민국 정책브리핑 (korea.kr)',
      license: feed ? feed.license : '공공누리 1유형 (글마다 확인)' }));
}

async function fromFeed(feed) {
  const items = filter(await english(feed), 'en', feed);
  if (!feed.page) return items;
  const full = await Promise.all(items.map(async n => {
    try { return { ...n, body: pageText(await load(n.url)) || n.body }; } catch { return n; }
  }));
  // 본문을 읽고 나서 금지 낱말을 한 번 더 확인합니다.
  return full.filter(n => !BLOCK.en.test(n.body));
}

export async function candidates(key) {
  const out = { items: [], errors: [] };
  const jobs = FEEDS.map(feed => [feed.name, fromFeed(feed)]);
  if (key) jobs.push(['정책브리핑', korean(key).then(list => filter(list, 'ko'))]); else out.errors.push('DATA_GO_KR_KEY가 없어 한글 원문은 건너뛰었습니다.');
  // 모두 동시에 읽고, 한 곳이 실패해도 나머지는 보여줍니다.
  const seen = new Set();
  const results = await Promise.all(jobs.map(([name, job]) => job.then(items => ({ items }), e => ({ error: `${name}: ${String(e.message).slice(0, 120)}` }))));
  for (const r of results) {
    if (r.error) out.errors.push(r.error);
    else for (const n of r.items) if (!seen.has(n.url)) { seen.add(n.url); out.items.push(n); }
  }
  return out;
}

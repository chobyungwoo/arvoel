import { pack } from './_share.js';
import { rank } from './_rank.js';
import { categorize } from './_category.js';
import { redis, viewKey } from './stats.js';

// 최근 이틀(한국 날짜)의 조회수. 저장소가 없으면 빈 값.
async function loadViews() {
  const views = {};
  try {
    for (const list of await Promise.all([0, 1].map(d => redis(['HGETALL', viewKey(d)])))) {
      for (let i = 0; i < list.length; i += 2) views[list[i]] = (views[list[i]] ?? 0) + Number(list[i + 1]);
    }
  } catch {}
  return views;
}

const google = (site, us) => `https://news.google.com/rss/search?q=when:24h+site:${site}&` +
  (us ? 'hl=en-US&gl=US&ceid=US:en' : 'hl=ko&gl=KR&ceid=KR:ko');

// [이름, 지역, 주소 후보(앞에서부터 시도)]
const FEEDS = [
  ['연합뉴스', 'kr', ['https://www.yna.co.kr/rss/economy.xml']],
  ['한국경제', 'kr', ['https://www.hankyung.com/feed/economy', 'https://www.hankyung.com/feed/all-news', google('hankyung.com')]],
  ['매일경제', 'kr', ['https://www.mk.co.kr/rss/30100041/', 'https://www.mk.co.kr/rss/30000001/', google('mk.co.kr')]],
  ['JTBC', 'kr', ['https://fs.jtbc.co.kr/RSS/economy.xml', google('news.jtbc.co.kr')]],
  ['SBS', 'kr', ['https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=02&plink=RSSREADER', google('news.sbs.co.kr')]],
  ['조선일보', 'kr', ['https://www.chosun.com/arc/outboundfeeds/rss/category/economy/?outputType=xml', google('chosun.com/economy')]],
  ['CNN', 'us', [google('cnn.com/business', true)]],
  ['CNBC', 'us', ['https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114']],
  ['MarketWatch', 'us', ['https://feeds.content.dowjones.io/public/rss/mw_topstories', google('marketwatch.com', true)]],
];

// 경제 외 분야: 연합뉴스 RSS, 실패하면 Google 뉴스
const search = word => `https://news.google.com/rss/search?q=${encodeURIComponent(word + ' when:24h')}&hl=ko&gl=KR&ceid=KR:ko`;
for (const [category, file, word] of [['정치', 'politics', '정치'], ['사회', 'society', '사회'], ['국제', 'international', '국제'], ['연예', 'entertainment', '연예'], ['스포츠', 'sports', '스포츠']]) {
  FEEDS.push(['연합뉴스', 'kr', [`https://www.yna.co.kr/rss/${file}.xml`, search(word)], category]);
}
FEEDS.push(['IT 뉴스', 'kr', ['https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=ko&gl=KR&ceid=KR:ko', search('IT 기술')], 'IT']);

// 미국 주요 언론. 'auto'는 제목으로 분야를 추정합니다.
const nyt = name => `https://rss.nytimes.com/services/xml/rss/nyt/${name}.xml`;
for (const [name, url, site, category] of [
  ['NYT', nyt('HomePage'), 'nytimes.com', 'auto'],
  ['NYT', nyt('Politics'), 'nytimes.com/section/politics', '정치'],
  ['NYT', nyt('World'), 'nytimes.com/section/world', '국제'],
  ['NYT', nyt('Technology'), 'nytimes.com/section/technology', 'IT'],
  ['NYT', nyt('Arts'), 'nytimes.com/section/arts', '연예'],
  ['NYT', nyt('Sports'), 'nytimes.com/athletic', '스포츠'],
  ['NBC News', 'https://feeds.nbcnews.com/nbcnews/public/news', 'nbcnews.com', 'auto'],
  ['ABC News', 'https://abcnews.go.com/abcnews/topstories', 'abcnews.go.com', 'auto'],
  ['CBS News', 'https://www.cbsnews.com/latest/rss/main', 'cbsnews.com', 'auto'],
  ['NPR', 'https://feeds.npr.org/1001/rss.xml', 'npr.org', 'auto'],
  ['Fox News', 'https://moxie.foxnews.com/google-publisher/latest.xml', 'foxnews.com', 'auto'],
  ['ESPN', 'https://www.espn.com/espn/rss/news', 'espn.com', '스포츠'],
  ['Variety', 'https://variety.com/feed/', 'variety.com', '연예'],
  ['TechCrunch', 'https://techcrunch.com/feed/', 'techcrunch.com', 'IT'],
]) FEEDS.push([name, 'us', [url, google(site, true)], category]);

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', middot: '·', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const decode = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== '#') return NAMED[e] ?? m;
  const n = /x/i.test(e[1]) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const raw = (xml, tag) =>
  (xml.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))?.[1] ?? '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
const text = s => decode(decode(s).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

export function parse(xml, source) {
  return (xml.match(/<item[\s>][\s\S]*?<\/item>/g) ?? []).map(item => {
    const body = raw(item, 'description');
    const image = item.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*?url=["']([^"']+)/)?.[1]
      ?? decode(body).match(/<img[^>]*?src=["']([^"']+)/)?.[1] ?? '';
    let date = raw(item, 'pubDate') || raw(item, 'dc:date');
    date = date.replace(/^(\d{4})\.(\d\d)\.(\d\d)/, '$1-$2-$3');
    if (/^\d{4}-\d\d-\d\d[ T][\d:]+$/.test(date)) date = date.replace(' ', 'T') + '+09:00';
    return {
      source,
      title: text(raw(item, 'title')),
      summary: text(body).slice(0, 140),
      link: decode(raw(item, 'link')),
      image: decode(image).replace(/^http:/, 'https:'),
      time: Date.parse(date) || 0,
    };
  }).filter(n => n.title && /^https?:\/\//.test(n.link));
}

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  Accept: 'application/rss+xml, application/xml;q=0.9, */*;q=0.8',
  'Accept-Language': 'ko-KR,ko;q=0.9,en;q=0.8',
};

async function load([source, region, urls, category = '경제']) {
  const errors = [];
  for (const url of urls) {
    try {
      const r = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(2800) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      let items = parse(await r.text(), source);
      if (url.startsWith('https://news.google.com/')) {
        items = items.map(n => {
          const [, title, publisher] = n.title.match(/^(.*) - ([^-]+)$/) ?? [null, n.title, source];
          return { ...n, title, source: url.includes('site:') ? source : publisher, summary: '' };
        });
      }
      if (!items.length) throw new Error('기사 없음');
      return items.sort((a, b) => b.time - a.time).slice(0, category === '경제' ? 30 : 12)
        .map(n => ({ ...n, region, category: category === 'auto' ? categorize(n.title) : category }));
    } catch (e) {
      errors.push(new URL(url).hostname + ': ' + e.message);
    }
  }
  throw new Error(errors.join(' / '));
}

export default async function handler(req, res) {
  const results = await Promise.allSettled(FEEDS.map(load));
  const failed = [], errors = {};
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      const name = FEEDS[i][0] + (FEEDS[i][3] ? ` ${FEEDS[i][3]}` : '');
      failed.push(name);
      errors[name] = r.reason.message;
    }
  });
  const all = results.flatMap(r => r.value ?? []);
  const items = [...new Map(all.map(n => [n.link, n])).values()].sort((a, b) => b.time - a.time)
    .map(n => ({ ...n, share: pack(n) }));
  const ranked = rank(items, await loadViews());

  res.setHeader('Cache-Control', items.length ? 's-maxage=60, stale-while-revalidate=30' : 'no-store');
  res.status(items.length ? 200 : 502).json({ items: ranked, failed, errors });
}

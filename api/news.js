import { pack } from './_share.js';
import { rank } from './_rank.js';
import { categorize } from './_category.js';
import { redis, viewKey } from './stats.js';
import { photo } from './_photo.js';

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
];

// 경제 외 분야: 연합뉴스 RSS, 실패하면 Google 뉴스
for (const [category, file, word] of [['정치', 'politics', '정치'], ['사회', 'society', '사회'], ['국제', 'international', '국제'], ['연예', 'entertainment', '연예'], ['스포츠', 'sports', '스포츠']]) {
  FEEDS.push(['연합뉴스', 'kr', [`https://www.yna.co.kr/rss/${file}.xml`, google('yna.co.kr')], category]);
}

// 추가 국내 언론: 자체 RSS가 안 되면 Google 뉴스의 해당 매체 검색
for (const [name, urls, category] of [
  ['한겨레', ['https://www.hani.co.kr/rss/economy/', google('hani.co.kr')], '경제'],
  ['경향신문', ['https://www.khan.co.kr/rss/rssdata/economy_news.xml', google('khan.co.kr')], '경제'],
  ['동아일보', ['https://rss.donga.com/economy.xml', google('donga.com')], '경제'],
  ['중앙일보', [google('joongang.co.kr')], 'auto'],
  ['KBS', [google('news.kbs.co.kr')], 'auto'],
  ['MBC', [google('imnews.imbc.com')], 'auto'],
  ['YTN', [google('ytn.co.kr')], 'auto'],
  ['전자신문', [google('etnews.com')], 'IT'],
]) FEEDS.push([name, 'kr', urls, category]);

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
    let date = raw(item, 'pubDate') || raw(item, 'dc:date');
    date = date.replace(/^(\d{4})\.(\d\d)\.(\d\d)/, '$1-$2-$3');
    if (/^\d{4}-\d\d-\d\d[ T][\d:]+$/.test(date)) date = date.replace(' ', 'T') + '+09:00';
    return {
      source,
      title: text(raw(item, 'title')),
      summary: '', // 이용 허락 전에는 제목과 링크만
      link: decode(raw(item, 'link')),
      ...photo(item.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*\burl="([^"]+)"/)?.[1]),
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

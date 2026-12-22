const FEEDS = [
  ['연합뉴스', 'https://www.yna.co.kr/rss/economy.xml'],
  ['한국경제', 'https://www.hankyung.com/feed/economy'],
  ['매일경제', 'https://www.mk.co.kr/rss/30100041/'],
];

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

export default async function handler(req, res) {
  const results = await Promise.allSettled(FEEDS.map(async ([source, url]) => {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) throw new Error(r.status);
    const items = parse(await r.text(), source);
    if (!items.length) throw new Error('empty');
    return items;
  }));
  const failed = FEEDS.filter((_, i) => results[i].status === 'rejected').map(f => f[0]);
  const all = results.flatMap(r => r.value ?? []);
  const items = [...new Map(all.map(n => [n.link, n])).values()]
    .sort((a, b) => b.time - a.time).slice(0, 120);

  res.setHeader('Cache-Control', items.length ? 's-maxage=60, stale-while-revalidate=30' : 'no-store');
  res.status(items.length ? 200 : 502).json({ items, failed });
}

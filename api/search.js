import { parse } from './news.js';
import { pack } from './_share.js';
import { rank } from './_rank.js';
import { categorize } from './_category.js';

async function search(q, region) {
  const locale = region === 'us' ? 'hl=en-US&gl=US&ceid=US:en' : 'hl=ko&gl=KR&ceid=KR:ko';
  const r = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:30d')}&${locale}`, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return parse(await r.text(), 'Google 뉴스').slice(0, 60).map(n => {
    const [, title, source] = n.title.match(/^(.*) - ([^-]+)$/) ?? [null, n.title, n.source];
    return { ...n, title, source, region, summary: '', category: categorize(title) };
  });
}

export default async function handler(req, res) {
  const q = String(req.query.q ?? '').trim().slice(0, 50);
  if (!q) return res.status(400).json({ error: '검색어가 없습니다' });
  // 영문·숫자 검색어는 미국 뉴스도 함께 찾습니다.
  const regions = /[가-힣]/.test(q) ? ['kr'] : ['kr', 'us'];
  const results = await Promise.allSettled(regions.map(region => search(q, region)));
  if (results.every(r => r.status === 'rejected')) return res.status(502).json({ error: '검색에 실패했습니다' });
  const items = rank(results.flatMap(r => r.value ?? [])).map(n => ({ ...n, share: pack(n) }));
  res.setHeader('Cache-Control', 's-maxage=120');
  res.status(200).json({ items });
}

import { parse } from './news.js';
import { pack } from './_share.js';
import { rank } from './_rank.js';
import { categorize } from './_category.js';

const SITES = ['yna.co.kr', 'hankyung.com', 'mk.co.kr', 'news.jtbc.co.kr', 'news.sbs.co.kr', 'chosun.com', 'hani.co.kr', 'khan.co.kr', 'donga.com', 'joongang.co.kr', 'news.kbs.co.kr', 'imnews.imbc.com', 'ytn.co.kr', 'etnews.com'];

async function search(q) {
  const query = `${q} (${SITES.map(s => 'site:' + s).join(' OR ')}) when:30d`;
  const r = await fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=ko&gl=KR&ceid=KR:ko`, { signal: AbortSignal.timeout(5000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return parse(await r.text(), 'Google 뉴스').slice(0, 60).map(n => {
    const [, title, source] = n.title.match(/^(.*) - ([^-]+)$/) ?? [null, n.title, n.source];
    return { ...n, title, source, region: 'kr', summary: '', category: categorize(title) };
  });
}

export default async function handler(req, res) {
  const q = String(req.query.q ?? '').trim().slice(0, 50);
  if (!q) return res.status(400).json({ error: '검색어가 없습니다' });
  let found;
  try { found = await search(q); } catch { return res.status(502).json({ error: '검색에 실패했습니다' }); }
  const items = rank(found).map(n => ({ ...n, share: pack(n) }));
  res.setHeader('Cache-Control', 's-maxage=120');
  res.status(200).json({ items });
}

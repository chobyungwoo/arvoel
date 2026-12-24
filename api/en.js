// 한국 관련 영어 뉴스. 번역 없이 제목과 링크만 싣습니다.
import { parse } from './news.js';

// 한국 언론의 영문판
const SITES = ['en.yna.co.kr', 'koreaherald.com', 'koreatimes.co.kr', 'koreajoongangdaily.joins.com', 'world.kbs.co.kr', 'english.hani.co.kr', 'kedglobal.com', 'pulse.mk.co.kr', 'chosun.com/english', 'businesskorea.co.kr'];
const TOPICS = {
  Markets: '(KOSPI OR KOSDAQ OR stocks OR won OR "Bank of Korea" OR economy)',
  Tech: '(semiconductor OR Samsung OR "SK Hynix" OR AI OR startup)',
  'K-Culture': '(K-pop OR K-drama OR film OR food OR Hallyu)',
  Politics: '(president OR "National Assembly" OR election OR diplomacy)',
  'Living in Korea': '(visa OR foreigners OR expats OR immigration OR "foreign residents")',
};

async function topic([category, words]) {
  const query = `${words} (${SITES.map(s => 'site:' + s).join(' OR ')}) when:3d`;
  const url = 'https://news.google.com/rss/search?hl=en-US&gl=US&ceid=US:en&q=' + encodeURIComponent(query);
  const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return parse(await r.text(), 'Google News')
    .sort((a, b) => b.time - a.time)
    .slice(0, 30)
    .map(n => {
      const [, title, source] = n.title.match(/^(.*) - (.+)$/) ?? [null, n.title, n.source];
      return { title, source, link: n.link, time: n.time, category };
    });
}

export default async function handler(req, res) {
  const names = Object.keys(TOPICS);
  const results = await Promise.allSettled(Object.entries(TOPICS).map(topic));
  const failed = names.filter((_, i) => results[i].status === 'rejected');
  const unique = new Map();
  for (const n of results.flatMap(r => r.value ?? [])) if (!unique.has(n.link)) unique.set(n.link, n);
  const items = [...unique.values()].sort((a, b) => b.time - a.time);
  res.setHeader('Cache-Control', items.length ? 's-maxage=300, stale-while-revalidate=60' : 'no-store');
  res.status(items.length ? 200 : 502).json({ items, failed });
}

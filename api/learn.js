// 키즈 뉴스 읽기(누구나). 관리자가 승인해 게시한 글만 나갑니다.
// 원문 주소는 아이 화면에서 보호자 확인(곱셈 문제)을 통과해야 열립니다.
// view=list·page·sitemap 은 vercel.json 이 /kids-news, /kids-news/글번호, /sitemap-news.xml 로 연결합니다.
import { readNews, isLive } from './_kidnews.js';
import { listPage, newsPage, messagePage, newsSitemap } from './_newspage.js';

const CACHE = 'public, s-maxage=60, stale-while-revalidate=30';
const readLive = async () => (await readNews()).filter(n => isLive(n)).sort((a, b) => b.publishAt - a.publishAt);

async function page(view, id, res) {
  const send = (code, cache, body, type = 'text/html') => {
    res.setHeader('Cache-Control', cache);
    res.setHeader('Content-Type', type + '; charset=utf-8');
    res.status(code).send(body);
  };
  let items;
  try { items = await readLive(); } catch {
    res.setHeader('Retry-After', '60');
    return send(503, 'no-store', messagePage('뉴스를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.'));
  }
  if (view === 'sitemap') return send(200, CACHE, newsSitemap(items), 'application/xml');
  if (view === 'list') return send(200, CACHE, listPage(items));
  const n = items.find(x => x.id === id);
  return n ? send(200, CACHE, newsPage(n, items)) : send(404, 'no-store', messagePage('이 뉴스는 지금 볼 수 없어요.'));
}

export default async function handler(req, res) {
  const view = req.query?.view;
  if (['list', 'page', 'sitemap'].includes(view)) return page(view, String(req.query.id ?? ''), res);
  const parents = req.query?.parents === '1';
  try {
    const items = (await readLive()).slice(0, 30)
      .map(({ id, topic, source, publishAt, date, photo, ko, en, url, original }) => ({ id, topic, source, publishAt, date, ko, en, url,
        ...(photo && { photo: { url: photo.url, credit: photo.credit, altKo: photo.altKo, altEn: photo.altEn } }), ...(parents && { originalTitle: original.title }) }));
    res.setHeader('Cache-Control', CACHE);
    res.status(200).json({ items });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ error: 'store', items: [] });
  }
}

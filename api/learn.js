// 키즈 뉴스 읽기(누구나). 관리자가 승인해 게시한 글만 나갑니다.
// 아이 화면에는 원문 링크를 보내지 않습니다. 보호자 화면(?parents=1)에만 함께 보냅니다.
import { readNews, isLive } from './_kidnews.js';

export default async function handler(req, res) {
  const parents = req.query?.parents === '1';
  try {
    const items = (await readNews()).filter(n => isLive(n)).sort((a, b) => b.publishAt - a.publishAt).slice(0, 30)
      .map(({ id, topic, source, publishAt, ko, en, url, original }) => ({ id, topic, source, publishAt, ko, en, ...(parents && { url, originalTitle: original.title }) }));
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
    res.status(200).json({ items });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ error: 'store', items: [] });
  }
}

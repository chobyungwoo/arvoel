// 키즈 뉴스 읽기(누구나). 관리자가 승인해 게시한 글만 나갑니다.
// 원문 주소는 아이 화면에서 보호자 확인(곱셈 문제)을 통과해야 열립니다.
import { readNews, isLive } from './_kidnews.js';

export default async function handler(req, res) {
  const parents = req.query?.parents === '1';
  try {
    const items = (await readNews()).filter(n => isLive(n)).sort((a, b) => b.publishAt - a.publishAt).slice(0, 30)
      .map(({ id, topic, source, publishAt, date, photo, ko, en, url, original }) => ({ id, topic, source, publishAt, date, ko, en, url,
        ...(photo && { photo: { url: photo.url, credit: photo.credit, altKo: photo.altKo, altEn: photo.altEn } }), ...(parents && { originalTitle: original.title }) }));
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=30');
    res.status(200).json({ items });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ error: 'store', items: [] });
  }
}

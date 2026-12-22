import { unpack } from './_share.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// 원문 페이지가 공유용으로 지정한 사진(og:image)을 가져옵니다. 링크는 서명으로 검증된 것만 옵니다.
async function photo(link) {
  try {
    if (new URL(link).hostname === 'news.google.com') return '';
    const r = await fetch(link, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; arvoel/1.0)' }, signal: AbortSignal.timeout(3000) });
    if (!r.ok) return '';
    const tag = (await r.text()).match(/<meta[^>]*(?:property|name)=["']og:image["'][^>]*>/i)?.[0] ?? '';
    const url = tag.match(/content=["']([^"']+)/i)?.[1].replace(/&amp;/g, '&') ?? '';
    return url ? new URL(url, link).href.replace(/^http:/, 'https:') : '';
  } catch { return ''; }
}

export default async function handler(req, res) {
  const n = unpack(req.query.d);
  if (!n) {
    res.writeHead(302, { Location: '/' });
    return res.end();
  }
  const date = n.time ? new Date(n.time).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' }) : '';
  const image = await photo(n.link);
  // 검증된 기사를 첫 화면에 넘깁니다. 저장이 안 되는 브라우저는 이 페이지에 머뭅니다.
  const pin = JSON.stringify(JSON.stringify({ ...n, image, share: req.query.d })).replace(/</g, '\\u003c');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=86400');
  res.status(200).send(`<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(n.title)} | Arvoel</title>
<meta name="robots" content="noindex">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Arvoel">
<meta property="og:title" content="${esc(n.title)}">
<meta property="og:description" content="${esc(n.source)} | Arvoel 경제뉴스">
<meta property="og:image" content="${esc(image || 'https://www.arvoel.com/og.png')}">
<style>
body{margin:0;background:#faf8ff;color:#2a2140;font-family:-apple-system,"Apple SD Gothic Neo",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
main{max-width:520px;margin:auto;padding:24px 20px}
header{font-weight:700;color:#7a5bc7}
h1{font-size:24px;line-height:1.45}
p{color:#6f6788}
a{display:block;margin-top:12px;padding:14px;border-radius:12px;text-align:center;text-decoration:none;font-weight:700;background:#eee8ff;color:#5c3fa8}
</style></head><body><main>
<header>Arvoel · Analysis and Research, Voice Of Economic Lens</header>
<h1>${esc(n.title)}</h1>
<p>${esc(n.source)} ${esc(date)}</p>
<a href="${esc(n.link)}" rel="noopener noreferrer">${esc(n.source)} 기사 원문 보기</a>
<a href="/">최신 경제뉴스 더 보기</a>
</main>
<script>try { sessionStorage.setItem('pin', ${pin}); location.replace('/?shared=1'); } catch {}</script>
</body></html>`);
}

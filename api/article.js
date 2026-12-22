import { unpack } from './_share.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export default function handler(req, res) {
  const n = unpack(req.query.d);
  if (!n) {
    res.writeHead(302, { Location: '/' });
    return res.end();
  }
  const date = n.time ? new Date(n.time).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' }) : '';
  // 검증된 기사를 첫 화면에 넘깁니다. 저장이 안 되는 브라우저는 이 페이지에 머뭅니다.
  const pin = JSON.stringify(JSON.stringify({ ...n, share: req.query.d })).replace(/</g, '\\u003c');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=86400');
  res.status(200).send(`<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(n.title)} | arvoel</title>
<meta name="robots" content="noindex">
<meta property="og:type" content="article">
<meta property="og:site_name" content="arvoel 모두의 경제뉴스 portal">
<meta property="og:title" content="${esc(n.title)}">
<meta property="og:description" content="${esc(n.source)} | 모두의 경제뉴스 portal arvoel">
<meta property="og:image" content="https://www.arvoel.com/og.png">
<style>
body{margin:0;background:#faf8ff;color:#2a2140;font-family:-apple-system,"Apple SD Gothic Neo",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
main{max-width:520px;margin:auto;padding:24px 20px}
header{font-weight:700;color:#7a5bc7}
h1{font-size:24px;line-height:1.45}
p{color:#6f6788}
a{display:block;margin-top:12px;padding:14px;border-radius:12px;text-align:center;text-decoration:none;font-weight:700;background:#eee8ff;color:#5c3fa8}
</style></head><body><main>
<header>arvoel · 모두의 경제뉴스 portal</header>
<h1>${esc(n.title)}</h1>
<p>${esc(n.source)} ${esc(date)}</p>
<a href="${esc(n.link)}" rel="noopener noreferrer">${esc(n.source)} 기사 원문 보기</a>
<a href="/">최신 경제뉴스 더 보기</a>
</main>
<script>try { sessionStorage.setItem('pin', ${pin}); location.replace('/?shared=1'); } catch {}</script>
</body></html>`);
}

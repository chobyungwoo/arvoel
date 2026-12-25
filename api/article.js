import { unpack } from './_share.js';
import { idOf } from './_rank.js';
import { redis } from './stats.js';

// 짧은 주소는 저장소에서 찾습니다. 공유 직후라 저장 전이면 한 번 더 기다립니다.
async function lookup(id) {
  if (!/^[0-9a-f]{16}$/.test(id)) return '';
  try {
    for (let i = 0; i < 2; i++) {
      const token = await redis(['GET', 'arvoel:a:' + id]);
      if (token) return token;
      if (!i) await new Promise(done => setTimeout(done, 1000));
    }
  } catch {}
  return '';
}

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export default async function handler(req, res) {
  const token = req.query.d || await lookup(String(req.query.id ?? ''));
  const n = unpack(token);
  if (!n) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).send('<meta charset="utf-8"><p>공유된 기사를 찾을 수 없어요.</p><a href="/parents/">아르볼 홈으로</a>');
  }
  const date = n.time ? new Date(n.time).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' }) : '';
  if (req.query.json) {
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).json({ ...n, share: token, id: idOf(n.link) });
  }
  const param = req.query.d ? 'd=' + encodeURIComponent(token) : 'id=' + req.query.id;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=86400');
  res.status(200).send(`<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(n.title)} | 아르볼</title>
<meta name="robots" content="noindex">
<meta property="og:type" content="article">
<meta property="og:site_name" content="아르볼">
<meta property="og:title" content="${esc(n.title)}">
<meta property="og:description" content="${esc(n.source)} | 아르볼 뉴스">
<meta property="og:image" content="https://www.arvoel.com/og-kids.png">
<style>
body{margin:0;background:#f7f8fb;color:#141c33;font-family:-apple-system,"Apple SD Gothic Neo",sans-serif;word-break:keep-all;overflow-wrap:anywhere}
main{max-width:520px;margin:auto;padding:24px 20px}
header{font-weight:700;color:#1b2a55}
h1{font-size:24px;line-height:1.45}
p{color:#5b657c}
a{display:block;margin-top:12px;padding:14px;border-radius:12px;text-align:center;text-decoration:none;font-weight:700;background:#edf0f6;color:#1b2a55}
</style></head><body><main>
<header><img src="/logo-arv.png" alt="아르볼" height="40"></header>
<h1>${esc(n.title)}</h1>
<p>${esc(n.source)} ${esc(date)}</p>
<a href="${esc(n.link)}" rel="noopener noreferrer">${esc(n.source)} 기사 원문 보기</a>
<a href="/parents/">최신 뉴스 더 보기</a>
</main>
<script>location.replace('/parents/?${param}');</script>
</body></html>`);
}

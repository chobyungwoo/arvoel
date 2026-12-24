import { unpackNotice } from './_notice.js';
import { redis } from './stats.js';

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

export default async function handler(req, res) {
  let token = req.query.d;
  const id = String(req.query.id ?? '');
  if (!token && /^[0-9a-f]{16}$/.test(id)) {
    try { token = await redis(['GET', 'arvoel:n:' + id]); } catch {}
  }
  const message = unpackNotice(token);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.status(message ? 200 : 404).send(`<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>아르볼 공지</title>
<link rel="icon" href="/favicon-v2.png">
<meta property="og:title" content="아르볼 공지">
<meta property="og:description" content="${esc((message ?? '아르볼 뉴스').slice(0, 80))}">
<meta property="og:image" content="https://www.arvoel.com/og-notice.png">
<style>
body{margin:0;background:#eee8ff;color:#241c38;font-family:-apple-system,"Apple SD Gothic Neo",sans-serif;text-align:center}
main{max-width:420px;margin:auto;padding:32px 20px}
.logo{height:36px}.el{display:block;width:180px;margin:24px auto 8px}
.msg{background:#fff;border-radius:20px;padding:22px 18px;font-size:17px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;word-break:keep-all}
a{display:block;margin-top:20px;padding:15px;border-radius:14px;background:#6c4ab6;color:#fff;font-weight:700;text-decoration:none}
</style></head><body><main>
<img class="logo" src="/logo-v2.png" alt="아르볼">
<img class="el" src="/el.svg" alt="아르볼 캐릭터 엘">
<div class="msg">${esc(message ?? '공지를 찾을 수 없어요.')}</div>
<a href="/">아르볼 뉴스 보러 가기</a>
</main></body></html>`);
}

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

// 원문 페이지가 공유용으로 지정한 사진(og:image)을 가져옵니다. 링크는 서명으로 검증된 것만 옵니다.
async function photo(link) {
  try {
    if (new URL(link).hostname === 'news.google.com') return '';
    const r = await fetch(link, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; arvoel/1.0)' }, signal: AbortSignal.timeout(2000) });
    if (!r.ok) return '';
    const tag = (await r.text()).match(/<meta[^>]*(?:property|name)=["']og:image["'][^>]*>/i)?.[0] ?? '';
    const url = tag.match(/content=["']([^"']+)/i)?.[1].replace(/&amp;/g, '&') ?? '';
    return url ? new URL(url, link).href.replace(/^http:/, 'https:') : '';
  } catch { return ''; }
}

export default async function handler(req, res) {
  const token = req.query.d || await lookup(String(req.query.id ?? ''));
  const n = unpack(token);
  if (!n) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(404).send('<meta charset="utf-8"><p>공유된 기사를 찾을 수 없어요.</p><a href="/">Arvoel 홈으로</a>');
  }
  const date = n.time ? new Date(n.time).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' }) : '';
  const image = await photo(n.link);
  if (req.query.json) {
    res.setHeader('Cache-Control', 's-maxage=3600');
    return res.status(200).json({ ...n, image, share: token, id: idOf(n.link) });
  }
  const param = req.query.d ? 'd=' + encodeURIComponent(token) : 'id=' + req.query.id;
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
<meta property="og:image" content="${esc(image || 'https://www.arvoel.com/og-v3.png')}">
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
<script>location.replace('/?${param}');</script>
</body></html>`);
}

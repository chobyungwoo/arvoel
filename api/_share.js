import { createHmac, timingSafeEqual } from 'node:crypto';

// 서명이 있어야 arvoel.com 주소로 가짜 제목의 페이지를 만들 수 없습니다.
const sign = body => createHmac('sha256', process.env.SHARE_SECRET).update(body).digest('base64url').slice(0, 22);

export function pack(n) {
  if (!process.env.SHARE_SECRET) return '';
  const body = Buffer.from(JSON.stringify([n.title, n.source, n.link, n.time])).toString('base64url');
  return body + '.' + sign(body);
}
export function unpack(token) {
  const [body, mac] = String(token ?? '').split('.');
  if (!process.env.SHARE_SECRET || !body || !mac) return null;
  const a = Buffer.from(mac), b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const [title, source, link, time] = JSON.parse(Buffer.from(body, 'base64url'));
  return { title, source, link, time };
}

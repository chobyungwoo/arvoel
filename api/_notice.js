import { createHmac, timingSafeEqual } from 'node:crypto';

// 서명이 있어야 하므로 관리자가 아니면 가짜 공지 링크를 만들 수 없습니다.
const sign = body => createHmac('sha256', process.env.SHARE_SECRET).update('notice:' + body).digest('base64url').slice(0, 22);

export function packNotice(message) {
  const body = Buffer.from(message).toString('base64url');
  return body + '.' + sign(body);
}
export function unpackNotice(token) {
  const [body, mac] = String(token ?? '').split('.');
  if (!process.env.SHARE_SECRET || !body || !mac) return null;
  const a = Buffer.from(mac), b = Buffer.from(sign(body));
  return a.length === b.length && timingSafeEqual(a, b) ? Buffer.from(body, 'base64url').toString() : null;
}

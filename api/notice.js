// 사이트에 게시 중인 공지 목록 (누구나 읽기)
import { redis } from './stats.js';

export const KEY = 'arvoel:posts';
export async function readPosts() {
  return JSON.parse((await redis(['GET', KEY])) || '[]');
}

export default async function handler(req, res) {
  try {
    const posts = await readPosts();
    res.setHeader('Cache-Control', 's-maxage=20');
    res.status(200).json({ posts });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ posts: [] });
  }
}

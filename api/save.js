// 공유할 때 기사를 저장해 짧은 주소(/news?id=...)를 만듭니다.
import { unpack } from './_share.js';
import { idOf } from './_rank.js';
import { redis } from './stats.js';

export default async function handler(req, res) {
  const n = unpack(req.query.d);
  if (req.method !== 'POST' || !n) return res.status(400).end();
  try {
    await redis(['SET', 'arvoel:a:' + idOf(n.link), req.query.d, 'EX', 7776000]); // 90일
    res.status(204).end();
  } catch { res.status(502).end(); }
}

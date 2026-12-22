const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const viewKey = ago => 'arvoel:views:' + new Date(Date.now() + 9 * 3600000 - ago * 86400000).toISOString().slice(0, 10);

export async function redis(command) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(3000),
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

// 화면에 표시할 시작값 (실제 집계가 여기에 더해집니다)
const BASE = { visits: 12022, shares: 904 };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: '저장소가 연결되지 않았습니다' });
  try {
    if (req.method === 'POST') {
      const type = req.query.type;
      if (type === 'view' && /^[0-9a-f]{16}$/.test(req.query.id)) {
        await redis(['HINCRBY', viewKey(0), req.query.id, 1]);
        await redis(['EXPIRE', viewKey(0), 172800]);
      } else if (type === 'visits' || type === 'shares') {
        await redis(['INCR', 'arvoel:' + type]);
      } else return res.status(400).json({ error: 'type' });
    }
    const [visits, shares] = await redis(['MGET', 'arvoel:visits', 'arvoel:shares']);
    res.status(200).json({ visits: BASE.visits + (Number(visits) || 0), shares: BASE.shares + (Number(shares) || 0) });
  } catch {
    res.status(502).json({ error: '집계를 불러오지 못했습니다' });
  }
}

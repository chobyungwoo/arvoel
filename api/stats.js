const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function redis(command) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(3000),
  });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) return res.status(503).json({ error: '저장소가 연결되지 않았습니다' });
  try {
    if (req.method === 'POST') {
      const type = req.query.type;
      if (type !== 'visits' && type !== 'shares') return res.status(400).json({ error: 'type' });
      await redis(['INCR', 'arvoel:' + type]);
    }
    const [visits, shares] = await redis(['MGET', 'arvoel:visits', 'arvoel:shares']);
    res.status(200).json({ visits: Number(visits) || 0, shares: Number(shares) || 0 });
  } catch {
    res.status(502).json({ error: '집계를 불러오지 못했습니다' });
  }
}

// 접속 국가 코드 (Vercel이 요청 헤더에 넣어 줍니다)
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ country: req.headers['x-vercel-ip-country'] || '' });
}

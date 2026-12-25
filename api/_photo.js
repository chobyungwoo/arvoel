// 사진은 '이용 허락을 확인한' 곳만 여기에 적습니다. 비어 있으면 모든 기사에 분야별 그림이 나옵니다.
// 예: { host: 'images.example.org', credit: '사진: 예시기관 (이용 조건)' }
export const ALLOWED = [];

export function photo(url) {
  try {
    const u = new URL(url);
    const ok = u.protocol === 'https:' && ALLOWED.find(a => a.host === u.hostname);
    return ok ? { image: u.href, credit: ok.credit } : { image: '' };
  } catch {
    return { image: '' };
  }
}

import { createHash } from 'node:crypto';

export const idOf = link => createHash('sha256').update(link).digest('hex').slice(0, 16);

const KEY = /금리|환율|코스피|코스닥|연준|한은|물가|관세|반도체|실적|\b(fed|inflation|rates?|tariffs?|earnings|nasdaq|s&p|dow)\b/i;
const HOT = /속보|급등|급락|폭등|폭락|사상 ?최[고대저]|\b(breaking|surges?|plunges?|record|crash)\b/i;
const words = t => new Set((t.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? [])
  .map(w => w.replace(/(?<=[가-힣]{2})(은|는|이|가|을|를|의|에|도|로)$/, '')));

// 점수: 여러 언론사 보도(+2), 주요 주제(+1), 급변 표현(+1), arvoel 조회(+2)
// 별점은 상대평가: 상위 30%는 5개, 다음 35%는 4개, 나머지는 3개
export function rank(items, views = {}) {
  const sets = items.map(n => words(n.title));
  const scored = items.map((n, i) => {
    const others = new Set();
    items.forEach((m, j) => {
      if (m.source === n.source || Math.abs(m.time - n.time) > 86400000) return;
      let same = 0;
      for (const w of sets[i]) if (sets[j].has(w)) same++;
      if (same >= 3 && same / Math.min(sets[i].size, sets[j].size) >= 0.35) others.add(m.source);
    });
    const id = idOf(n.link), v = views[id] ?? 0;
    const score = Math.min(others.size, 2) + KEY.test(n.title) + HOT.test(n.title) + (v >= 20 ? 2 : v >= 5 ? 1 : 0);
    return { ...n, id, score, outlets: others.size + 1, views: v };
  });

  const order = [...scored].sort((a, b) => b.score - a.score || b.time - a.time);
  const five = Math.round(order.length * 0.3), four = Math.round(order.length * 0.65);
  order.forEach((n, i) => { n.stars = i < five ? 5 : i < four ? 4 : 3; });

  // 최근 24시간 기사를 먼저, 그 안에서 별점 높은 순, 같으면 최신순
  const recent = n => Date.now() - n.time < 86400000;
  return order.sort((a, b) => recent(b) - recent(a) || b.stars - a.stars || b.time - a.time);
}

import { createHash } from 'node:crypto';

export const idOf = link => createHash('sha256').update(link).digest('hex').slice(0, 16);

const KEY = /금리|환율|코스피|코스닥|연준|한은|물가|관세|반도체|실적|\b(fed|inflation|rates?|tariffs?|earnings|nasdaq|s&p|dow)\b/i;
const HOT = /속보|급등|급락|폭등|폭락|사상 ?최[고대저]|\b(breaking|surges?|plunges?|record|crash)\b/i;
const words = t => new Set((t.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? [])
  .map(w => w.replace(/(?<=[가-힣]{2})(은|는|이|가|을|를|의|에|도|로)$/, '')));

// 중요도: 여러 언론사 보도(+2), 주요 주제(+1), arvoel 조회(+2)
// 긴급도: 속보·급변 표현(+3), 발행 1시간/3시간/6시간 이내(+3/+2/+1)
// 별점은 상대평가. [별 개수, 누적 비율]
const IMPORTANCE = [[5, 0.3], [4, 0.65], [3, 1]];                            // 최소 3개, 5개 30%
const URGENCY = [[5, 0.1], [4, 0.3], [3, 0.7], [2, 0.9], [1, 1]];            // 평균 3개, 5개 10%
function grade(list, score, field, scale) {
  const order = [...list].sort((a, b) => score(b) - score(a) || b.time - a.time);
  order.forEach((n, i) => { n[field] = scale.find(([, upto]) => i < Math.round(order.length * upto))[0]; });
}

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
    const age = (Date.now() - n.time) / 3600000;
    const weight = Math.min(others.size, 2) + KEY.test(n.title) + (v >= 20 ? 2 : v >= 5 ? 1 : 0);
    const urgent = (HOT.test(n.title) ? 3 : 0) + (age < 1 ? 3 : age < 3 ? 2 : age < 6 ? 1 : 0);
    return { ...n, id, weight, urgent, outlets: others.size + 1, views: v };
  });

  grade(scored, n => n.weight, 'importance', IMPORTANCE);
  grade(scored, n => n.urgent, 'urgency', URGENCY);

  // 최근 24시간 기사를 먼저, 그 안에서 두 별점의 합이 높은 순, 같으면 최신순
  const recent = n => Date.now() - n.time < 86400000;
  const total = n => n.importance + n.urgency;
  return scored.sort((a, b) => recent(b) - recent(a) || total(b) - total(a) || b.time - a.time);
}

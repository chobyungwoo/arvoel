import { createHash } from 'node:crypto';

export const idOf = link => createHash('sha256').update(link).digest('hex').slice(0, 16);

const KEY = /금리|환율|코스피|코스닥|연준|한은|물가|관세|반도체|실적|\b(fed|inflation|rates?|tariffs?|earnings|nasdaq|s&p|dow)\b/i;
const HOT = /속보|급등|급락|폭등|폭락|사상 ?최[고대저]|\b(breaking|surges?|plunges?|record|crash)\b/i;
const words = t => new Set((t.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? [])
  .map(w => w.replace(/(?<=[가-힣]{2})(은|는|이|가|을|를|의|에|도|로)$/, '')));

// 별 1개에서 시작: 여러 언론사 보도(+2), 주요 주제(+1), 급변 표현(+1), arvoel 조회(+2)
export function rank(items, views = {}) {
  const sets = items.map(n => words(n.title));
  return items.map((n, i) => {
    const others = new Set();
    items.forEach((m, j) => {
      if (m.source === n.source || Math.abs(m.time - n.time) > 86400000) return;
      let same = 0;
      for (const w of sets[i]) if (sets[j].has(w)) same++;
      if (same >= 3 && same / Math.min(sets[i].size, sets[j].size) >= 0.35) others.add(m.source);
    });
    const id = idOf(n.link), v = views[id] ?? 0;
    const score = 1 + Math.min(others.size, 2) + KEY.test(n.title) + HOT.test(n.title) + (v >= 20 ? 2 : v >= 5 ? 1 : 0);
    return { ...n, id, stars: Math.min(score, 5), outlets: others.size + 1, views: v };
  });
}

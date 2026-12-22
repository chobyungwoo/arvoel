// 검색 결과는 분야 정보가 없어 제목의 단어로 추정합니다. 위에서부터 먼저 맞는 분야.
const RULES = [
  ['연예', /배우|가수|아이돌|드라마|영화|컴백|예능|콘서트|K-?팝|\b(movie|singer|actor|k-?pop)\b/i],
  ['스포츠', /야구|축구|농구|배구|골프|올림픽|월드컵|KBO|MLB|EPL|감독 선임|\b(nba|nfl|soccer|golf)\b/i],
  ['정치', /대통령|국회|의원|여당|야당|민주당|국민의힘|선거|장관|탄핵|\b(election|senate|congress|president)\b/i],
  ['경제', /증시|주가|주식|코스피|코스닥|금리|환율|물가|실적|매출|영업이익|수출|투자|부동산|은행|\b(stocks?|earnings|fed|inflation|market|shares)\b/i],
  ['IT', /AI|인공지능|반도체|스마트폰|플랫폼|소프트웨어|클라우드|로봇|\b(chip|software|iphone|tech)\b/i],
  ['국제', /미국|중국|일본|러시아|유럽|트럼프|전쟁|외교|\b(china|russia|war)\b/i],
  ['사회', /경찰|검찰|법원|재판|사고|화재|날씨|교육|의료/],
];
export const categorize = title => RULES.find(([, re]) => re.test(title))?.[0] ?? '기타';

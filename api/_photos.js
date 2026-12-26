// 키즈 뉴스 사진. 이용 조건을 확인할 수 있는 곳(NASA·NOAA·NPS·USFWS, korea.kr 의 공공누리 1유형)에서만 후보를 가져옵니다. 관리자만 씁니다.
const PHOTO_HOST = /^(([a-z0-9-]+\.)*(nasa|noaa|nps|fws)\.gov|d2pn8kiwq2w21t\.cloudfront\.net|([a-z0-9-]+\.)*korea\.kr)$/;
const PAGE_HOST = /^([a-z0-9-]+\.)*((nasa|noaa|nps|fws)\.gov|korea\.kr)$/;
// 저작자 표시에 있어야 하는 기관 이름. 다른 곳의 이름이 있으면 자동으로 넣지 않습니다.
const AGENCY = [[/nasa\.gov|cloudfront\.net/, /NASA|JPL/i, 'NASA'], [/noaa\.gov/, /NOAA/i, 'NOAA'], [/nps\.gov/, /\bNPS\b|National Park Service/i, 'NPS'], [/fws\.gov/, /USFWS|Fish (and|&) Wildlife/i, 'USFWS']];
const agencyOf = url => AGENCY.find(a => a[0].test(String(url).split('/')[2] || '')) || AGENCY[0];
const OTHER = /©|copyright|all rights reserved|getty|reuters|\bAP\b|shutterstock|\b(ESA|CSA|JAXA|ISRO|CNES|DLR|STScI|IPAC|MSSS|ASU|SwRI|APL)\b|spacex|blue origin|boeing|lockheed|northrop|rocket lab|firefly|intuitive machines|astrobotic|universit|\buniv\b|\bUC\b|berkeley|college|museum|society|foundation|institute|observatory|뉴스1|연합|뉴시스|저작권|무단/i;
// 'NASA Earth Observatory' 는 NASA 자체 표시라 'observatory' 검사에서 뺍니다.
const other = text => OTHER.test(String(text).replace(/NASA(['’]s)? Earth Observatory/gi, 'NASA'));
const LOGO = /\b(logo|insignia|emblem|meatball|patch|seal of)\b|로고|휘장|엠블럼/i;
const PERSON = /\b(astronauts?|crew|portraits?|poses?|posing|administrator|engineers?|scientists?|team members?|technicians?|employees?|students?|people|visitors?|managers?|director)\b|우주비행사|인물|직원|장관|대표|관계자/i;
const DRAWING = /artist[’']?s?[ -](concept|illustration|impression|rendering)|\b(illustration|rendering)\b|상상도|조감도|일러스트/i;

export function okPhotoUrl(url, host = PHOTO_HOST) {
  try { const u = new URL(url); return u.protocol === 'https:' && !u.username && !u.port && host.test(u.hostname); } catch { return false; }
}

// 저작자 표시가 사진을 제공한 기관 하나뿐인지 봅니다.
export const agencyCredit = ({ credit, url }) => !!credit && !other(credit) && (/korea\.kr/.test(url) || agencyOf(url)[1].test(credit));

// 낱말로 찾는 참고용 경고입니다. 사람이 사진을 보고 다시 확인해야 합니다.
export function photoWarnings({ credit = '', title = '', caption = '', url = '' }) {
  const out = [], about = `${title} ${caption}`;
  if (!credit) out.push('저작자 표시를 찾지 못했어요. 원문에서 확인하세요.');
  else if (!agencyCredit({ credit, url })) out.push(`${agencyOf(url)[2]} 말고 다른 저작자가 함께 표시돼 있어요: ${credit}`);
  if (/©|copyright|all rights reserved|저작권|무단/i.test(about)) out.push('사진 설명에 저작권 표시가 있어요.');
  if (LOGO.test(about)) out.push('로고·휘장이 있는 사진일 수 있어요.');
  if (PERSON.test(about)) out.push('사람 얼굴이 중심인 사진일 수 있어요.');
  if (DRAWING.test(about)) out.push('실제 사진이 아니라 상상도(그림)일 수 있어요.');
  if (/korea\.kr/.test(url)) out.push('이 사진에도 공공누리 1유형이 적용되는지 원문에서 확인하세요.');
  return out;
}

const line = (v, max) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
export function cleanPhoto(p) {
  if (!p || !p.url) return null;
  const photo = { ...(p.auto && { auto: true }), ...(p.autoCredit && { autoCredit: true }), url: line(p.url, 600), credit: line(p.credit, 120), license: line(p.license, 80), page: line(p.page, 500), title: line(p.title, 200), caption: line(p.caption, 400), altKo: line(p.altKo, 150), altEn: line(p.altEn, 150) };
  return { ...photo, warnings: photoWarnings(photo) };
}

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' };
const decode = s => String(s).replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => {
  if (e[0] !== '#') return NAMED[e] ?? m;
  const n = /x/i.test(e[1]) ? parseInt(e.slice(2), 16) : Number(e.slice(1));
  return n <= 0x10ffff ? String.fromCodePoint(n) : m;
});
const plain = html => decode(String(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => decode(tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i'))?.[1] ?? '');
// NASA 사이트의 큰 원본은 화면에 맞는 크기로 받습니다.
const sized = u => /nasa\.gov\/wp-content\//.test(u) ? u.split('?')[0] + '?w=1200' : u;

async function get(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (arvoel.com)' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r;
}

// 원문 페이지의 사진
export async function fromPage(url) {
  if (!okPhotoUrl(url, PAGE_HOST)) return { items: [], notes: ['원문 주소가 NASA 또는 korea.kr 이 아니라 원문 사진은 찾지 않았어요.'] };
  const r = await get(url);
  if (r.url && !okPhotoUrl(r.url, PAGE_HOST)) return { items: [], notes: ['원문이 다른 사이트로 넘어가 사진을 가져오지 않았어요.'] };
  const html = (await r.text()).slice(0, 3e6);
  const korea = /(^|\.)korea\.kr$/.test(new URL(url).hostname);
  if (korea && !/공공누리[\s\S]{0,80}?(제?\s*1\s*유형)|opentype0?1\b|img_opentype01/.test(html)) return { items: [], notes: ['이 원문에서 공공누리 1유형 표시를 찾지 못해 사진을 가져오지 않았어요.'] };
  const license = korea ? '공공누리 1유형 (사진마다 확인)' : `${agencyOf(url)[2]} 이용 조건`;
  const items = [], seen = new Set();
  const add = (src, alt, caption, around = caption, fallback = false) => {
    let full;
    try { full = new URL(decode(src), url).href; } catch { return; }
    const key = full.split('?')[0];
    if (seen.has(key) || !okPhotoUrl(full) || !/\.(jpe?g|png|webp)$/i.test(key) || /logo|icon|sprite|avatar|opentype/i.test(key)) return;
    const credit = line(around.match(/(?:image |photo )?(?:credits?|courtesy(?: of)?)\s*:?\s*([^|]{2,120})/i)?.[1]?.replace(/[.\s]+$/, '') ?? around.match(/\b((?:NASA|NOAA|NPS|USFWS)(?:\/[\w.\- ]{2,40}){1,4})/)?.[1] ?? '', 120);
    if (korea && /©|저작권|무단|뉴스1|연합|뉴시스/.test(caption)) return;
    seen.add(key);
    items.push({ url: sized(full), thumb: sized(full), title: line(alt, 200), caption: line(caption, 400), credit: credit || (korea ? '대한민국 정책브리핑' : ''), license, page: url, around: line(around, 600), ...(fallback && { fallback: true }) });
  };
  const figures = html.match(/<figure[\s\S]*?<\/figure>/gi) ?? [];
  for (const figure of figures) {
    const img = figure.match(/<img[^>]*>/i)?.[0];
    // 저작자가 설명(figcaption) 밖에 따로 적힌 페이지가 있어 figure 전체에서 찾습니다.
    if (img) add(attr(img, 'src') || attr(img, 'data-src'), attr(img, 'alt'), plain(figure.match(/<figcaption[\s\S]*?<\/figcaption>/i)?.[0] ?? figure), plain(figure));
  }
  const og = html.match(/<meta[^>]+property=["']og:image["'][^>]*>/i)?.[0];
  if (og && !korea) add(attr(og, 'content'), '', '', '', true);
  const published = html.match(/<meta[^>]+property=["']article:published_time["'][^>]*>/i)?.[0];
  return { date: published ? attr(published, 'content').slice(0, 10) : '', figures: figures.length, items: items.slice(0, 12), notes: items.length ? [] : ['원문 페이지에서 쓸 만한 사진을 찾지 못했어요.'] };
}

// NASA 공식 이미지 검색
export async function fromNasa(query) {
  const r = await get(`https://images-api.nasa.gov/search?media_type=image&page_size=12&q=${encodeURIComponent(query)}`);
  const found = (await r.json()).collection?.items ?? [];
  const items = found.slice(0, 12).map(x => {
    const d = x.data?.[0] ?? {}, links = (x.links ?? []).map(l => String(l.href).replace(/^http:/, 'https:')).filter(h => /\.(jpe?g|png)$/i.test(h));
    const pick = tag => links.find(h => h.includes(`~${tag}.`));
    const url = pick('medium') || pick('large') || pick('small') || links[0];
    return url && { url: encodeURI(decodeURI(url)), thumb: encodeURI(decodeURI(pick('thumb') || url)), title: line(d.title, 200), caption: line(d.description, 400), credit: line(d.secondary_creator || d.photographer, 120), license: 'NASA 이용 지침', page: `https://images.nasa.gov/details/${encodeURIComponent(d.nasa_id ?? '')}` };
  }).filter(x => x && okPhotoUrl(x.url));
  return items;
}

export async function findPhotos({ url, query }) {
  const items = [], notes = [];
  const q = line(query, 100);
  const jobs = [url && ['원문 페이지', fromPage(url)], q && ['NASA 이미지 검색', fromNasa(q).then(list => ({ items: list, notes: list.length ? [] : ['NASA 이미지 검색 결과가 없어요. 영어 낱말을 바꿔 보세요.'] }))]].filter(Boolean);
  for (const [name, job] of jobs) {
    try { const d = await job; items.push(...d.items.map(x => ({ ...x, from: name }))); notes.push(...d.notes); }
    catch (e) { notes.push(`${name}에 연결하지 못했어요. (${String(e.message).slice(0, 60)})`); }
  }
  return { items: items.map(x => ({ ...x, warnings: photoWarnings(x) })), notes };
}

// 저장된 사진 한 장을 data 주소로 돌려줍니다. 허용한 곳의 3MB 이하 그림만 받습니다.
export async function photoData(url) {
  if (!okPhotoUrl(url)) throw new Error('host');
  const r = await get(url);
  if (r.url && !okPhotoUrl(r.url)) throw new Error('host');
  const type = String(r.headers.get('content-type')).split(';')[0];
  if (!/^image\/(jpeg|png|webp)$/.test(type) || Number(r.headers.get('content-length')) > 3e6) throw new Error('type');
  const body = Buffer.from(await r.arrayBuffer());
  if (body.length > 3e6) throw new Error('size');
  return `data:${type};base64,${body.toString('base64')}`;
}

// 초안에 자동으로 넣을 사진: 원문 기사에서 앞에 있는 것부터, 걸리는 것이 없는 첫 사진입니다.
// 저작자 표시가 없으면 NASA·NOAA 는 기관 이름으로 적고 '자동 입력' 표시를 남깁니다. korea.kr 사진은 사진별 이용 조건을 확인할 수 없어 자동으로 넣지 않습니다.
export async function autoPhoto(url) {
  if (/^https?:\/\/([a-z0-9-]+\.)*korea\.kr\//.test(url)) return { photo: null, note: 'korea.kr 사진은 사진마다 이용 조건을 확인해야 해서 자동으로 넣지 않았어요.', date: '' };
  const page = await fromPage(url);
  const skipped = [], [, , agency] = agencyOf(url);
  const fill = agency === 'NASA' || agency === 'NOAA' ? agency : '';
  for (const x of page.items) {
    // 기사에 사진이 있는데 모두 걸렸다면, 출처를 알 수 없는 대표 그림으로 대신하지 않습니다.
    if (x.fallback && page.figures) continue;
    const why = photoWarnings({ ...x, credit: x.credit || fill });
    if (x.around && other(x.around) && !why.some(w => /저작/.test(w))) why.push(`사진 설명에 ${agency} 말고 다른 저작자가 있어요.`);
    if (why.length) { skipped.push(why[0]); continue; }
    return { photo: { ...x, credit: x.credit || fill, autoCredit: !x.credit, auto: true }, note: skipped.length ? `앞의 사진 ${skipped.length}장은 건너뛰었어요: ${[...new Set(skipped)].join(' ')}` : '', date: page.date };
  }
  return { photo: null, note: skipped.length ? `자동으로 넣지 않았어요: ${[...new Set(skipped)].join(' ')}` : (page.notes[0] || '원문 기사에서 사진을 찾지 못했어요.'), date: page.date || '' };
}

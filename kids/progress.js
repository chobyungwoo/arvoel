// 진행 현황: 완료한 콘텐츠를 프로필마다 이 기기에 저장합니다(이어하기 코드가 있으면 서버에도). 지난 도장으로 알 수 있는 것도 반영합니다.
// app.js 의 store, current, myStamps, lessons, MATH 를 함께 씁니다.
const storyKey = id => 'story:' + String(id).replace(/-(ko|en)$/, '');
const taleKey = id => 'type:long:' + String(id).replace(/-(ko|en)$/, '');
const doneKey = () => 'done-' + (current()?.id || 'guest');
function markDone(key) {
  const list = store.get(doneKey(), []);
  if (!list.includes(key)) store.set(doneKey(), [...list, key]);
}
function doneSet() {
  const set = new Set(store.get(doneKey(), [])), read = new Set(lessons().map(l => l.id));
  for (const x of myStamps()) {
    const id = String(x.id);
    let m;
    if (read.has(id)) set.add(storyKey(id));
    else if ((m = id.match(/^long-(.+)$/))) set.add(taleKey(m[1]));
    else if ((m = id.match(/^play-([a-z]+)-/))) set.add('play:' + m[1]);
    else if ((m = id.match(/^calm-(sea|fire)-/))) set.add('rest:' + m[1]);
    else if ((m = id.match(/^news-(.+)$/))) set.add('news:' + m[1]);
    else if ((x.type === 'art' || x.type === 'music') && x.title) set.add(`${x.type}-title:${x.title}`);
  }
  return set;
}
// 예전 그림·음악 도장에는 그때 화면 언어의 이름만 남아 있습니다.
const doneNamed = (set, type, key, name) => set.has(`${type}:${key}`) || name.some(n => set.has(`${type}-title:${n}`));
const FREE_ART = ['자유 그리기', 'Drawing'];
// 전체 개수는 실제 콘텐츠 목록에서 셉니다. [완료, 전체]
async function progressOf(kind) {
  const set = doneSet(), count = list => [list.filter(Boolean).length, list.length];
  if (kind === 'stories') return count([...new Set(lessons().map(l => storyKey(l.id)))].map(k => set.has(k)));
  // 뉴스는 지금 게시된 글이 전체입니다. 3살까지는 잠겨 있어 세지 않습니다.
  if (kind === 'news') return newsOpen() ? count((await fetchNews()).map(n => set.has('news:' + n.id))) : null;
  if (kind === 'typing') return count(['type:word', 'type:line', ...new Set(window.STORIES.map(l => taleKey(l.id)))].map(k => set.has(k)));
  if (kind === 'rest') return count([...CALM, ...MENU].map(m => set.has('rest:' + m[0])));
  if (kind === 'math') {
    if (!current()) return null;
    const { GAMES } = await import('/kids/play.js');
    return count([...MATH.bank(current().age).map(q => set.has('math:' + q.id)), ...GAMES.map(g => set.has('play:' + g.id))]);
  }
  if (kind === 'hangul') {
    const { KEYS } = await import('/kids/hangul.js');
    return count(KEYS.map(k => set.has(k)));
  }
  if (kind === 'art') {
    const { PAGES_ART } = await import('/kids/art.js');
    return count([doneNamed(set, 'art', 'free', FREE_ART), ...PAGES_ART.map((p, i) => doneNamed(set, 'art', i, p.name))]);
  }
  const { SONGS } = await import('/kids/piano.js');
  const { LESSONS } = await import('/kids/drum.js');
  return count([...SONGS.map((s, i) => doneNamed(set, 'music', i, s.name)), ...LESSONS.map((l, i) => set.has('drum:' + i))]);
}
// 홈 소메뉴마다 "완료/전체"와 작은 막대를 붙입니다.
function progressTiles(root) {
  for (const kind of ['stories', 'news', 'math', 'hangul', 'art', 'music', 'typing', 'rest']) {
    const tile = root.querySelector(`.tl a[href="#${kind}"]`);
    if (tile) progressOf(kind).then(p => {
      if (!p || !tile.isConnected) return;
      const [n, all] = p;
      tile.insertAdjacentHTML('beforeend', `<em class="prog" aria-label="${T(`${all}개 중 ${n}개 완료`, `${n} of ${all} done`)}"><span>${n}/${all}</span><i><b style="width:${all ? n / all * 100 : 0}%"></b></i></em>`);
    }).catch(() => {});
  }
}

// 이어하기 코드(낱말 1개 + 숫자 4개): 키즈 화면과 보호자 화면이 함께 씁니다. 서버 쪽은 api/_code.js 입니다.
// 저장소 횟수를 아끼려고 들어올 때 한 번, 바뀐 것이 있을 때만 나갈 때 한 번 맞춥니다.
window.CODE = (() => {
  // 순서를 바꾸면 이미 나눠 준 코드가 달라지니 바꾸지 마세요. 모두 100개입니다.
  const WORDS = '고래 whale,사과 apple,토끼 rabbit,기차 train,나비 butterfly,우산 umbrella,포도 grape,딸기 strawberry,바나나 banana,호랑이 tiger,사자 lion,코끼리 elephant,기린 giraffe,펭귄 penguin,거북이 turtle,개구리 frog,오리 duck,고양이 cat,강아지 puppy,다람쥐 squirrel,여우 fox,늑대 wolf,곰 bear,판다 panda,원숭이 monkey,하마 hippo,악어 crocodile,낙타 camel,사슴 deer,조랑말 pony,염소 goat,돼지 pig,병아리 chick,부엉이 owl,앵무새 parrot,독수리 eagle,참새 sparrow,상어 shark,문어 octopus,오징어 squid,새우 shrimp,조개 clam,불가사리 starfish,꿀벌 bee,개미 ant,잠자리 dragonfly,무당벌레 ladybug,달팽이 snail,공룡 dinosaur,로봇 robot,수박 watermelon,복숭아 peach,레몬 lemon,오렌지 orange,체리 cherry,파인애플 pineapple,당근 carrot,감자 potato,옥수수 corn,호박 pumpkin,토마토 tomato,버섯 mushroom,우유 milk,치즈 cheese,쿠키 cookie,케이크 cake,사탕 candy,피자 pizza,김밥 gimbap,만두 dumpling,버스 bus,택시 taxi,비행기 airplane,로켓 rocket,자전거 bicycle,보트 boat,트럭 truck,풍선 balloon,연필 pencil,가방 bag,모자 hat,신발 shoe,장갑 glove,안경 glasses,시계 clock,의자 chair,침대 bed,열쇠 key,피아노 piano,기타 guitar,드럼 drum,나무 tree,장미 rose,구름 cloud,무지개 rainbow,눈사람 snowman,바다 sea,별빛 starlight,보름달 moon,해바라기 sunflower'.split(',').map(x => x.split(' '));
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem('kids-' + k)) ?? d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem('kids-' + k, JSON.stringify(v)); } catch {} };
  const del = k => { try { localStorage.removeItem('kids-' + k); } catch {} };
  const list = () => get('profiles', []);
  const of = id => { const c = get('code-' + id, null); return c && WORDS[c.w] && /^\d{4}$/.test(c.n) ? c : null; };
  const word = (c, en) => WORDS[c.w][en ? 1 : 0];
  const text = (id, en) => { const c = of(id); return c ? word(c, en) + '-' + c.n : ''; };
  const find = v => { const s = String(v).normalize('NFC').toLowerCase().replace(/\s/g, ''); return WORDS.findIndex(w => w.includes(s)); };

  const pack = id => {
    const p = list().find(x => x.id === id);
    return p && { p: { id, face: p.face, age: p.age, nick: p.nick, country: p.country, ok: p.ok, at: p.at || 0 }, uid: get('uid-' + id, ''), st: get('st-' + id, []), done: get('done-' + id, []), wear: get('wear-' + id, null), rec: get('rec-' + id, {}), deco: get('deco-' + id, null) };
  };
  // 받은 기록을 이 기기의 기록과 합칩니다. 이 기기에 있던 것은 지우지 않습니다.
  function absorb(id, d, login) {
    const mine = pack(id);
    if (!mine && !login) return;
    const p = { ...d.p, ok: d.p.ok ? 1 : undefined };
    if (!mine) set('profiles', [...list(), p]);
    else if (p.at > mine.p.at) set('profiles', list().map(x => x.id === id ? { ...x, ...p } : x));
    const st = mine?.st ?? [], has = new Set(st.map(x => x.id)), more = d.st.filter(x => !has.has(x.id));
    if (more.length) set('st-' + id, [...st, ...more].sort((a, b) => (a.date || '') < (b.date || '') ? -1 : (a.date || '') > (b.date || '') ? 1 : 0));
    set('done-' + id, [...new Set([...(mine?.done ?? []), ...d.done])]);
    const rec = { ...d.rec };
    for (const [k, r] of Object.entries(mine?.rec ?? {})) if (!rec[k] || r[0] >= rec[k][0]) rec[k] = r;
    set('rec-' + id, rec);
    if (d.deco && !mine?.deco) set('deco-' + id, d.deco);
    if (d.wear && !(mine?.wear?.at >= d.wear.at)) set('wear-' + id, d.wear);
    if (d.uid) set('uid-' + id, d.uid);
  }
  async function post(body) {
    const s = JSON.stringify(body);
    try {
      // 화면을 나갈 때도 보내지도록 합니다. 브라우저가 64KB까지만 허락해 큰 기록은 그냥 보냅니다.
      const r = await fetch('/api/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: s, keepalive: new Blob([s]).size < 60000 });
      return { status: r.status, data: await r.json().catch(() => ({})) };
    } catch { return { status: 0, data: {} }; }
  }
  const sum = id => { let h = 5381; for (const c of JSON.stringify(pack(id) ?? '')) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h; };
  const mark = id => { try { sessionStorage.setItem('kids-sync-' + id, JSON.stringify({ t: Date.now(), h: sum(id) })); } catch {} };
  const last = id => { try { return JSON.parse(sessionStorage.getItem('kids-sync-' + id)) ?? { t: 0 }; } catch { return { t: 0 }; } };

  // 'ok' 저장함, 'none' 코드 없음, 'gone' 바뀌거나 지워진 코드, 'fail' 저장 못함
  async function sync(id) {
    const c = of(id), data = pack(id);
    if (!c || !data) return 'none';
    const r = await post({ op: 'sync', w: c.w, n: c.n, data });
    if (r.status === 404) { const now = of(id); if (now && now.w === c.w && now.n === c.n) del('code-' + id); return 'gone'; }
    if (r.status !== 200) return 'fail';
    absorb(id, r.data.data);
    mark(id);
    return 'ok';
  }
  async function make(id) {
    const data = pack(id);
    if (!data) return false;
    const r = await post({ op: 'new', data });
    if (r.status !== 200 || !WORDS[r.data.w] || !list().some(p => p.id === id)) return false;
    set('code-' + id, { w: r.data.w, n: r.data.n, ok: 0 });
    mark(id);
    return true;
  }
  const erase = async (c, id) => [200, 404].includes((await post({ op: 'del', w: c.w, n: c.n, id })).status);
  // 서버 기록을 지웁니다. 지운 것이 확인돼야 코드를 뺍니다.
  async function drop(id) {
    const c = of(id);
    if (!c) return true;
    if (!await erase(c, id)) return false;
    del('code-' + id);
    return true;
  }
  // 새 코드를 만든 뒤 옛 코드를 지웁니다. 'old' 는 옛 코드를 못 지운 경우입니다.
  async function rotate(id) {
    if (await sync(id) === 'fail') return 'fail';
    const old = of(id);
    if (!await make(id)) return 'fail';
    if (!old || await erase(old, id)) return 'ok';
    // 옛 코드가 살아 있으면 새 코드를 거두고 옛 코드를 그대로 둡니다.
    await drop(id); set('code-' + id, old);
    return 'fail';
  }
  // 되돌려주는 값: { id } 또는 { error: 'word' | 'full' | 'none' | 'limit' | 'fail' }
  async function login(v, n) {
    const w = find(v);
    if (w < 0 || !/^\d{4}$/.test(n)) return { error: 'word' };
    const r = await post({ op: 'load', w, n });
    if (r.status !== 200) return { error: r.status === 404 ? 'none' : r.status === 429 ? 'limit' : 'fail' };
    const id = r.data.data.p.id;
    if (!list().some(p => p.id === id) && list().length >= 4) return { error: 'full' };
    absorb(id, r.data.data, true);
    set('code-' + id, { w, n, ok: 1 });
    return { id };
  }
  // 서버에 저장된 것을 확인한 뒤에만 이 기기에서 뺍니다.
  async function logout(id) {
    const s = await sync(id);
    if (s !== 'ok') return s;
    set('profiles', list().filter(p => p.id !== id));
    if (get('cur', '') === id) set('cur', '');
    for (const k of Object.keys(localStorage)) if (k.startsWith('kids-') && k.split('-').includes(id)) localStorage.removeItem(k);
    try { sessionStorage.removeItem('kids-sync-' + id); } catch {}
    return 'ok';
  }
  const start = async id => of(id) && Date.now() - last(id).t > 1800000 ? sync(id) : 'none';
  const leaveSave = id => { const l = last(id); if (of(id) && l.h !== sum(id) && Date.now() - l.t > 30000) { mark(id); sync(id).then(s => { if (s === 'fail') try { sessionStorage.removeItem('kids-sync-' + id); } catch {} }); } };
  const noted = id => { const c = of(id); if (c) set('code-' + id, { ...c, ok: 1 }); };
  return { WORDS, of, word, text, find, sync, make, drop, rotate, login, logout, start, leaveSave, noted };
})();

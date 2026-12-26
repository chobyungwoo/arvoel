// 유저 관리: 아이가 입력한 별명(없으면 캐릭터 이름)과 번호 앞 4자리로 보여줍니다.
(() => {
  const $ = id => document.getElementById(id), DAY = 86400000;
  const MENU = { news: '뉴스', stories: '동화', read: '동화·뉴스 읽기', typing: '타자', math: '수학', hangul: '한글 배우기', music: '음악', art: '미술', rest: '휴식시간', words: '단어장', stamps: '도장첩' };
  let users = [];
  const name = x => `${x.n || ARV.KIDS[x.f]?.[0] || '친구'} #${x.u.slice(0, 4).toUpperCase()}`;
  const date = t => new Date(t).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', year: '2-digit', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const span = s => s < 60 ? s + '초' : s < 3600 ? Math.round(s / 60) + '분' : `${Math.floor(s / 3600)}시간 ${Math.round(s % 3600 / 60)}분`;
  const level = x => Math.floor(x.s / 10) + 1;
  const tops = m => Object.entries(m).filter(([k]) => MENU[k]).sort((a, b) => b[1] - a[1]);
  const kst = t => Math.floor((t + 9 * 3600000) / DAY);
  const list = () => {
    const age = $('uAge').value, c = $('uCountry').value, key = $('uSort').value;
    return users.filter(x => (!age || x.a === Number(age)) && (!c || x.c === c)).sort((a, b) => b[key] - a[key]);
  };
  const cells = x => [name(x), x.a + '살', x.c || '-', x.v, span(x.d), x.h, x.s, 'Lv.' + level(x), date(x.t0), date(x.t), tops(x.m).slice(0, 2).map(([k]) => MENU[k]).join(', ') || '-', x.k ? '사용' : '-'];
  function show() {
    const now = kst(Date.now()), seen = n => users.filter(x => now - kst(x.t) < n).length, visits = users.reduce((s, x) => s + x.v, 0), all = {};
    users.forEach(x => Object.entries(x.m).forEach(([k, n]) => { all[k] = (all[k] || 0) + n; }));
    $('uSum').replaceChildren(...[['오늘', seen(1) + '명'], ['최근 7일', seen(7) + '명'], ['최근 30일', seen(30) + '명'], ['접속 1회 평균 체류', visits ? span(Math.round(users.reduce((s, x) => s + x.d, 0) / visits)) : '-'], ['인기 메뉴', tops(all).slice(0, 3).map(([k]) => MENU[k]).join(', ') || '-']].map(([a, b]) => {
      const d = document.createElement('div'), s = document.createElement('b'); s.textContent = b; d.append(a, s); return d;
    }));
    const rows = list();
    $('uTotal').textContent = `${rows.length}명${users.length >= 4500 ? ' · 보관 한도 5,000명에 가까워요.' : ''}`;
    $('uRows').replaceChildren(...rows.map(x => {
      const tr = document.createElement('tr');
      cells(x).forEach((v, i) => { const td = document.createElement('td'); if (!i && ARV.KIDS[x.f]) { td.innerHTML = ARV.kidFace(x.f); td.append(v); } else td.textContent = v; tr.append(td); });
      const b = Object.assign(document.createElement('button'), { type: 'button', textContent: '삭제' }), td = document.createElement('td');
      b.onclick = () => { if (confirm(`${name(x)}의 서버 기록을 삭제할까요? 되돌릴 수 없습니다. 아이 기기의 도장은 그대로 남습니다.`)) load({ action: 'userdel', id: x.u }); };
      const q = Object.assign(document.createElement('button'), { type: 'button', className: 'grey', textContent: x.q ? '순위에 보이기' : '순위에서 숨기기' });
      q.onclick = () => load({ action: 'rankhide', id: x.u });
      td.append(q, b); tr.append(td); return tr;
    }));
  }
  async function load(body = { action: 'users' }) {
    $('uMsg').textContent = '불러오는 중…';
    const r = await adminCall(body);
    $('uMsg').textContent = r.ok ? '' : r.data.error;
    if (!r.ok) return;
    // 현재 도장 칸은 오늘(한국 시간) 받은 도장입니다.
    const day = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
    users = r.data.users.map(x => ({ ...x, h: x.rd === day ? x.r : 0 }));
    const c = $('uCountry').value;
    $('uCountry').replaceChildren(new Option('모든 국가', ''), ...[...new Set(users.map(x => x.c).filter(Boolean))].sort().map(x => new Option(x, x)));
    $('uCountry').value = c; if ($('uCountry').selectedIndex < 0) $('uCountry').value = '';
    show();
  }
  $('uAge').append(...Array.from({ length: 10 }, (_, i) => new Option(i + 1 + '살', i + 1)));
  ['uAge', 'uCountry', 'uSort'].forEach(i => { $(i).onchange = show; });
  $('uLoad').onclick = () => load();
  const csv = () => '\ufeff' + [['유저', '나이', '국가', '누적 접속수', '누적 체류(초)', '오늘 도장', '모은 도장', '레벨', '첫 접속', '마지막 접속', '많이 쓴 메뉴', '이어하기'], ...list().map(x => { const c = cells(x); c[4] = x.d; return c; })].map(r => r.map(v => '"' + String(v).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""') + '"').join(',')).join('\r\n');
  $('uCsv').onclick = () => {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' })), download: 'arvoel-users.csv' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const NAMES = { poop: '똥 피하기', meteor: '운석 피하기', tower: '탑 쌓기' };
  async function games(body = { action: 'games' }) {
    const r = await adminCall(body);
    $('gMsg').textContent = r.ok ? (r.data.games.length ? '' : '오늘 올라온 점수가 없습니다.') : r.data.error;
    if (r.ok) $('gRows').replaceChildren(...r.data.games.map(x => {
      const li = document.createElement('li'), b = Object.assign(document.createElement('button'), { type: 'button', textContent: '삭제' });
      b.onclick = () => { if (confirm(`${x.n || '손님'}의 ${x.s}점 기록을 순위에서 지울까요?`)) games({ action: 'gamedel', id: x.id }); };
      li.append(`${NAMES[x.id.split(':')[0]]} · ${x.n || '손님'} · ${x.s}점 `, b); return li;
    }));
  }
  $('gLoad').onclick = () => games();
  window.ArvUsers = { load, csv };
})();

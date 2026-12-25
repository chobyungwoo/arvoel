// 보호자 확인: 간단한 곱셈을 풀면 이번에 브라우저를 닫을 때까지 열립니다.
// 아이가 실수로 들어오지 않게 하는 문이며, 보안 장치는 아닙니다.
(() => {
  if (/bot|crawl|spider|slurp|yeti|facebookexternalhit|kakaotalk-scrap/i.test(navigator.userAgent)) return;
  try { if (sessionStorage.getItem('arv-parent')) return; } catch {}
  const root = document.documentElement;
  root.classList.add('gated');
  const style = document.createElement('style');
  style.textContent = `.gated body>*:not(#gate){display:none!important}#gate{min-height:100vh;display:grid;place-content:center;justify-items:center;gap:12px;padding:24px;text-align:center;background:#eef0f8;color:#1d2150;font:17px/1.6 system-ui,"Apple SD Gothic Neo",sans-serif;word-break:keep-all}
#gate img{width:180px;height:auto}#gate h1{font-size:22px;margin:0}#gate output{font-size:36px;font-weight:700}#gate input{width:180px;min-height:52px;font-size:24px;text-align:center;border:2px solid #1d2150;border-radius:14px;background:#fff;color:#1d2150}
#gate button,#gate a{display:flex;align-items:center;justify-content:center;width:220px;min-height:48px;border-radius:999px;border:2px solid #1d2150;background:#ffd23f;color:#1d2150;font:inherit;text-decoration:none}#gate a{background:#fff}#gate p{margin:0}#gate form{display:grid;justify-items:center;gap:10px}`;
  document.head.append(style);
  document.addEventListener('DOMContentLoaded', () => {
    const en = location.pathname.includes('/en') || (() => { try { return localStorage.getItem('lang') === 'en'; } catch { return false; } })();
    const T = (ko, e) => en ? e : ko;
    const gate = document.createElement('main');
    gate.id = 'gate';
    let a, b;
    const ask = () => { a = 12 + Math.floor(Math.random() * 8); b = 6 + Math.floor(Math.random() * 4); gate.querySelector('output').textContent = `${a} × ${b} = ?`; gate.querySelector('input').value = ''; };
    gate.innerHTML = `<img src="/logo-arv.png" alt="ARVOEL"><h1>${T('보호자 확인', 'Grown-ups only')}</h1><p>${T('여기는 어른용 화면이에요. 답을 입력해 주세요.', 'This area is for adults. Type the answer.')}</p>
      <form><output></output><p><input inputmode="numeric" autocomplete="off" aria-label="${T('답', 'Answer')}" required></p><button>${T('들어가기', 'Enter')}</button></form><p role="status"></p><a href="/">${T('키즈홈으로', 'Back to Kids')}</a>`;
    document.body.prepend(gate);
    addEventListener('keydown', e => { if (e.key === 'Escape' && gate.isConnected) location.href = '/'; });
    ask();
    gate.querySelector('form').onsubmit = e => {
      e.preventDefault();
      if (Number(gate.querySelector('input').value) !== a * b) { gate.querySelector('[role=status]').textContent = T('답이 달라요. 새 문제를 풀어 주세요.', 'Not quite. Try this one.'); ask(); return; }
      try { sessionStorage.setItem('arv-parent', '1'); } catch {}
      gate.remove();
      root.classList.remove('gated');
      dispatchEvent(new Event('arv-parent'));
    };
  });
})();

// 원문 링크는 보호자가 곱셈 문제를 풀어야 열립니다. 누를 때마다 새로 묻습니다. (kids/news.js 의 askParent 와 같은 규칙)
document.querySelector('[data-origin]')?.addEventListener('click', e => {
  const url = e.currentTarget.dataset.origin, d = document.createElement('dialog');
  let a, b;
  d.setAttribute('aria-label', '보호자 확인');
  d.innerHTML = `<h2>보호자 확인</h2><p>원문은 어른과 함께 봐요. 답을 입력해 주세요.</p>
<form><output></output><input inputmode="numeric" autocomplete="off" aria-label="답" required><button class="btn on">확인</button></form>
<p role="status"></p><button type="button" class="btn shut">닫기</button>`;
  const q = s => d.querySelector(s);
  const ask = () => { a = 12 + Math.floor(Math.random() * 8); b = 6 + Math.floor(Math.random() * 4); q('output').textContent = `${a} × ${b} = ?`; q('input').value = ''; };
  q('.shut').onclick = () => d.close();
  d.onclose = () => d.remove();
  q('form').onsubmit = ev => {
    ev.preventDefault();
    if (Number(q('input').value) !== a * b) { q('[role=status]').textContent = '답이 달라요. 새 문제를 풀어 주세요.'; ask(); return; }
    const go = Object.assign(document.createElement('a'), { className: 'btn on', href: url, target: '_blank', rel: 'noopener noreferrer', textContent: '원문 열기 ↗' });
    q('form').replaceWith(go);
    q('[role=status]').textContent = '새 창에서 열려요.';
    go.focus();
  };
  document.body.append(d);
  ask();
  d.showModal();
  q('input').focus();
});

// Deskmate Games의 방: 넘겨넘겨 쪽의 단추들과 방문 수 세기
(function () {
  function all(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function press(l, b) { l.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
  // 놀이 묶음 고르기
  var T = all('.pt button');
  T.forEach(function (b) { b.addEventListener('click', function () { press(T, b); all('.pp').forEach(function (p) { p.hidden = p.dataset.p !== b.dataset.p; }); }); });
  // 놀이 그림을 누르면 규칙 한 줄
  all('.pp').forEach(function (p) {
    var g = all('.gm button', p), r = p.querySelector('.ru');
    g.forEach(function (b) { b.addEventListener('click', function () { press(g, b); var n = document.createElement('b'); n.textContent = b.querySelector('b').textContent; r.replaceChildren(n, b.dataset.r); }); });
  });
  // 휴대폰 화면 넷을 차례로 보여 줘요. 누르면 그 자리에 멈춰요
  var S = all('.stp button'), H = all('.scr .ph'), i = 0, t = 0;
  function go(n) { i = n; press(S, S[n]); H.forEach(function (x, j) { x.classList.toggle('on', j === n); }); }
  if (S.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) t = setInterval(function () { go((i + 1) % S.length); }, 2400);
  S.forEach(function (b, n) { b.addEventListener('click', function () { clearInterval(t); go(n); }); });
  // 방문 수 세기(쿠키 없음). 이름은 tabs.js의 GOATCOUNTER와 같게 둬요
  function count() {
    if (/^(localhost|127\.)/.test(location.hostname)) return;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://koinobia.goatcounter.com/count');
    document.head.appendChild(s);
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', count, { once: true }); else count();
})();

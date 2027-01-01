// 홈, 앱, 코이데, 디다코, 교육과 책, 이야기, 소식 목록의 움직임이에요(2026-12-24 새 디자인). 모양은 look.css에 있어요.
// 움직임 줄이기를 켠 기기에서는 글과 그림이 처음부터 다 보이고 아무것도 움직이지 않아요.
(() => {
  const D = document, H = D.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $$ = (q, r = D) => [...r.querySelectorAll(q)], clamp = x => Math.max(0, Math.min(1, x));
  if (calm) H.classList.remove('js');

  // 화면에 들어오면 한 번 나타나는 것들
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .35 });
  $$('.see,.lay').forEach(e => seen.observe(e));

  // 앱 화면: 단추를 누르면 PC와 휴대폰 화면이 함께 바뀌어요
  $$('.sw').forEach(w => {
    const bs = $$('button', w), im = ['.sc', '.pcs'].map(q => $$(q + ' img', w.nextElementSibling));
    bs.forEach((b, n) => b.onclick = () => { bs.forEach(x => x.setAttribute('aria-pressed', x === b)); im.forEach(g => g.forEach((e, i) => e.classList.toggle('on', i === n))); });
  });
  // 교육과 책의 책장 바로가기, 흐르는 줄 멈추기, 종류 고르기
  $$('.jump button').forEach(b => b.onclick = () => D.getElementById(b.dataset.to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
  $$('.hold').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.previousElementSibling.classList.toggle('off')));
  const pick = (box, row) => D.addEventListener('click', e => {
    const b = e.target.closest(box + ' button');
    if (!b) return;
    $$(box + ' button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const c = b.textContent, more = D.querySelector('.more');
    if (more) more.hidden = true;
    $$(row).forEach(n => n.hidden = c !== '전체' && n.dataset.c !== c);
  });
  pick('.newsf', '.nw'); pick('.libf', '.b1');

  // 제목과 설명은 낱말로 나누어 두고 올라오는 만큼 차례로 진해져요. 회색과 짙은 칸은 올라오면서 넓어져요
  const fills = [], pans = [];
  if (!calm) {
    $$('main section:not(:first-child) h2,main section:not(:first-child) .s').forEach(e => {
      const ws = [];
      [...e.childNodes].forEach(n => {
        if (n.nodeType !== 3) return;
        const f = D.createDocumentFragment();
        n.data.split(/(\s+)/).forEach(t => { if (!t.trim()) { f.append(t); return; } const i = D.createElement('span'); i.textContent = t; ws.push(i); f.append(i); });
        n.replaceWith(f);
      });
      fills.push([e, ws]);
    });
    $$('main section.gray:not(:first-child),main section.deep:not(:first-child)').forEach(e => { e.classList.add('pan'); pans.push(e); });
  }
  const tick = () => {
    const h = innerHeight, left = H.scrollHeight - h - scrollY;
    fills.forEach(([e, ws]) => {
      const t = e.getBoundingClientRect().top, end = Math.max(h * .62, t - left + 8), k = clamp((end + h * .3 - t) / (h * .3)) * (ws.length + 3);
      ws.forEach((x, i) => x.style.opacity = (.16 + .84 * clamp((k - i) / 3)).toFixed(2));
    });
    pans.forEach(e => {
      const t = e.getBoundingClientRect().top, end = Math.max(h * .12, t - left), k = 1 - clamp((h - t) / Math.max(1, h - end));
      e.style.setProperty('--k', k.toFixed(3));
    });
    $$('.para').forEach(e => {
      const r = e.getBoundingClientRect(), w = $$('i', e), n = clamp((h * .82 - r.top) / (r.height + h * .3)) * w.length;
      w.forEach((x, i) => x.classList.toggle('l', i < n));
    });
  };
  if (!calm) {
    let wait = 0;
    const ask = () => { if (!wait) { wait = 1; requestAnimationFrame(() => { wait = 0; tick(); }); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); addEventListener('pageshow', ask);
    tick();
  }
  // 도키마 소개의 맞춤 학습 원리: 앱(dokima source/engine.js)과 같은 계산이다
  const irt = document.getElementById('irt');
  if (irt) {
    const B = [-2.5, -1.5, -.5, .5, 1.5, 2.5], bars = $$('.irtb>div'), paint = () => {
      const v = (irt.value - 500) / 100, p = B.map(b => Math.round((.1 + .9 / (1 + Math.exp(b - v))) * 100));
      const on = B.reduce((a, b, i) => Math.abs(b - v) < Math.abs(B[a] - v) - 1e-9 ? i : a, 0);
      bars.forEach((e, i) => { e.className = i === on ? 'on' : ''; e.style.setProperty('--p', p[i] + '%'); e.firstChild.textContent = p[i] + '%'; });
      document.getElementById('irtq').textContent = '난이도 ' + (on + 1); document.getElementById('irtp').textContent = p[on] + '%';
      document.getElementById('irto').textContent = irt.value + '점'; irt.setAttribute('aria-valuetext', irt.value + '점');
    };
    irt.oninput = paint; paint();
  }
})();

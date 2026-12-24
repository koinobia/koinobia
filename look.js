// 홈, 앱, 코이데, 디다코, 공방, 이야기, 소식 목록의 움직임이에요(2026-12-24 새 디자인). 모양은 look.css에 있어요.
// 움직임 줄이기를 켠 기기에서는 글과 그림이 처음부터 다 보이고 아무것도 움직이지 않아요.
(() => {
  const D = document, H = D.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const $$ = (q, r = D) => [...r.querySelectorAll(q)], clamp = x => Math.max(0, Math.min(1, x));
  if (calm) H.classList.remove('js');

  // 화면에 들어오면 한 번 나타나는 것들
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .35 });
  $$('.see,.lay').forEach(e => seen.observe(e));

  // 이야기의 매듭: 가닥 셋을 한 줄로 잇듯 차례로 드러내요
  const kn = D.getElementById('kn');
  if (kn && !calm) {
    const N = 360, at = i => { const t = i / N * Math.PI * 2; return [258 + 66 * (Math.sin(t) + 2 * Math.sin(2 * t)), 262 - 66 * (2 * Math.cos(2 * t) - Math.cos(t))]; };
    const strand = $$('path', kn).map((e, j) => {
      const f = [];
      for (let i = 0; i < N; i++) {
        const [x, y] = at(i), [u, w] = at(i + .5), d = Math.hypot(u - x, w - y);
        f.push([-36, -24, -12, 0, 12, 24, 36].some(o => { const q = kn.ownerSVGElement.createSVGPoint(); q.x = x - (w - y) / d * o; q.y = y + (u - x) / d * o; return e.isPointInFill(q); }));
      }
      // 기준 곡선 둘레(±36)에서 이 가닥이 가장 길게 이어진 자리가 가닥의 처음과 끝이에요
      let g = [0, 0], st = -1;
      for (let i = 0; i < N * 2; i++) { if (f[i % N]) { if (st < 0) st = i; if (i - st > g[1] - g[0]) g = [st, i]; } else st = -1; }
      return { e, j, a: g[0] % N, n: g[1] - g[0] };
    }).sort((x, y) => x.a - y.a);
    strand.forEach((x, i) => {
      const to = (strand[(i + 1) % 3].a - x.a + N) % N;
      let p = '';
      for (let k = -3; k <= to + 3; k++) p += (p ? 'L' : 'M') + at(x.a + k).map(v => v.toFixed(1)).join(' ');
      x.l = D.getElementById('ln' + x.j); x.l.setAttribute('d', p); x.L = x.l.getTotalLength(); x.l.style.strokeDasharray = x.L + ' ' + x.L;
    });
    const LS = strand.reduce((t, x) => t + x.L, 0);
    const draw = q => {
      let o = q * LS;
      strand.forEach(x => {
        const v = clamp(o / x.L); o -= x.L;
        x.e.style.visibility = v > 0 ? '' : 'hidden'; x.l.style.strokeDashoffset = x.L * (1 - v); x.e.setAttribute('mask', 'url(#mk' + x.j + ')');
        if (q >= 1) x.e.removeAttribute('mask');
      });
    };
    draw(0);
    const ko = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      ko.disconnect();
      let t0;
      const f = t => { t0 ??= t; const k = clamp((t - t0) / 2600); draw(k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, { threshold: .15 });
    ko.observe(D.querySelector('.knot'));
  }

  // 앱 화면: 단추를 누르면 PC와 휴대폰 화면이 함께 바뀌어요
  $$('.sw').forEach(w => {
    const bs = $$('button', w), im = ['.sc', '.pcs'].map(q => $$(q + ' img', w.nextElementSibling));
    bs.forEach((b, n) => b.onclick = () => { bs.forEach(x => x.setAttribute('aria-pressed', x === b)); im.forEach(g => g.forEach((e, i) => e.classList.toggle('on', i === n))); });
  });
  // 공방의 책장 바로가기, 흐르는 줄 멈추기, 종류 고르기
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
})();

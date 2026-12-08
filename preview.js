// 첫 과 미리보기를 e-book처럼 한 쪽씩 넘기며 읽게 해 주는 코드예요(2026-12-08).
//  - 글 쪽(books/<id>/preview/)의 글은 그대로 HTML에 있어요(검색 로봇은 그걸 읽어요). 이 코드는 [e-book처럼 한 쪽씩 읽기]를 누르면
//    같은 글을 복사해 화면 가득한 읽기 창에 가로 단으로 흘려 넣고, 쪽을 넘겨 보여 줘요. 끄면 원래 글 쪽으로 돌아와요.
//  - 쪽 넘기기: 화면 양옆 누르기, 밀기(스와이프), 방향키·스페이스, 아래 슬라이더. 글자 크기와 어두운 화면은 [Aa]에서 바꿔요.
//  - 읽던 곳, 글자 크기, 화면 색은 이 기기(브라우저 localStorage)에만 기억해요. 서버로 보내지 않아요.
(function () {
  'use strict';
  var art = document.querySelector('article.pv');
  var openBtn = document.getElementById('pvOpen');
  if (!art || !openBtn || !window.CSS || !CSS.supports('column-width', '10px')) return;
  var bookId = document.body.getAttribute('data-preview') || 'book';
  var KEY = 'koinobia-reader';

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(patch) {
    var s = load();
    Object.keys(patch).forEach(function (k) { s[k] = patch[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 저장이 안 되어도 읽는 데는 문제없어요 */ }
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(label, text, cls) {
    var b = el('button', cls || 'rd-btn', text);
    b.type = 'button';
    b.setAttribute('aria-label', label);
    return b;
  }

  var SIZES = [0.9, 1, 1.12, 1.25, 1.4];
  var GAP = 40, MAXW = 680;
  var root, stage, view, pages, bar, counter, slider, menu, settings, titleEl, closeBtn, lastFocus;
  var viewW = 0, viewH = 0, total = 1, cur = 0, built = false;
  var state = load();
  var sizeIdx = typeof state.size === 'number' && state.size >= 0 && state.size < SIZES.length ? state.size : 1;
  var dark = state.dark != null ? !!state.dark : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.getAttribute('data-theme') !== 'light');

  function build() {
    root = el('div', 'rd');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', '미리보기 e-book 읽기');
    root.tabIndex = -1;

    var top = el('div', 'rd-top');
    closeBtn = btn('읽기 끄고 글 쪽으로 돌아가기', '×', 'rd-btn rd-close');
    titleEl = el('span', 'rd-title', (document.querySelector('.pv-title') || {}).textContent || '미리보기');
    var menuBtn = btn('목차', '목차');
    var setBtn = btn('글자 크기와 화면 색', 'Aa');
    top.appendChild(closeBtn); top.appendChild(titleEl); top.appendChild(menuBtn); top.appendChild(setBtn);

    stage = el('div', 'rd-stage');
    view = el('div', 'rd-view');
    pages = el('div', 'rd-pages');
    var clone = art.cloneNode(true);
    var o = clone.querySelector('.pv-open'); if (o) o.remove();
    [].forEach.call(clone.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    pages.appendChild(clone);
    view.appendChild(pages); stage.appendChild(view);
    var prev = btn('앞 쪽', '‹', 'rd-nav rd-prev'), next = btn('다음 쪽', '›', 'rd-nav rd-next');
    stage.appendChild(prev); stage.appendChild(next);

    bar = el('div', 'rd-bottom');
    slider = el('input', 'rd-slider');
    slider.type = 'range'; slider.min = 0; slider.max = 0; slider.value = 0; slider.step = 1;
    slider.setAttribute('aria-label', '쪽 이동');
    counter = el('span', 'rd-count');
    counter.setAttribute('aria-live', 'polite');
    bar.appendChild(slider); bar.appendChild(counter);

    // 목차: 단계 제목(마음 열기, 들어가며 …)과 각주로 건너뛰어요
    menu = el('div', 'rd-menu'); menu.hidden = true;
    menu.appendChild(el('p', 'rd-menu-t', '목차'));
    [].forEach.call(pages.querySelectorAll('.pv-stage, .pv-notes h3, .pv-wrap h3'), function (h) {
      var b = el('button', 'rd-menu-i', h.textContent); b.type = 'button';
      b.addEventListener('click', function () { menu.hidden = true; go(pageOf(h)); });
      menu.appendChild(b);
    });

    // 글자 크기와 화면 색
    settings = el('div', 'rd-menu rd-set'); settings.hidden = true;
    var row1 = el('div', 'rd-row'); row1.appendChild(el('span', null, '글자 크기'));
    var minus = btn('글자 작게', '가-'), plus = btn('글자 크게', '가+');
    row1.appendChild(minus); row1.appendChild(plus);
    var row2 = el('div', 'rd-row'); row2.appendChild(el('span', null, '화면'));
    var light = btn('밝은 화면', '밝게'), night = btn('어두운 화면', '어둡게');
    row2.appendChild(light); row2.appendChild(night);
    settings.appendChild(row1); settings.appendChild(row2);

    root.appendChild(top); root.appendChild(stage); root.appendChild(bar); root.appendChild(menu); root.appendChild(settings);
    document.body.appendChild(root);

    // 이벤트
    closeBtn.addEventListener('click', close);
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    slider.addEventListener('input', function () { go(+slider.value); });
    menuBtn.addEventListener('click', function () { settings.hidden = true; menu.hidden = !menu.hidden; });
    setBtn.addEventListener('click', function () { menu.hidden = true; settings.hidden = !settings.hidden; });
    minus.addEventListener('click', function () { resize(Math.max(0, sizeIdx - 1)); });
    plus.addEventListener('click', function () { resize(Math.min(SIZES.length - 1, sizeIdx + 1)); });
    light.addEventListener('click', function () { setDark(false); });
    night.addEventListener('click', function () { setDark(true); });
    // 글 칸 누르기: 왼쪽 30%는 앞 쪽, 오른쪽 30%는 다음 쪽. 링크·단추·표는 그대로 눌려요
    stage.addEventListener('click', function (e) {
      menu.hidden = true; settings.hidden = true;
      if (e.target.closest('a, button, .pv-tablewrap, input')) return;
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x < 0.3) go(cur - 1); else if (x > 0.7) go(cur + 1);
    });
    // 밀기
    var sx = 0, sy = 0, tracking = false;
    stage.addEventListener('touchstart', function (e) {
      tracking = e.touches.length === 1 && !e.target.closest('.pv-tablewrap');
      if (tracking) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    built = true;
  }

  function onKey(e) {
    if (!root || root.hidden) return;
    if (e.key === 'Escape') { if (!menu.hidden || !settings.hidden) { menu.hidden = true; settings.hidden = true; } else close(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.target.closest('button, input'))) { e.preventDefault(); go(cur + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
  }
  var rt = 0;
  function onResize() { if (root && !root.hidden) { clearTimeout(rt); rt = setTimeout(function () { layout(frac()); }, 120); } }

  // 지금 읽는 자리를 0~1로(글자 크기를 바꿔도 같은 자리를 유지하려고)
  function frac() { return total > 1 ? cur / (total - 1) : 0; }
  function pageOf(node) {
    var left = node.getBoundingClientRect().left - pages.getBoundingClientRect().left;
    return Math.max(0, Math.floor((left + 2) / (viewW + GAP)));
  }
  function layout(at) {
    var sw = stage.clientWidth, sh = stage.clientHeight;
    viewW = Math.min(MAXW, sw - 2 * 22);
    viewH = sh - 24;
    view.style.width = viewW + 'px';
    view.style.height = viewH + 'px';
    view.style.left = Math.round((sw - viewW) / 2) + 'px';
    pages.style.fontSize = (16 * SIZES[sizeIdx]) + 'px';
    pages.style.height = viewH + 'px';
    pages.style.width = viewW + 'px';
    pages.style.columnWidth = viewW + 'px';
    pages.style.columnGap = GAP + 'px';
    pages.style.transform = 'none';
    total = Math.max(1, Math.round((pages.scrollWidth + GAP) / (viewW + GAP)));
    slider.max = total - 1;
    go(Math.round((at || 0) * (total - 1)));
  }
  function go(n) {
    cur = Math.max(0, Math.min(total - 1, n));
    pages.style.transform = 'translateX(' + (-cur * (viewW + GAP)) + 'px)';
    slider.value = cur;
    counter.textContent = (cur + 1) + ' / ' + total;
    var p = load().pos || {};
    p[bookId] = total > 1 ? cur / (total - 1) : 0;
    save({ pos: p });
  }
  function resize(i) { var f = frac(); sizeIdx = i; save({ size: i }); layout(f); }
  function setDark(d) { dark = d; root.setAttribute('data-rd', d ? 'dark' : 'light'); save({ dark: d }); }

  function open() {
    lastFocus = document.activeElement;
    if (!built) build();
    root.hidden = false;
    root.setAttribute('data-rd', dark ? 'dark' : 'light');
    document.documentElement.classList.add('rd-lock');
    var p = (load().pos || {})[bookId] || 0;
    layout(p);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!root.hidden) layout(frac()); });
    root.focus();
  }
  function close() {
    root.hidden = true; menu.hidden = true; settings.hidden = true;
    document.documentElement.classList.remove('rd-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  openBtn.hidden = false;
  openBtn.addEventListener('click', open);
})();

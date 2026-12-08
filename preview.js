// 첫 과 미리보기를 e-book처럼 넘기며 읽게 해 주는 코드예요(2026-12-08). 읽는 방법이 둘이에요.
//  1) 책 모양 그대로 보기: 실제 책 PDF의 쪽을 그림으로 만든 것(tools/make-preview-pages.py)을 한 쪽씩, 넓은 화면에서는 펼친 두 쪽으로 넘겨 봐요(파일 맨 아래).
//  2) 글자 크기 바꿔 읽기: 아래 설명처럼 글을 가로 단으로 흘려 넣어요.
// 아래부터는 2)번 설명이에요.
//  - 글 쪽(books/<id>/preview/)의 글은 그대로 HTML에 있어요(검색 로봇은 그걸 읽어요). 이 코드는 [e-book처럼 한 쪽씩 읽기]를 누르면
//    같은 글을 복사해 화면 가득한 읽기 창에 가로 단으로 흘려 넣고, 쪽을 넘겨 보여 줘요. 끄면 원래 글 쪽으로 돌아와요.
//  - 쪽 넘기기: 화면 양옆 누르기, 밀기(스와이프), 방향키·스페이스, 아래 슬라이더. 글자 크기와 어두운 화면은 [Aa]에서 바꿔요.
//  - 읽던 곳, 글자 크기, 화면 색은 이 기기(브라우저 localStorage)에만 기억해요. 서버로 보내지 않아요.
(function () {
  'use strict';
  var art = document.querySelector('article.pv');
  var openBtn = document.getElementById('pvOpen');
  if (!art || !openBtn || !window.CSS || !CSS.supports('column-width', '10px')) return;  // (글자 크기 바꿔 읽기)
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

// ── 책 모양 그대로 보기 ──
// 단추(#pvBook)의 data-pages에 적힌 그림 목록(맨 앞이 표지, 그다음이 책의 1쪽, 2쪽, …)을 보여 줘요.
// 휴대폰·좁은 화면은 한 쪽씩, 넓은 화면은 실제 책처럼 펼친 두 쪽씩(표지와 1쪽은 혼자, 그다음은 2·3쪽, 4·5쪽, …) 넘겨요.
(function () {
  'use strict';
  var b = document.getElementById('pvBook');
  if (!b) return;
  var list;
  try { list = JSON.parse(b.getAttribute('data-pages') || '[]'); } catch (e) { list = []; }
  list = list.filter(function (u) { return typeof u === 'string' && /^\/books\/[\w./-]+\.webp$/.test(u); });
  if (!list.length) return;
  var bookId = document.body.getAttribute('data-preview') || 'book';
  var KEY = 'koinobia-reader';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(k, v) { var s = load(); s[k] = v; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 저장이 안 되어도 읽는 데는 문제없어요 */ } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, text, cls) { var x = el('button', cls || 'rd-btn', text); x.type = 'button'; x.setAttribute('aria-label', label); return x; }

  var root, stage, spreadEl, slider, counter, closeBtn, zoomBtn, prevBtn, nextBtn, lastFocus;
  var spreads = [], cur = 0, wide = false, zoom = false, built = false;
  var dark = (load().dark != null) ? !!load().dark : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.getAttribute('data-theme') !== 'light');

  // 펼침 만들기: 좁은 화면은 쪽마다 하나, 넓은 화면은 [표지] [1쪽] [2,3] [4,5] …
  function makeSpreads() {
    wide = window.innerWidth >= 900 && window.innerWidth > window.innerHeight * 1.05;
    spreads = [];
    if (!wide) { list.forEach(function (u, i) { spreads.push([i]); }); return; }
    spreads.push([0]); if (list.length > 1) spreads.push([1]);
    for (var i = 2; i < list.length; i += 2) spreads.push(i + 1 < list.length ? [i, i + 1] : [i]);
  }
  function label(sp) {
    function n(i) { return i === 0 ? '표지' : i + '쪽'; }
    return sp.length === 2 ? n(sp[0]) + '·' + n(sp[1]) : n(sp[0]);
  }
  function pageAt(n) { return Math.max(0, Math.min(list.length - 1, n)); }
  function show() {
    var sp = spreads[cur];
    spreadEl.textContent = '';
    spreadEl.className = 'rb-spread' + (sp.length === 2 ? ' rb-two' : '');
    sp.forEach(function (i) {
      var img = el('img', 'rb-page');
      img.src = list[i]; img.alt = i === 0 ? '책 표지' : '책 ' + i + '쪽'; img.decoding = 'async';
      spreadEl.appendChild(img);
    });
    // 앞뒤 펼침을 미리 받아 두면 넘길 때 바로 보여요
    [cur - 1, cur + 1].forEach(function (k) { if (spreads[k]) spreads[k].forEach(function (i) { var im = new Image(); im.src = list[i]; }); });
    slider.max = spreads.length - 1; slider.value = cur;
    counter.textContent = label(sp) + ' / ' + (list.length - 1) + '쪽';
    save('bookpos-' + bookId, sp[0]);
    prevBtn.disabled = cur === 0; nextBtn.disabled = cur === spreads.length - 1;
    stage.scrollLeft = 0; stage.scrollTop = 0;
  }
  function go(n) { if (zoom) return; cur = Math.max(0, Math.min(spreads.length - 1, n)); show(); }
  function setZoom(z) {
    zoom = z; stage.classList.toggle('rb-zoomed', z);
    zoomBtn.textContent = z ? '줄이기' : '확대';
    zoomBtn.setAttribute('aria-pressed', z ? 'true' : 'false');
  }
  function relayout() {
    var at = spreads[cur] ? spreads[cur][0] : 0;
    makeSpreads();
    cur = 0;
    for (var k = 0; k < spreads.length; k++) if (spreads[k].indexOf(pageAt(at)) >= 0) { cur = k; break; }
    show();
  }

  function build() {
    root = el('div', 'rd rb');
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', '책 모양 그대로 보기'); root.tabIndex = -1;
    var top = el('div', 'rd-top');
    closeBtn = btn('닫기', '×', 'rd-btn rd-close');
    var title = el('span', 'rd-title', (document.querySelector('.pv-title') || {}).textContent || '미리보기');
    zoomBtn = btn('쪽 확대', '확대'); zoomBtn.setAttribute('aria-pressed', 'false');
    var night = btn('화면 밝기 바꾸기', '밝기');
    top.appendChild(closeBtn); top.appendChild(title); top.appendChild(zoomBtn); top.appendChild(night);
    stage = el('div', 'rd-stage rb-stage');
    spreadEl = el('div', 'rb-spread');
    stage.appendChild(spreadEl);
    prevBtn = btn('앞 쪽', '‹', 'rd-nav rd-prev'); nextBtn = btn('다음 쪽', '›', 'rd-nav rd-next');
    stage.appendChild(prevBtn); stage.appendChild(nextBtn);
    var bar = el('div', 'rd-bottom');
    slider = el('input', 'rd-slider'); slider.type = 'range'; slider.min = 0; slider.max = 0; slider.value = 0; slider.step = 1; slider.setAttribute('aria-label', '쪽 이동');
    counter = el('span', 'rd-count rb-count'); counter.setAttribute('aria-live', 'polite');
    bar.appendChild(slider); bar.appendChild(counter);
    root.appendChild(top); root.appendChild(stage); root.appendChild(bar);
    document.body.appendChild(root);

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { go(cur - 1); });
    nextBtn.addEventListener('click', function () { go(cur + 1); });
    slider.addEventListener('input', function () { go(+slider.value); });
    zoomBtn.addEventListener('click', function () { setZoom(!zoom); });
    night.addEventListener('click', function () { dark = !dark; root.setAttribute('data-rd', dark ? 'dark' : 'light'); save('dark', dark); });
    stage.addEventListener('click', function (e) {
      if (zoom || e.target.closest('button')) return;
      var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
      if (x < 0.25) go(cur - 1); else if (x > 0.75) go(cur + 1);
    });
    var sx = 0, sy = 0, tracking = false;
    stage.addEventListener('touchstart', function (e) { tracking = !zoom && e.touches.length === 1; if (tracking) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (!root || root.hidden) return;
      if (e.key === 'Escape') { if (zoom) setZoom(false); else close(); }
      else if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !e.target.closest('button, input'))) { e.preventDefault(); go(cur + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
    });
    var rt = 0;
    window.addEventListener('resize', function () { if (root && !root.hidden) { clearTimeout(rt); rt = setTimeout(relayout, 120); } });
    built = true;
  }
  function open() {
    lastFocus = document.activeElement;
    if (!built) build();
    root.hidden = false; root.setAttribute('data-rd', dark ? 'dark' : 'light');
    document.documentElement.classList.add('rd-lock');
    setZoom(false);
    var start = +(load()['bookpos-' + bookId] || 0);
    makeSpreads(); cur = 0;
    for (var k = 0; k < spreads.length; k++) if (spreads[k].indexOf(pageAt(start)) >= 0) { cur = k; break; }
    show(); root.focus();
  }
  function close() {
    root.hidden = true; document.documentElement.classList.remove('rd-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  b.hidden = false;
  b.addEventListener('click', open);
})();

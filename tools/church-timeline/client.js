/* 교회사 연표 쪽의 그림(연대 띠 + 지도)을 그리는 스크립트예요. tools/make-church-timeline.js가 쪽을 만들 때 이 파일을 복사해요.
   자료는 쪽 안의 #ct-data(JSON)에서 읽고, 지도는 map-<이름>.json을 한 번만 불러와요. 자바스크립트가 없으면 쪽 아래의 표만 보여요. */
(function () {
  'use strict';
  var root = document.getElementById('ct-app'), dataEl = document.getElementById('ct-data');
  if (!root || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var NS = 'http://www.w3.org/2000/svg';
  var CATS = D.cats, CAT = {};
  CATS.forEach(function (c, i) { CAT[c.id] = { name: c.name, i: i }; });
  var EV = D.ev.map(function (a) {
    var v = D.vols[a[1]];
    return { id: a[0], vol: a[1], y0: a[2], y1: a[3], title: a[4], cat: a[5], place: a[6], x: a[7], y: a[8], when: a[9], les: a[10], tail: a[2] > v.dom[1] };
  });
  var BYID = {}; EV.forEach(function (e) { BYID[e.id] = e; });
  var st = { vol: 1, year: 0, sel: null, off: {}, playing: false };
  var maps = {}, timer = null;

  function el(tag, attrs, kids) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { n.appendChild(c); });
    return n;
  }
  function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function volEv() { return EV.filter(function (e) { return e.vol === st.vol && !st.off[e.cat]; }); }
  function eff(e) { return e.tail ? D.vols[e.vol].dom[1] : e.y0; }
  function lessonText(e) {
    if (e.les === '모두') return '교재 ' + e.vol + '권 전체';
    return '교재 ' + e.vol + '권 ' + e.les.split(',').join('·') + '과';
  }

  // ── 뼈대 ──
  root.textContent = '';
  var tabs = h('div', 'ct-tabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', '권 고르기');
  var legend = h('div', 'ct-legend');
  var main = h('div', 'ct-main');
  var mapBox = h('div', 'ct-mapbox'), card = h('aside', 'ct-card');
  card.setAttribute('aria-live', 'polite');
  var ctl = h('div', 'ct-ctl');
  var playBtn = h('button', 'ct-play', '재생'); playBtn.type = 'button';
  var range = h('input', 'ct-range'); range.type = 'range'; range.step = 1; range.setAttribute('aria-label', '연도');
  var yearOut = h('output', 'ct-year'); yearOut.setAttribute('aria-live', 'off');
  var lanesBox = h('div', 'ct-lanes');
  ctl.appendChild(playBtn); ctl.appendChild(range); ctl.appendChild(yearOut);
  mapBox.appendChild(h('div', 'ct-maploading', '지도를 불러오는 중이에요'));
  main.appendChild(mapBox); main.appendChild(card);
  root.appendChild(tabs); root.appendChild(legend); root.appendChild(main); root.appendChild(ctl); root.appendChild(lanesBox);

  Object.keys(D.vols).forEach(function (k) {
    var v = D.vols[k];
    var b = h('button', 'ct-tab'); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.vol = k;
    b.appendChild(h('b', '', k + '권')); b.appendChild(h('span', '', v.short));
    b.addEventListener('click', function () { setVol(+k); });
    tabs.appendChild(b);
  });
  CATS.forEach(function (c) {
    var b = h('button', 'ct-chip'); b.type = 'button'; b.setAttribute('aria-pressed', 'true'); b.dataset.cat = c.id;
    var dot = h('i', 'ct-sw'); dot.style.background = 'var(--ct-' + c.id + ')';
    b.appendChild(dot); b.appendChild(document.createTextNode(c.name));
    b.addEventListener('click', function () {
      st.off[c.id] = !st.off[c.id]; b.setAttribute('aria-pressed', st.off[c.id] ? 'false' : 'true');
      if (st.sel && BYID[st.sel].cat === c.id && st.off[c.id]) st.sel = null;
      build();
    });
    legend.appendChild(b);
  });

  // ── 지도 ──
  function loadMap(key, cb) {
    if (maps[key]) return cb(maps[key]);
    fetch('map-' + key + '.json').then(function (r) { return r.json(); }).then(function (j) { maps[key] = j; cb(j); })
      .catch(function () { mapBox.textContent = ''; mapBox.appendChild(h('p', 'ct-maploading', '지도를 불러오지 못했어요. 아래 표에서 같은 내용을 볼 수 있어요.')); });
  }
  var mapSvg = null, dotEls = {}, labelG = null, mapScale = 1, mapPlaces = [];

  function buildMap() {
    var v = D.vols[st.vol], key = v.map;
    loadMap(key, function (m) {
      if (D.vols[st.vol].map !== key) return;
      mapBox.textContent = '';
      var scroller = h('div', 'ct-mapscroll'); mapBox.appendChild(scroller);
      var svg = el('svg', { viewBox: '0 0 ' + m.w + ' ' + m.h, role: 'img', 'aria-label': v.short + ' 시기의 사건을 지도에 놓은 그림. 같은 내용이 아래 표에 있어요.', class: 'ct-map' });
      svg.appendChild(el('rect', { width: m.w, height: m.h, class: 'ct-sea' }));
      svg.appendChild(el('path', { d: m.d, class: 'ct-land' }));
      scroller.appendChild(svg); mapSvg = svg;
      var out = h('div', 'ct-mapyear'); out.id = 'ct-mapyear'; mapBox.appendChild(out);
      var scale = svg.getBoundingClientRect().width / m.w || 0.5; mapScale = scale;
      // 휴대폰에서는 지도가 화면보다 넓어서 옆으로 밀어 보고, 처음에는 사건이 몰린 곳이 가운데 오게 해요
      var xs = EV.filter(function (e) { return e.vol === st.vol && e.x != null; }).map(function (e) { return e.x; }).sort(function (a, b) { return a - b; });
      if (xs.length) scroller.scrollLeft = Math.max(0, xs[Math.floor(xs.length / 2)] * scale - scroller.clientWidth / 2);
      var R = (window.innerWidth < 640 ? 4.2 : 5) / scale;
      var g = el('g', { class: 'ct-dots' }); svg.appendChild(g);
      labelG = el('g', { class: 'ct-labels', 'pointer-events': 'none' }); svg.appendChild(labelG);
      // 같은 곳의 사건은 해바라기 모양으로 둘러 놓아요
      var byPlace = {}; mapPlaces = [];
      EV.filter(function (e) { return e.vol === st.vol && e.x != null; }).forEach(function (e) {
        var k2 = e.x + ',' + e.y; (byPlace[k2] = byPlace[k2] || { x: e.x, y: e.y, name: e.place, evs: [] }).evs.push(e);
      });
      dotEls = {};
      Object.keys(byPlace).forEach(function (k2) {
        var p = byPlace[k2]; p.evs.sort(function (a, b) { return a.y0 - b.y0; }); mapPlaces.push(p);
        p.evs.forEach(function (e, i) {
          var ang = i * 2.39996, rad = i ? 1.95 * R * Math.sqrt(i) : 0;
          var c = el('circle', { cx: (p.x + Math.cos(ang) * rad).toFixed(1), cy: (p.y + Math.sin(ang) * rad).toFixed(1), r: R, class: 'ct-dot ct-c-' + e.cat, tabindex: 0, role: 'button' });
          c.setAttribute('aria-label', e.when + ' ' + e.title + ', ' + e.place);
          c.appendChild(el('title', {})).textContent = e.when + ' · ' + e.title + ' (' + e.place + ')';
          c.addEventListener('click', function () { select(e.id, false); });
          c.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(e.id, false); } });
          g.appendChild(c); dotEls[e.id] = c; e.R = R;
        });
        p.R = R;
      });
      paint();
    });
  }

  function paintMap() {
    if (!mapSvg) return;
    var win = (D.vols[st.vol].dom[1] - D.vols[st.vol].dom[0]) / 28, shown = 0;
    EV.forEach(function (e) {
      var c = dotEls[e.id]; if (!c) return;
      var on = !st.off[e.cat] && eff(e) <= st.year;
      c.style.display = on ? '' : 'none';
      if (!on) return;
      var now = st.year < D.vols[st.vol].dom[1] && st.year >= eff(e) && st.year <= Math.max(e.y1, eff(e) + win);
      c.setAttribute('class', 'ct-dot ct-c-' + e.cat + (now ? ' now' : '') + (st.sel === e.id ? ' sel' : ''));
      c.setAttribute('r', (e.R * (st.sel === e.id ? 1.5 : now ? 1.3 : 1)).toFixed(2));
    });
    // 이름표: 사건이 많은 곳부터, 겹치지 않을 때만
    labelG.textContent = '';
    var fs = 11.5 / mapScale, boxes = [], cand = [];
    mapPlaces.forEach(function (p) {
      var n = p.evs.filter(function (e) { return !st.off[e.cat] && eff(e) <= st.year; }).length;
      var selHere = st.sel && p.evs.some(function (e) { return e.id === st.sel && eff(e) <= st.year; });
      if (n >= 2 || selHere) cand.push({ p: p, n: n, sel: selHere });
      shown += n;
    });
    cand.sort(function (a, b) { return (b.sel - a.sel) || (b.n - a.n); });
    cand.forEach(function (c) {
      var p = c.p, rad = (c.n > 1 ? 1.95 * p.R * Math.sqrt(c.n - 1) : 0) + p.R + 3 / mapScale;
      var w = p.name.length * fs * 1.05, x = p.x + rad, y = p.y + fs * 0.35, flip = x + w > mapSvg.viewBox.baseVal.width - 4;
      if (flip) x = p.x - rad;
      var bx = flip ? x - w : x, box = [bx, y - fs, bx + w, y + fs * 0.3];
      if (!c.sel && boxes.some(function (b) { return !(box[2] < b[0] || box[0] > b[2] || box[3] < b[1] || box[1] > b[3]); })) return;
      boxes.push(box);
      var t = el('text', { x: x.toFixed(1), y: y.toFixed(1), 'font-size': fs.toFixed(1), 'text-anchor': flip ? 'end' : 'start', class: 'ct-label' });
      t.textContent = p.name; labelG.appendChild(t);
    });
    return shown;
  }

  // ── 연대 띠(갈래별 가로 줄) ──
  var lanesSvg = null, laneEls = {}, yearLine = null, LW = 1000, PL = 104, PR = 936, TAILX = 972, ROWH = 46, TOP = 8;
  function xOf(v, y) { var d = D.vols[v].dom; return PL + (y - d[0]) / (d[1] - d[0]) * (PR - PL); }

  function buildLanes() {
    var v = D.vols[st.vol], d = v.dom, evs = EV.filter(function (e) { return e.vol === st.vol; });
    var hasTail = evs.some(function (e) { return e.tail; });
    var H = TOP + ROWH * CATS.length + 30;
    lanesBox.textContent = '';
    var svg = el('svg', { viewBox: '0 0 ' + LW + ' ' + H, class: 'ct-lsvg', role: 'img', 'aria-label': '갈래별로 사건이 일어난 때를 놓은 그림. 같은 내용이 아래 표에 있어요.' });
    CATS.forEach(function (c, i) {
      var y = TOP + i * ROWH;
      if (i % 2 === 0) svg.appendChild(el('rect', { x: 0, y: y, width: LW, height: ROWH, class: 'ct-band' }));
      var t = el('text', { x: 8, y: y + ROWH / 2 + 4, class: 'ct-lname' }); t.textContent = c.name; svg.appendChild(t);
    });
    for (var yr = Math.ceil(d[0] / v.tick) * v.tick; yr <= d[1]; yr += v.tick) {
      var x = xOf(st.vol, yr);
      svg.appendChild(el('line', { x1: x, x2: x, y1: TOP, y2: TOP + ROWH * CATS.length, class: 'ct-grid' }));
      var tt = el('text', { x: x, y: H - 10, class: 'ct-tick', 'text-anchor': 'middle' }); tt.textContent = yr; svg.appendChild(tt);
    }
    if (hasTail) {
      svg.appendChild(el('line', { x1: PR + 14, x2: PR + 14, y1: TOP, y2: TOP + ROWH * CATS.length, class: 'ct-break' }));
      var tl = el('text', { x: TAILX, y: H - 10, class: 'ct-tick', 'text-anchor': 'middle' }); tl.textContent = '훨씬 뒤'; svg.appendChild(tl);
    }
    // 겹치지 않게 세 칸으로 어긋나게 놓아요
    var slots = [0, -12, 12];
    laneEls = {};
    CATS.forEach(function (c, i) {
      var last = [-1e9, -1e9, -1e9], cy = TOP + i * ROWH + ROWH / 2;
      evs.filter(function (e) { return e.cat === c.id; }).sort(function (a, b) { return a.y0 - b.y0; }).forEach(function (e) {
        var x0 = e.tail ? TAILX : xOf(st.vol, e.y0), x1 = e.tail ? TAILX : xOf(st.vol, Math.min(e.y1, d[1]));
        var bar = x1 - x0 > 8, end = Math.max(x1, x0 + 8), s = 0, k;
        for (k = 0; k < 3; k++) if (last[k] + 4 < x0 - 6) { s = k; break; }
        if (k === 3) { s = last.indexOf(Math.min.apply(null, last)); }
        last[s] = end + 6;
        var gy = cy + slots[s];
        var g = el('g', { class: 'ct-ev ct-c-' + e.cat, tabindex: 0, role: 'button' });
        g.setAttribute('aria-label', e.when + ' ' + e.title);
        g.appendChild(el('title', {})).textContent = e.when + ' · ' + e.title;
        if (bar) g.appendChild(el('rect', { x: x0, y: gy - 4.5, width: x1 - x0, height: 9, rx: 4.5, class: 'ct-bar' }));
        g.appendChild(el('circle', { cx: x0, cy: gy, r: 5.5, class: 'ct-pt' }));
        g.appendChild(el('circle', { cx: (bar ? x0 : x0), cy: gy, r: 13, class: 'ct-hit' }));
        g.addEventListener('click', function (ev) { ev.stopPropagation(); select(e.id, true); });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); select(e.id, true); } });
        svg.appendChild(g); laneEls[e.id] = g;
      });
    });
    yearLine = el('g', { class: 'ct-now', 'pointer-events': 'none' }, [
      el('line', { x1: 0, x2: 0, y1: TOP - 2, y2: TOP + ROWH * CATS.length, class: 'ct-nowline' }),
      el('circle', { cx: 0, cy: TOP - 2, r: 5, class: 'ct-nowdot' })]);
    svg.appendChild(yearLine);
    // 빈 곳을 누르거나 끌면 그 해로 가요
    var drag = false;
    function at(ev) {
      var r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * LW;
      var y = d[0] + (x - PL) / (PR - PL) * (d[1] - d[0]); setYear(Math.max(d[0], Math.min(d[1], Math.round(y))));
    }
    svg.addEventListener('pointerdown', function (ev) { drag = true; try { svg.setPointerCapture(ev.pointerId); } catch (e) {} stopPlay(); at(ev); });
    svg.addEventListener('pointermove', function (ev) { if (drag) at(ev); });
    svg.addEventListener('pointerup', function () { drag = false; });
    svg.addEventListener('pointercancel', function () { drag = false; });
    lanesBox.appendChild(svg); lanesSvg = svg;
  }

  function paintLanes() {
    if (!lanesSvg) return;
    var d = D.vols[st.vol].dom;
    var x = xOf(st.vol, Math.max(d[0], Math.min(d[1], st.year)));
    yearLine.setAttribute('transform', 'translate(' + x.toFixed(1) + ',0)');
    // 휴대폰에서 띠가 옆으로 길 때, 연도 선이 화면 밖으로 나가면 따라가요
    var px = x / LW * lanesSvg.getBoundingClientRect().width, vw = lanesBox.clientWidth;
    if (px < lanesBox.scrollLeft + 40 || px > lanesBox.scrollLeft + vw - 40) lanesBox.scrollLeft = Math.max(0, px - vw / 2);
    EV.forEach(function (e) {
      var g = laneEls[e.id]; if (!g) return;
      var on = !st.off[e.cat], past = eff(e) <= st.year;
      g.style.display = on ? '' : 'none';
      g.setAttribute('class', 'ct-ev ct-c-' + e.cat + (past ? '' : ' future') + (st.sel === e.id ? ' sel' : ''));
    });
  }

  // ── 설명 칸 ──
  function paintCard(count) {
    card.textContent = '';
    var e = st.sel && BYID[st.sel];
    if (!e) {
      card.appendChild(h('p', 'ct-hint', '지도의 점이나 아래 띠의 점을 눌러 보세요. 아래 줄을 끌면 연도가 바뀌고, 재생을 누르면 사건이 쌓이는 모습을 볼 수 있어요.'));
      return;
    }
    var chip = h('span', 'ct-cat'); var dot = h('i', 'ct-sw'); dot.style.background = 'var(--ct-' + e.cat + ')';
    chip.appendChild(dot); chip.appendChild(document.createTextNode(CAT[e.cat].name));
    card.appendChild(chip);
    card.appendChild(h('p', 'ct-when', e.when));
    card.appendChild(h('h3', 'ct-ttl', e.title));
    var dl = h('dl', 'ct-meta');
    dl.appendChild(h('dt', '', '대표 곳')); dl.appendChild(h('dd', '', e.place || '정해진 한 곳이 없어요'));
    dl.appendChild(h('dt', '', '교재')); dl.appendChild(h('dd', '', lessonText(e)));
    card.appendChild(dl);
    var same = EV.filter(function (o) { return o.vol === e.vol && o.place === e.place && o.id !== e.id && e.place; });
    if (same.length) {
      card.appendChild(h('p', 'ct-same-h', '같은 곳의 다른 일'));
      var ul = h('ul', 'ct-same');
      same.sort(function (a, b) { return a.y0 - b.y0; }).slice(0, 6).forEach(function (o) {
        var li = h('li'), b = h('button', 'ct-link', o.when + ' ' + o.title); b.type = 'button';
        b.addEventListener('click', function () { select(o.id, true); }); li.appendChild(b); ul.appendChild(li);
      });
      card.appendChild(ul);
      if (same.length > 6) card.appendChild(h('p', 'ct-more', '그 밖에 ' + (same.length - 6) + '건이 더 있어요. 아래 표에서 볼 수 있어요.'));
    }
  }

  // ── 움직임 ──
  function paint() {
    var d = D.vols[st.vol].dom;
    range.value = st.year;
    var shown = paintMap(); paintLanes();
    var total = volEv().length, n = volEv().filter(function (e) { return eff(e) <= st.year; }).length;
    yearOut.textContent = st.year + '년 · ' + n + '건';
    var my = document.getElementById('ct-mapyear'); if (my) my.textContent = st.year + '년';
    if (card.dataset.k !== String(st.sel)) { card.dataset.k = String(st.sel); paintCard(); }
  }
  function setYear(y) { st.year = y; paint(); }
  function select(id, moveYear) {
    var e = BYID[id]; if (!e) return;
    st.sel = id; stopPlay();
    if (moveYear || eff(e) > st.year) st.year = Math.max(D.vols[e.vol].dom[0], Math.min(D.vols[e.vol].dom[1], eff(e)));
    card.dataset.k = ''; paint();
  }
  function stopPlay() { if (timer) { clearInterval(timer); timer = null; } st.playing = false; playBtn.textContent = '재생'; playBtn.classList.remove('on'); }
  function play() {
    var d = D.vols[st.vol].dom, step = (d[1] - d[0]) / 520;
    if (st.year >= d[1]) st.year = d[0];
    st.playing = true; playBtn.textContent = '멈춤'; playBtn.classList.add('on');
    var acc = st.year;
    timer = setInterval(function () {
      acc += step; if (acc >= d[1]) { acc = d[1]; stopPlay(); }
      st.year = Math.round(acc); paint();
    }, 48);
  }
  playBtn.addEventListener('click', function () { st.playing === true ? stopPlay() : play(); });
  range.addEventListener('input', function () { stopPlay(); st.year = +range.value; paint(); });

  function build() { buildLanes(); buildMap(); paint(); }
  function setVol(v) {
    stopPlay(); st.vol = v; st.sel = null; card.dataset.k = '';
    var d = D.vols[v].dom; range.min = d[0]; range.max = d[1]; st.year = d[1];
    Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute('aria-selected', b.dataset.vol == v ? 'true' : 'false'); b.classList.toggle('on', b.dataset.vol == v); });
    Array.prototype.forEach.call(document.querySelectorAll('.ct-sec'), function (s) { s.classList.toggle('on', s.dataset.vol == v); });
    try { history.replaceState(null, '', '#v' + v); } catch (e) {}
    build();
  }
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (mapSvg && Math.abs(mapSvg.getBoundingClientRect().width / D.vols[st.vol].mw - mapScale) > 0.02) buildMap(); }, 200); });
  document.querySelector('.ct-page').classList.add('ct-js');
  var m0 = /^#v([1-5])$/.exec(location.hash);
  setVol(m0 ? +m0[1] : 1);
  window.addEventListener('hashchange', function () { var m = /^#v([1-5])$/.exec(location.hash); if (m && +m[1] !== st.vol) setVol(+m[1]); });
})();

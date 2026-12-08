/* 『자본』 용어집 쪽의 움직이는 그림 셋과 용어 찾기(tools/make-capital-glossary.js가 복사해요). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';
  function num(x, d) { return (Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).toLocaleString('ko-KR'); }
  function pct(x) { return num(x * 100, 0) + '%'; }

  /* 그림 C: 노동일 */
  var day = $('#gl-day');
  if (day) {
    var dIn = $('[name=d]', day), nIn = $('[name=n]', day);
    var segV = $('.gl-seg.v', day), segS = $('.gl-seg.s', day), bar = $('.gl-bar', day), outEl = $('.gl-out', day), note = $('.gl-note', day);
    var lv = $('.lv', day), ls = $('.ls', day), dv = $('.dv', day), nv = $('.nv', day), axis = $('.gl-axis', day);
    var MAX = 16;
    for (var h = 0; h <= MAX; h += 2) { var t = document.createElement('span'); t.style.left = (h / MAX * 100) + '%'; t.textContent = h; axis.appendChild(t); }
    var drawDay = function () {
      var d = +dIn.value, n = +nIn.value;
      if (n > d) { n = d; nIn.value = n; }
      var s = d - n;
      bar.style.width = (d / MAX * 100) + '%';
      segV.style.flexGrow = n; segS.style.flexGrow = s;
      segS.style.display = s > 0 ? '' : 'none';
      lv.textContent = n + '시간'; ls.textContent = s + '시간';
      dv.textContent = d + '시간'; nv.textContent = n + '시간';
      outEl.innerHTML = '잉여가치율 s/v = 잉여노동 ' + s + ' ÷ 필요노동 ' + n + ' = <b>' + pct(s / n) + '</b>';
      bar.setAttribute('aria-label', '노동일 ' + d + '시간: 필요노동 ' + n + '시간, 잉여노동 ' + s + '시간');
      note.textContent = (d > 12 && n === 6) ? '절대적 잉여가치: 필요노동은 그대로이고 노동일이 길어져 잉여노동이 늘었습니다.' :
        (d === 12 && n < 6) ? '상대적 잉여가치: 노동일은 그대로이고 필요노동이 줄어 잉여노동이 늘었습니다.' : '';
      $$('.gl-presets button', day).forEach(function (b) { b.setAttribute('aria-pressed', (+b.dataset.d === d && +b.dataset.n === n) ? 'true' : 'false'); });
    };
    dIn.addEventListener('input', drawDay); nIn.addEventListener('input', drawDay);
    $$('.gl-presets button', day).forEach(function (b) { b.addEventListener('click', function () { dIn.value = b.dataset.d; nIn.value = b.dataset.n; drawDay(); }); });
    drawDay();
  }

  /* 그림 D: 자본의 구성과 이윤율 */
  var prof = $('#gl-prof');
  if (prof) {
    var qIn = $('[name=q]', prof), eIn = $('[name=e]', prof);
    var svg = $('.gl-chart', prof), out2 = $('.gl-out', prof);
    var sc = $('.gl-seg.c', prof), sv = $('.gl-seg.v', prof), ss = $('.gl-seg.s', prof);
    var qv = $('.qv', prof), ev = $('.ev', prof);
    var lc = $('.lc', prof), lvv = $('.lvv', prof), lss = $('.lss', prof);
    var W = 340, H = 190, L = 38, R = 12, T = 12, B = 34, QMIN = .5, QMAX = 9, YMAX = 1;
    var X = function (q) { return L + (q - QMIN) / (QMAX - QMIN) * (W - L - R); };
    var Y = function (p) { return T + (1 - p / YMAX) * (H - T - B); };
    var el = function (n, a, txt) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
    var drawProf = function () {
      var q = +qIn.value, e = +eIn.value / 100;
      var v = 100 / (1 + q), c = 100 - v, s = v * e, p = s / 100;
      sc.style.flexGrow = c; sv.style.flexGrow = v;
      ss.style.width = (s) + '%';
      lc.textContent = num(c, 0); lvv.textContent = num(v, 0); lss.textContent = num(s, 0);
      qv.textContent = num(q, 1); ev.textContent = pct(e);
      out2.innerHTML = '이윤율 s/(c+v) = ' + num(s, 0) + ' ÷ 100 = <b>' + pct(p) + '</b>';
      svg.setAttribute('aria-label', '유기적 구성이 높아질수록 이윤율이 낮아지는 곡선. 지금 c/v ' + num(q, 1) + ', 이윤율 ' + pct(p));
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      [0, .25, .5, .75, 1].forEach(function (g) {
        svg.appendChild(el('line', { x1: L, x2: W - R, y1: Y(g), y2: Y(g), class: g === 0 ? 'ax' : 'gd' }));
        svg.appendChild(el('text', { x: L - 6, y: Y(g) + 3.5, 'text-anchor': 'end' }, pct(g)));
      });
      [1, 3, 5, 7, 9].forEach(function (g) {
        svg.appendChild(el('text', { x: X(g), y: H - B + 15, 'text-anchor': 'middle' }, g));
      });
      svg.appendChild(el('text', { x: (L + W - R) / 2, y: H - 4, 'text-anchor': 'middle' }, '불변자본 ÷ 가변자본 (c/v)'));
      svg.appendChild(el('text', { x: L, y: T - 2, 'text-anchor': 'start' }, '이윤율'));
      var d = '';
      for (var x = QMIN; x <= QMAX + .001; x += .25) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.min(YMAX, e / (1 + x))).toFixed(1);
      svg.appendChild(el('path', { d: d, class: 'cv' }));
      svg.appendChild(el('line', { x1: X(q), x2: X(q), y1: Y(p), y2: Y(0), class: 'hl' }));
      svg.appendChild(el('circle', { cx: X(q), cy: Y(p), r: 5, class: 'pt' }));
      var right = X(q) > W * .6;
      svg.appendChild(el('text', { x: X(q) + (right ? -9 : 9), y: Y(p) - 8, 'text-anchor': right ? 'end' : 'start', class: 'lbl' }, pct(p)));
    };
    qIn.addEventListener('input', drawProf); eIn.addEventListener('input', drawProf);
    drawProf();
  }

  /* 그림 E: 회전 */
  var turn = $('#gl-turn');
  if (turn) {
    var mIn = $('[name=m]', turn), mv = $('.mv', turn), outT = $('.gl-out', turn), tb = $('.gl-seg.s', turn), tbar = $('.gl-bar', turn), tl = $('.tl', turn);
    var drawTurn = function () {
      var m = +mIn.value, n = 12 / m, r = n;
      mv.textContent = m + '개월';
      tbar.style.width = (r / 12 * 100) + '%';
      tl.textContent = pct(r);
      outT.innerHTML = '1년에 12 ÷ ' + m + ' = ' + num(n, 1) + '바퀴 → 연간 잉여가치율 100% × ' + num(n, 1) + ' = <b>' + pct(r) + '</b>';
      tbar.setAttribute('aria-label', '한 바퀴 ' + m + '개월이면 연간 잉여가치율 ' + pct(r));
    };
    mIn.addEventListener('input', drawTurn);
    drawTurn();
  }

  /* 용어 찾기 */
  var find = $('#gl-find');
  if (find) {
    var q0 = $('input[type=search]', find), chips = $$('button[data-v]', find), rows = $$('.gl-t tbody tr'), cnt = $('#gl-count'), empty = $('#gl-empty');
    var vol = '0';
    var apply = function () {
      var w = q0.value.trim().toLowerCase(), n = 0;
      rows.forEach(function (r) {
        var ok = (vol === '0' || r.dataset.v === vol) && (!w || r.textContent.toLowerCase().indexOf(w) >= 0);
        r.hidden = !ok; if (ok) n++;
      });
      $$('.gl-grp').forEach(function (g) { g.hidden = !$$('tbody tr:not([hidden])', g).length; });
      cnt.textContent = n + '개 낱말';
      empty.hidden = n > 0;
    };
    q0.addEventListener('input', apply);
    chips.forEach(function (c) { c.addEventListener('click', function () { vol = c.dataset.v; chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); }); apply(); }); });
    apply();
  }
})();

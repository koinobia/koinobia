// 모든 쪽이 같이 쓰는 움직임이에요(2026-12-24 새 디자인): 더 보기 메뉴, 찾기, 다음 쪽 미리 받기, 방문 수 세기.
// 위 막대와 맨 아래의 HTML은 tools/frame.js가 쪽마다 넣어요. 메뉴를 바꾸면 거기 MENU와 여기 MENU를 같이 고쳐요.
(function () {
  var GOATCOUNTER = 'koinobia'; // 방문 수 세기 계정 이름. 비우면 꺼져요(README '방문 통계')
  var D = document, cur = D.body.getAttribute('data-tab') || '';
  // [구분 이름, 보이는 이름, 주소, 그 아래 작은 링크들]
  var MENU = [
    ['home', '홈', '/'],
    ['apps', '앱', '/apps/', [['코이데', '/koide/'], ['디다코', '/didako/'], ['도키마', '/dokima/']]],
    ['edu', '교육', '/teacher-seminar/', [['교사 세미나', '/teacher-seminar/'], ['리더 세미나', '/leader-seminar/']]],
    ['books', '책', '/books/', [['교재', '/books/#s-didako'], ['칼로스 총서', '/books/#s-kalos'], ['파레시아 총서', '/books/#s-par'], ['자료실', '/books/#s-lib']]],
    ['report', '리포트', '/report/'],
    ['about', '이야기', '/about/', [['만드는 사람', '/about/maker/'], ['이름과 로고', '/about/brand/']]],
    ['library', '라이브러리', '/library/'],
    ['news', '소식', '/news/']
  ];
  function icon(d) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' + d + '</svg>'; }
  var X = icon('<path d="M5 5l14 14M19 5 5 19"/>');

  // ───── 더 보기 메뉴와 찾기 창: 처음 누를 때 만들어요 ─────
  // 메뉴와 찾기 창은 서서히 옅어진 뒤에 닫아요(tabs.css의 #dm.out, #ds.out)
  function shut(d) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return d.close();
    if (d.classList.contains('out')) return;
    d.classList.add('out');
    setTimeout(function () { d.close(); }, d.id === 'dm' ? 290 : 250);
  }
  function dialog(id, label, html) {
    var d = D.createElement('dialog');
    d.id = id; d.setAttribute('aria-label', label); d.innerHTML = html;
    D.body.appendChild(d);
    // 바깥이나 닫기를 누르면 닫고, 같은 쪽 안의 자리로 가는 링크를 눌러도 닫아요
    d.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (e.target === d || e.target.closest('[data-x]') || (a && a.pathname === location.pathname && a.host === location.host)) shut(d);
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); shut(d); });
    d.addEventListener('close', function () { d.classList.remove('out'); });
    return d;
  }
  function menu() {
    var d = D.getElementById('dm') || dialog('dm', '메뉴', '<div class="dt"><button type="button" class="ib" data-x aria-label="메뉴 닫기">' + X + '</button></div><nav class="mn" aria-label="전체 메뉴">' +
      MENU.map(function (m) {
        return '<a href="' + m[2] + '"' + (m[0] === cur ? ' aria-current="page"' : '') + '>' + m[1] + '</a>' +
          (m[3] ? '<p>' + m[3].map(function (s) { return '<a href="' + s[1] + '">' + s[0] + '</a>'; }).join('') + '</p>' : '');
      }).join('') + '</nav>');
    d.showModal();
  }

  // 찾기: search.json(tools/make-seo.js가 만들어요)에서 [종류, 제목, 설명, 주소]를 찾아요
  var IX = null, asking = null;
  function index() {
    if (!asking) asking = fetch('/search.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { IX = j; }).catch(function () { asking = null; });
    return asking;
  }
  function nz(t) { return String(t).toLowerCase().replace(/[\s'"『』「」,.]/g, ''); }
  function find() {
    var q = D.getElementById('q'), qr = D.getElementById('qr'), v = nz(q.value), h = D.createElement('h3'), p = D.createElement('p');
    if (!IX) { p.textContent = '찾을 목록을 불러오고 있습니다.'; qr.replaceChildren(p); return; }
    var l = v ? IX.map(function (x, i) {
      var t = nz(x[1]);
      return [t.indexOf(v) === 0 ? 0 : t.indexOf(v) > 0 ? 1 : nz(x[2]).indexOf(v) >= 0 ? 2 : 9, i, x];
    }).filter(function (x) { return x[0] < 9; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).slice(0, 12).map(function (x) { return x[2]; })
      : IX.filter(function (x) { return ['/koide/', '/didako/', '/dokima/', '/books/', '/church/'].indexOf(x[3]) >= 0; });
    if (!l.length) { p.textContent = '찾는 말이 들어간 쪽이 없습니다. 더 짧은 말로 찾아 보세요.'; qr.replaceChildren(p); return; }
    h.textContent = v ? '찾은 것' : '바로 가기';
    qr.replaceChildren.apply(qr, [h].concat(l.map(function (x) {
      var a = D.createElement('a');
      a.href = x[3];
      [['small', x[0]], ['b', x[1]], ['span', x[2]]].forEach(function (g) { if (g[1]) { var e = D.createElement(g[0]); e.textContent = g[1]; a.appendChild(e); } });
      return a;
    })));
  }
  function search() {
    var d = D.getElementById('ds');
    if (!d) {
      d = dialog('ds', '찾기', '<div class="sr"><label class="sbx">' + icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>') +
        '<input type="search" id="q" placeholder="앱, 책, 글, 소식 찾기" autocomplete="off" enterkeyhint="search" aria-label="찾을 말"></label><button type="button" class="ib" data-x aria-label="찾기 닫기">' + X + '</button><div id="qr" aria-live="polite"></div></div>');
      var q0 = D.getElementById('q');
      q0.addEventListener('input', find);
      q0.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing && q0.value) { e.preventDefault(); var a = D.querySelector('#qr a'); if (a) a.click(); }
      });
    }
    var q = D.getElementById('q');
    d.showModal(); q.value = ''; find(); q.focus();
    index().then(function () {
      if (IX) return find();
      var p = D.createElement('p'); p.textContent = '목록을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 열어 주세요.'; D.getElementById('qr').replaceChildren(p);
    });
  }
  // 다른 쪽으로 갔다가 뒤로 돌아왔을 때 메뉴가 열린 채로 남지 않게
  window.addEventListener('pagehide', function () { [].forEach.call(D.querySelectorAll('#dm[open], #ds[open]'), function (d) { d.close(); }); });
  [].forEach.call(D.querySelectorAll('.nav [data-d]'), function (b) {
    var s = b.getAttribute('data-d') === 'ds';
    b.addEventListener('click', s ? search : menu);
    if (s) ['pointerenter', 'focus'].forEach(function (t) { b.addEventListener(t, index); });
  });
  if (window.matchMedia) matchMedia('(min-width: 800px)').addEventListener('change', function (e) { var d = D.getElementById('dm'); if (e.matches && d && d.open) d.close(); });

  // ───── 다음 쪽 미리 받기: 링크에 손이 닿으면 그 쪽을, 첫 화면이 다 뜬 뒤에는 메뉴 쪽들과 그 첫 사진을 받아 둬요 ─────
  var FIRST = {
    '/': ['koide-ph-1', 'didako-ph-1'], '/apps/': ['koide-s-pray', 'didako-s-today'], '/koide/': ['koide-web-1', 'koide-ph-1'], '/didako/': ['didako-web-1', 'didako-ph-1'], '/dokima/': ['dokima-web-today', 'dokima-s-today'],
    '/books/': ['salim-economics', 'church-path-1', 'gospel', 'feasts', 'creeds', 'family', 'science-of-learning', 'edu-data-1'], '/report/': ['rc-1', 'rc-6', 'rc-16'], '/about/': [], '/library/': [], '/news/': []
  };
  var got = {}, saver = navigator.connection && navigator.connection.saveData;
  got[location.pathname] = 1;
  function fetchPage(p) {
    if (got[p]) return;
    got[p] = 1;
    fetch(p, { priority: 'low' }).catch(function () { got[p] = 0; });
    (FIRST[p] || []).forEach(function (n) { new Image().src = '/img/' + n + '.webp'; });
  }
  ['pointerover', 'pointerdown', 'focusin'].forEach(function (t) {
    D.addEventListener(t, function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && a.origin === location.origin && !a.hasAttribute('download') && /\/$/.test(a.pathname)) fetchPage(a.pathname);
    }, { passive: true });
  });
  // 크롬 계열은 손이 닿은 쪽을 뒤에서 미리 그려 두게 해요. 그래서 누르는 순간 바로 떠요
  if (!saver && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var sp = D.createElement('script');
    sp.type = 'speculationrules';
    sp.textContent = JSON.stringify({ prerender: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/*.*' } }, { not: { href_matches: '/studio/*' } }, { not: { href_matches: '/report/*' } }, { not: { selector_matches: '[target=_blank]' } }] }, eagerness: 'moderate' }] });
    D.head.appendChild(sp);
  }
  // 첫 화면이 다 뜨면 이 쪽의 나머지 사진을 미리 받아 둬요. 내려갔을 때 사진이 늦게 뜨지 않아요
  function pics() {
    if (saver) return;
    var q = [].slice.call(D.querySelectorAll('img[loading=lazy]')), busy = 0;
    (function pull() {
      while (busy < 8 && q.length) { var e = q.shift(); busy++; e.loading = 'eager'; e.decode().catch(function () {}).then(function () { busy--; pull(); }); }
    })();
  }
  function rest() { pics(); if (!saver) setTimeout(function () { Object.keys(FIRST).forEach(fetchPage); }, 300); }
  if (D.readyState === 'complete') rest(); else window.addEventListener('load', rest);

  // ───── 방문 수 세기(쿠키 없는 GoatCounter) ─────
  // 이름·내용·로그인 정보는 보내지 않고, 어느 쪽을 몇 번 봤는지만 세요. 미리 그려 두기만 한 쪽은 실제로 열릴 때 세요
  function count() {
    if (!GOATCOUNTER || /^(localhost|127\.)/.test(location.hostname)) return;
    var s = D.createElement('script');
    s.async = true; s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + GOATCOUNTER + '.goatcounter.com/count');
    D.head.appendChild(s);
  }
  if (D.prerendering) D.addEventListener('prerenderingchange', count, { once: true }); else count();
})();

// 교재 페이지를 그려요. 두 곳에서 같이 써요.
//  - 교재 목록(/books/): site.js의 books에서 표지와 제목만 있는 타일을 그려요. 책이 있는 구역(bookShelves)이 둘 이상이면 큰 구역으로 나누고, 구역 안에서는 분류(kind)가 둘 이상일 때 분류별로 나눠요.
//  - 교재 상세(/books/<id>/): <body data-book="<id>">인 페이지가 그 책의 소개·차례·구매 문의를 그려요.
// 교재 목록이 비어 있으면 HTML에 있는 '첫 교재 준비 중' 카드가 그대로 보여요.
// 이 사이트에는 결제·주문 장치가 없어요. 종이책은 주문형 출판 서비스에서 주문하도록 준비 중이라, 책마다 buy(주문 주소)가 있으면 [종이책 주문하기]를, 없으면 문의 메일 단추를 보여 줘요.
// 서버가 준 글이 아니라 이 저장소의 설정이라도 모두 textContent로만 넣어요. 사진·파일 주소는 정해진 모양일 때만 써요.
(function () {
  'use strict';
  var C = window.KOINOBIA || {};
  var mail = C.contactEmail || '';
  var books = Array.isArray(C.books) ? C.books.filter(function (b) {
    return b && typeof b.title === 'string' && b.title && typeof b.id === 'string' && /^[a-z0-9-]+$/.test(b.id);
  }) : [];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  function okCover(u) { return typeof u === 'string' && /^(\/books\/covers\/[\w.-]+|https:\/\/[^\s"'<>]+)$/.test(u); }
  function okBuy(u) { return typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u); }
  // 사이트 안 주소(/로 시작, .. 없음)나 https 주소만 받아요. 자료실 웹 쪽(/weekly-report/ 등)도 여기에 들어요
  function okFile(u) { return typeof u === 'string' && (/^\/(?!.*\.\.)[\w./-]+$/.test(u) || /^https:\/\/[^\s"'<>]+$/.test(u)); }
  // 책의 app 이름(예: 'didako')에 맞는 앱 이름과 열기 주소를 site.js의 apps에서 찾아요. https 주소가 있을 때만 돌려줘요
  function appOf(id) {
    var list = Array.isArray(C.apps) ? C.apps : [];
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (a && a.id === id && typeof a.name === 'string' && okBuy(a.url)) return { name: a.name, url: a.url };
    }
    return null;
  }
  function mailto(subject, body) {
    return 'mailto:' + mail + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
  }
  function cover(b, cls) {
    var c = el('div', cls);
    if (okCover(b.cover)) {
      var img = el('img');
      img.src = b.cover; img.alt = b.title + ' 표지'; img.loading = 'lazy';
      c.appendChild(img);
    } else {
      c.classList.add('bk-cover-text');
      c.appendChild(el('span', null, b.title));
    }
    return c;
  }

  // 문의 단추(data-contact): contactEmail이 비어 있으면 숨겨요
  document.querySelectorAll('[data-contact]').forEach(function (a) {
    if (mail) a.href = mailto('교재 문의'); else a.hidden = true;
  });

  var detailId = document.body.getAttribute('data-book');
  if (detailId) drawDetail(detailId); else drawList();

  // ---- 목록 ----
  function tile(b) {
    var a = el('a', 'bk-tile' + (b.app === 'didako' ? ' bk-didako' : ''));
    a.href = '/books/' + b.id + '/';
    a.appendChild(cover(b, 'bk-cover book'));
    var t = el('div', 'bk-tile-t');
    if (b.status === 'soon') t.appendChild(el('span', 'soon', '준비 중'));
    t.appendChild(el('h3', 'bk-tile-title', b.title));
    if (b.sub) t.appendChild(el('p', 'bk-tile-sub', b.sub));
    a.appendChild(t);
    return a;
  }
  // 아직 안 나온 책의 자리(site.js bookShelves의 soon): 점선 틀 + 주제 이름
  function soonTile(name) {
    var d = el('div', 'bk-tile bk-soon');
    d.appendChild(el('div', 'bk-cover bk-frame', '준비 중'));
    var t = el('div', 'bk-tile-t');
    t.appendChild(el('h3', 'bk-tile-title', name));
    d.appendChild(t);
    return d;
  }
  // 같은 분류(kind)끼리 묶어 그려요. 분류가 둘 미만이면 묶지 않고 한 줄 격자로 그려요.
  function drawKinds(host, list) {
    var kinds = [];
    list.forEach(function (b) {
      var k = typeof b.kind === 'string' ? b.kind : '';
      if (kinds.indexOf(k) < 0) kinds.push(k);
    });
    if (kinds.filter(Boolean).length < 2) {
      var g = el('div', 'bk-grid');
      list.forEach(function (b) { g.appendChild(tile(b)); });
      host.appendChild(g);
      return;
    }
    kinds.forEach(function (k) {
      var sec = el('div', 'bk-group');
      var gt = el('h3', 'bk-group-t', k || '그 밖의 책');
      gt.appendChild(el('span', null, list.filter(function (b) { return (b.kind || '') === k; }).length + '권'));
      sec.appendChild(gt);
      var g = el('div', 'bk-grid');
      list.forEach(function (b) { if ((b.kind || '') === k) g.appendChild(tile(b)); });
      sec.appendChild(g);
      host.appendChild(sec);
    });
  }
  // 큰 구역(site.js의 bookShelves). shelf를 안 적었거나 모르는 이름이면 첫 구역에 넣어요.
  // (아래 drawList가 파일 위쪽에서 바로 불리기 때문에, 구역 목록은 함수 안에서 만들어요)
  function shelfList() {
    return Array.isArray(C.bookShelves) ? C.bookShelves.filter(function (s) {
      return s && typeof s.name === 'string' && s.name;
    }) : [];
  }
  // 책장 고르기: shelf 이름이 맞는 책장 → 책의 app이 같은 책장 → 첫 책장
  function shelfOf(shelves, b) {
    for (var i = 0; i < shelves.length; i++) if (shelves[i].name === b.shelf) return i;
    for (i = 0; i < shelves.length; i++) if (shelves[i].app && shelves[i].app === b.app) return i;
    return 0;
  }
  function drawList() {
    var list = document.getElementById('bookList');
    var empty = document.getElementById('bookEmpty');
    // 책이 하나도 없을 때만 '첫 교재 준비 중' 카드를 보여요(HTML에서는 숨겨 둬요)
    if (!books.length) { if (empty) empty.hidden = false; return; }
    if (!list) return;
    // HTML에 미리 써 둔 책 링크(tools/make-seo.js가 넣어요. 자바스크립트가 없는 검색 로봇용)는 지우고 새로 그려요
    var pre = list.querySelector('[data-seo-static]');
    if (pre) pre.remove();
    var shelves = shelfList();
    var parts = shelves.map(function () { return []; });
    if (shelves.length) books.forEach(function (b) { parts[shelfOf(shelves, b)].push(b); });
    var used = parts.filter(function (p) { return p.length; }).length;
    if (used < 2) {
      drawKinds(list, books);
    } else {
      // 바로가기는 남색 머리(#bookJump)에 넣어요. 없으면 목록 맨 위에
      var nav = document.getElementById('bookJump');
      if (!nav) { nav = el('nav', 'bk-jump'); nav.setAttribute('aria-label', '책장 바로가기'); list.appendChild(nav); }
      // 책이 아직 없어도 준비 중 자리(soon)가 있으면 책장을 보여요(파레시아 총서처럼)
      function hasSoon(s) { return Array.isArray(s.soon) && s.soon.some(function (x) { return typeof x === 'string' && x; }); }
      shelves.forEach(function (s, i) {
        if (!parts[i].length && !hasSoon(s)) return;
        var a = el('a', null, s.name);
        a.href = '#shelf-' + i;
        nav.appendChild(a);
      });
      nav.hidden = false;
      // 책장 하나: 왼쪽에 이름과 설명(넓은 화면에서는 따라 내려와요), 오른쪽에 분류별 표지
      shelves.forEach(function (s, i) {
        if (!parts[i].length && !hasSoon(s)) return;
        var sec = el('section', 'bk-shelf');
        sec.id = 'shelf-' + i;
        var h = el('div', 'bk-shelf-h');
        var t = el('h2', 'bk-shelf-t', s.name);
        if (typeof s.note === 'string' && s.note) t.appendChild(el('small', null, '(' + s.note + ')'));
        h.appendChild(t);
        if (typeof s.desc === 'string' && s.desc) h.appendChild(el('p', 'bk-shelf-d', s.desc));
        if (typeof s.why === 'string' && s.why) h.appendChild(el('p', 'bk-shelf-w', s.why));
        sec.appendChild(h);
        var body = el('div', 'bk-shelf-b');
        drawKinds(body, parts[i]);
        var soon = Array.isArray(s.soon) ? s.soon.filter(function (x) { return typeof x === 'string' && x; }) : [];
        if (soon.length) {
          var grids = body.querySelectorAll('.bk-grid');
          var g = grids.length ? grids[grids.length - 1] : body.appendChild(el('div', 'bk-grid'));
          soon.forEach(function (x) { g.appendChild(soonTile(x)); });
        }
        sec.appendChild(body);
        list.appendChild(sec);
      });
    }
    if (empty) empty.hidden = true;
    drawLibrary();
  }

  // ---- 자료실 ----
  // 책 하나의 자료 목록(files: [['이름', '주소', '한 줄 설명', '작은 정보(선택)'], ...]). 비어 있으면 '자료 준비 중'
  // 자료 하나가 카드 하나예요: 왼쪽 종류 표시(ZIP·PDF·웹 등), 가운데 이름과 설명, 오른쪽 [내려받기]나 [열기]
  function fileKind(u) {
    if (/(\.html|\/)$/.test(u)) return '웹';
    var m = /\.([a-z0-9]+)$/i.exec(u);
    return m ? m[1].toUpperCase().slice(0, 4) : '파일';
  }
  function fileList(b) {
    var ok = (b.files || []).filter(function (f) { return Array.isArray(f) && typeof f[0] === 'string' && f[0] && okFile(f[1]); });
    if (!ok.length) return el('p', 'bk-lib-none', '자료 준비 중');
    var ul = el('ul', 'bk-files');
    ok.forEach(function (f) {
      var li = el('li');
      var page = /(\.html|\/)$/.test(f[1]);
      var a = el('a', 'bk-file' + (page ? ' is-page' : ''));
      a.href = f[1];
      // 파일(zip·PDF 등)은 내려받기, 웹 쪽(.html이나 /로 끝나는 주소)은 그냥 열어요
      if (!page) a.setAttribute('download', '');
      a.appendChild(el('span', 'bk-file-ic', fileKind(f[1])));
      var body = el('span', 'bk-file-b');
      body.appendChild(el('strong', 'bk-file-t', f[0]));
      if (typeof f[2] === 'string' && f[2]) body.appendChild(el('span', 'bk-file-d', f[2]));
      if (typeof f[3] === 'string' && f[3]) body.appendChild(el('span', 'bk-file-m', f[3]));
      a.appendChild(body);
      a.appendChild(el('span', 'bk-file-go', page ? '열기 →' : '내려받기 ↓'));
      li.appendChild(a);
      ul.appendChild(li);
    });
    return ul;
  }
  function drawLibrary() {
    var sec = document.getElementById('library'), host = document.getElementById('libList');
    if (!sec || !host) return;
    var withFiles = books.filter(function (b) { return Array.isArray(b.files); });
    if (!withFiles.length) return;
    withFiles.forEach(function (b) {
      var row = el('article', 'bk-lib-row');
      var link = el('a', 'bk-lib-cv');
      link.href = '/books/' + b.id + '/';
      link.appendChild(cover(b, 'bk-cover book'));
      row.appendChild(link);
      var body = el('div', 'bk-lib-b');
      var t = el('h3', 'bk-lib-t');
      var ta = el('a', null, b.title);
      ta.href = '/books/' + b.id + '/';
      t.appendChild(ta);
      body.appendChild(t);
      body.appendChild(fileList(b));
      row.appendChild(body);
      host.appendChild(row);
    });
    sec.hidden = false;
    var nav = document.getElementById('bookJump');
    if (nav) { var a = el('a', null, '자료실'); a.href = '#library'; nav.appendChild(a); nav.hidden = false; }
  }

  // ---- 상세 ----
  function form(label, spec, buyUrl) {
    var p = el('p', 'bk-form');
    p.appendChild(el('b', null, label));
    p.appendChild(document.createTextNode(' '));
    p.appendChild(el('span', null, spec && typeof spec.price === 'number' ? won(spec.price) : (okBuy(buyUrl) ? '교보문고에서 주문하실 수 있습니다' : '주문 방법과 가격은 곧 알려 드립니다')));
    return p;
  }
  // 상세 이미지 조각 목록. detail: [가로, 전체 세로, 조각 세로] 픽셀이면 조각 세로마다 나눈 <id>-01.webp, -02.webp ...
  // (마지막 조각만 짧아요). 세 번째 값이 없으면 예전처럼 <id>.webp 한 장이에요.
  function detailParts(b) {
    var d = b.detail;
    var ok = function (n) { return typeof n === 'number' && n > 0 && n % 1 === 0; };
    if (!Array.isArray(d) || !ok(d[0]) || !ok(d[1])) return [];
    if (d.length === 2) return [{ src: '/books/detail/' + b.id + '.webp', w: d[0], h: d[1] }];
    if (d.length !== 3 || !ok(d[2])) return [];
    var out = [];
    for (var y = 0, i = 1; y < d[1] && i <= 40; y += d[2], i++) {
      out.push({ src: '/books/detail/' + b.id + '-' + (i < 10 ? '0' : '') + i + '.webp', w: d[0], h: Math.min(d[2], d[1] - y) });
    }
    return out;
  }

  function drawDetail(id) {
    var host = document.getElementById('bookDetail');
    if (!host) return;
    // HTML에 미리 써 둔 같은 내용(tools/make-seo.js가 넣어요. 자바스크립트가 없는 검색 로봇용)을 지우고 새로 그려요
    host.textContent = '';
    var b = books.filter(function (x) { return x.id === id; })[0];
    if (!b) {
      var none = el('article', 'card bk-empty');
      none.appendChild(el('h3', null, '이 교재를 찾지 못했습니다'));
      var np = el('p', null, '주소가 바뀌었거나 아직 열리지 않은 교재입니다. ');
      var back = el('a', null, '교재 목록으로 돌아가기');
      back.href = '/books/';
      np.appendChild(back);
      none.appendChild(np);
      host.appendChild(none);
      return;
    }
    document.title = b.title + ' · 교재 · 코이노비아';
    var soon = b.status === 'soon';
    var card = el('article', 'card bk' + (b.app === 'didako' ? ' bk-didako' : ''));
    card.appendChild(cover(b, 'bk-cover book'));

    var main = el('div', 'bk-main');
    if (soon) main.appendChild(el('span', 'soon', '준비 중'));
    if (b.kind) main.appendChild(el('p', 'bk-kind', b.kind));
    main.appendChild(el('h1', 'bk-title', b.title));
    if (b.sub) main.appendChild(el('p', 'bk-sub', b.sub));
    if (typeof b.pages === 'number' && b.pages > 0) {
      var n = Array.isArray(b.toc) && b.toc.length ? ' · ' + b.toc.length + '과' : '';
      main.appendChild(el('p', 'bk-spec', '크라운판 · 약 ' + b.pages + '쪽' + n));
    }
    // 함께 받는 자료가 있으면 한 줄로 알리고, 아래 자료실로 이어 줘요
    var nFiles = Array.isArray(b.files) ? b.files.filter(function (f) { return Array.isArray(f) && f[0] && okFile(f[1]); }).length : 0;
    if (nFiles) {
      var fp = el('p', 'bk-spec');
      var fa = el('a', null, '함께 받는 자료 ' + nFiles + '개 ↓');
      fa.href = '#bk-library';
      fp.appendChild(fa);
      main.appendChild(fp);
    }
    if (b.desc) main.appendChild(el('p', 'bk-desc', b.desc));
    if (Array.isArray(b.points) && b.points.length) {
      var ul = el('ul', 'bk-points');
      b.points.forEach(function (t) { if (typeof t === 'string' && t) ul.appendChild(el('li', null, t)); });
      main.appendChild(ul);
    }
    if (!soon && b.print) {
      var forms = el('div', 'bk-forms-row');
      forms.appendChild(form('종이책', b.print, b.buy));
      main.appendChild(forms);
    }
    if (soon) main.appendChild(el('p', 'bk-soon-note', '교역자 감수를 마치는 대로 판매를 시작합니다. 소식은 문의로 먼저 받으실 수 있습니다.'));
    var act = el('div', 'row bk-act');
    if (okFile(b.preview)) {
      var pv = el('a', 'btn btn-ghost', '무료 미리보기');
      pv.href = b.preview; pv.target = '_blank'; pv.rel = 'noopener';
      act.appendChild(pv);
    }
    var canBuy = !soon && okBuy(b.buy);
    if (canBuy) {
      var buy = el('a', 'btn', '종이책 주문하기');
      buy.href = b.buy; buy.target = '_blank'; buy.rel = 'noopener';
      act.appendChild(buy);
    }
    if (mail) {
      var ask = el('a', canBuy ? 'btn btn-ghost' : (soon ? 'btn btn-ghost' : 'btn'), soon ? '소식 받기 문의' : (canBuy ? '문의하기' : '종이책 소식 문의'));
      ask.href = mailto((soon ? '교재 소식 문의: ' : '교재 문의: ') + b.title,
        soon ? '' : '교재: ' + b.title + '\n문의하실 내용(필요한 권수 등):\n');
      act.appendChild(ask);
    }
    main.appendChild(act);
    // 앱과 이어지는 교재면 한 줄로 앱 입구를 알려요(책 쪽에서 앱으로 가는 다리)
    var link = appOf(b.app);
    if (!soon && link) {
      var ap = el('p', 'bk-spec bk-app', link.name + ' 앱과 이어지는 교재입니다. 모임에서 함께 읽고, 생긴 질문은 앱에 남깁니다. ');
      var aa = el('a', null, link.name + ' 열기 →');
      aa.href = link.url; aa.target = '_blank'; aa.rel = 'noopener';
      ap.appendChild(aa);
      main.appendChild(ap);
    }
    card.appendChild(main);
    host.appendChild(card);

    // 북카드: 교보문고에 올리는 정사각 카드 그림을 옆으로 넘겨 봐요(cards 장수만큼)
    if (typeof b.cards === 'number' && b.cards >= 1 && b.cards <= 40 && b.cards % 1 === 0) {
      var cs = el('section', 'bk-sec');
      cs.appendChild(el('p', 'eyebrow', '북카드'));
      var row = el('div', 'bk-cards');
      row.tabIndex = 0;
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', b.title + ' 북카드');
      for (var n = 1; n <= b.cards; n++) {
        var ci = el('img');
        ci.src = '/books/cards/' + b.id + '/' + (n < 10 ? '0' : '') + n + '.webp';
        ci.width = 700; ci.height = 700; ci.loading = 'lazy'; ci.decoding = 'async';
        ci.alt = b.title + ' 북카드 ' + n + '/' + b.cards;
        row.appendChild(ci);
      }
      cs.appendChild(row);
      host.appendChild(cs);
    }

    if (Array.isArray(b.toc) && b.toc.length) {
      var sec = el('section', 'bk-sec');
      sec.appendChild(el('p', 'eyebrow', '차례'));
      var ol = el('ol', 'bk-toc');
      b.toc.forEach(function (t) { if (typeof t === 'string' && t) ol.appendChild(el('li', null, t)); });
      sec.appendChild(ol);
      host.appendChild(sec);
    }

    // 자료실: files를 적은 책만
    if (Array.isArray(b.files)) {
      var lib = el('section', 'bk-sec');
      lib.id = 'bk-library';
      lib.appendChild(el('p', 'eyebrow', '자료실'));
      lib.appendChild(fileList(b));
      host.appendChild(lib);
    }

    // 상세 소개: 웹용 고화질 상세 이미지. 세로로 아주 길어서 여러 조각(/books/detail/<id>-01.webp, -02 ...)으로 나눠 이어 붙여요.
    // 처음에는 위쪽만 보이고 [펼치기]로 전부 봐요
    var parts = detailParts(b);
    if (parts.length) {
      var ds = el('section', 'bk-sec');
      ds.appendChild(el('p', 'eyebrow', '상세 소개'));
      var dw = el('div', 'bk-detail-img is-fold');
      parts.forEach(function (pt, i) {
        var di = el('img');
        di.src = pt.src;
        di.width = pt.w; di.height = pt.h; di.decoding = 'async';
        if (i > 0) di.loading = 'lazy';
        di.alt = i === 0 ? b.title + ' 상세 소개 이미지' : '';
        dw.appendChild(di);
      });
      ds.appendChild(dw);
      var fold = el('div', 'bk-fold-row');
      var fb = el('button', 'btn btn-ghost', '상세 소개 펼치기');
      fb.type = 'button'; fb.setAttribute('aria-expanded', 'false');
      fb.addEventListener('click', function () {
        var open = dw.classList.toggle('is-fold') === false;
        fb.textContent = open ? '접기' : '상세 소개 펼치기';
        fb.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (!open) dw.scrollIntoView({ block: 'nearest' });
      });
      fold.appendChild(fb);
      ds.appendChild(fold);
      host.appendChild(ds);
    }

    // 다른 교재: 같은 분류의 다른 책 가운데 네 권까지. 같은 분류가 없으면 다른 책 네 권
    var same = books.filter(function (x) { return x.id !== id && x.kind && x.kind === b.kind; });
    var others = (same.length ? same : books.filter(function (x) { return x.id !== id; })).slice(0, 4);
    if (others.length) {
      var more = el('section', 'bk-sec');
      more.appendChild(el('p', 'eyebrow', same.length ? '같은 분류의 다른 교재' : '다른 교재'));
      var g = el('div', 'bk-grid');
      others.forEach(function (x) { g.appendChild(tile(x)); });
      more.appendChild(g);
      host.appendChild(more);
    }
  }
})();

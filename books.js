// 교재 페이지(/books/)의 교재 카드와 문의 단추를 그려요.
// 교재 목록은 site.js의 books에 있어요(적는 모양은 그 주석). 목록이 비어 있으면 HTML에 있는 '첫 교재 준비 중' 카드가 그대로 보여요.
// 지금은 결제 없이 문의 메일로 받아요. 결제를 연결할 때는 카드의 단추 줄(.bk-act)에 결제 단추를 더해요.
// 서버가 준 글이 아니라 이 저장소의 설정이라도 모두 textContent로만 넣어요. 사진·파일 주소는 정해진 모양일 때만 써요.
(function () {
  'use strict';
  var C = window.KOINOBIA || {};
  var mail = C.contactEmail || '';
  var books = Array.isArray(C.books) ? C.books : [];

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  function okCover(u) { return typeof u === 'string' && /^(\/books\/covers\/[\w.-]+|https:\/\/[^\s"'<>]+)$/.test(u); }
  function okFile(u) { return typeof u === 'string' && /^(\/books\/files\/[\w.-]+|https:\/\/[^\s"'<>]+)$/.test(u); }
  function mailto(subject, body) {
    return 'mailto:' + mail + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '');
  }

  // 문의 단추(data-contact): contactEmail이 비어 있으면 숨겨요
  document.querySelectorAll('[data-contact]').forEach(function (a) {
    if (mail) a.href = mailto('교재 문의'); else a.hidden = true;
  });

  if (!books.length) return;
  var list = document.getElementById('bookList');
  var empty = document.getElementById('bookEmpty');
  if (!list) return;

  function form(label, spec) {
    var p = el('p', 'bk-form');
    p.appendChild(el('b', null, label));
    p.appendChild(document.createTextNode(' '));
    p.appendChild(el('span', null, spec && typeof spec.price === 'number' ? won(spec.price) : '가격은 곧 알려 드립니다'));
    return p;
  }

  var drawn = 0;
  books.forEach(function (b) {
    if (!b || typeof b.title !== 'string' || !b.title) return;
    var soon = b.status === 'soon';
    var card = el('article', 'card bk' + (b.app === 'didako' ? ' bk-didako' : ''));
    if (b.id && /^[a-z0-9-]+$/.test(b.id)) card.id = b.id;

    var cover = el('div', 'bk-cover');
    if (okCover(b.cover)) {
      var img = el('img');
      img.src = b.cover; img.alt = b.title + ' 표지'; img.loading = 'lazy';
      cover.appendChild(img);
    } else {
      cover.classList.add('bk-cover-text');
      cover.appendChild(el('span', null, b.title));
    }
    card.appendChild(cover);

    var main = el('div', 'bk-main');
    if (soon) main.appendChild(el('span', 'soon', '준비 중'));
    main.appendChild(el('h3', 'bk-title', b.title));
    if (b.sub) main.appendChild(el('p', 'bk-sub', b.sub));
    if (b.desc) main.appendChild(el('p', 'bk-desc', b.desc));
    if (Array.isArray(b.points) && b.points.length) {
      var ul = el('ul', 'bk-points');
      b.points.forEach(function (t) { if (typeof t === 'string' && t) ul.appendChild(el('li', null, t)); });
      main.appendChild(ul);
    }
    if (!soon && (b.pdf || b.print)) {
      var forms = el('div', 'bk-forms-row');
      if (b.pdf) forms.appendChild(form('PDF', b.pdf));
      if (b.print) forms.appendChild(form('인쇄본', b.print));
      main.appendChild(forms);
    }

    var act = el('div', 'row bk-act');
    if (okFile(b.preview)) {
      var pv = el('a', 'btn btn-ghost', '무료 미리보기');
      pv.href = b.preview; pv.target = '_blank'; pv.rel = 'noopener';
      act.appendChild(pv);
    }
    if (mail) {
      var ask = el('a', soon ? 'btn btn-ghost' : 'btn', soon ? '소식 받기 문의' : '구매 문의');
      ask.href = mailto((soon ? '교재 소식 문의: ' : '교재 구매 문의: ') + b.title,
        soon ? '' : '교재: ' + b.title + '\n원하시는 모양(PDF / 인쇄본):\n권수:\n');
      act.appendChild(ask);
    }
    main.appendChild(act);
    card.appendChild(main);
    list.appendChild(card);
    drawn++;
  });
  if (drawn && empty) empty.hidden = true;
})();

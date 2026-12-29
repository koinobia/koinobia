/* 두 화면이 함께 쓰는 도구. 서버가 준 글은 textContent로만 넣는다 */
(function () {
  'use strict';
  var C = window.RP_CONFIG;
  // el('p', { class: 'sub' }, '글', 다른 요소...)
  function el(tag, attrs) {
    var e = document.createElement(tag), a = attrs || {};
    Object.keys(a).forEach(function (k) {
      if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]);
      else if (a[k] === true) e.setAttribute(k, '');
      else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]);
    });
    for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false) e.append(c); });
    return e;
  }
  function call(fn, args) {
    return fetch(C.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'content-type': 'application/json', apikey: C.key }, body: JSON.stringify(args), referrerPolicy: 'no-referrer' })
      .catch(function () { throw new Error('인터넷 연결을 확인하고 다시 눌러 주세요.'); })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok) return j;
          var m = String(j.message || '');
          throw new Error(m.indexOf('bad: ') === 0 ? m.slice(5) : '잠시 뒤에 다시 눌러 주세요.');
        });
      });
  }
  // 화면을 새로 그리고 제목으로 초점을 옮긴다
  function show() {
    var m = document.querySelector('main'); m.replaceChildren.apply(m, [].slice.call(arguments).filter(Boolean));
    var nav = document.querySelector('.nav'); if (nav && !m.contains(nav)) nav.remove();
    window.scrollTo(0, 0); var h = m.querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function logo() { return el('img', { class: 'logo', src: '../form/logo-ink.svg', alt: 'KOINOBIA', width: 125, height: 17 }); }
  function day(d) { var p = String(d).split('-'); return Number(p[1]) + '월 ' + Number(p[2]) + '일'; }
  function stop(t, s) { show(logo(), el('h1', {}, t), s && el('p', { class: 'sub' }, s)); }
  window.RP = { el: el, call: call, show: show, logo: logo, day: day, stop: stop, token: location.hash.slice(1) };
  addEventListener('hashchange', function () { location.reload(); });
})();

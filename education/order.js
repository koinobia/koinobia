/* 코이노비아 교육 쪽(education/)의 분야 고르기와 의뢰 칸. 분야는 T 교사, L 리더, P 부모, M 재정, W 결혼이에요. 리포트의 order.js와 같은 방법으로 서버에 지금 의뢰를 받는지, 시범 기간이라 무료인지 물어봐요.
   받지 않거나 서버에 닿지 않으면 처음 적힌 '받지 않습니다' 글이 그대로 남아요. 10명보다 적으면 주제를 고르는 칸을 열어요 */
(function () {
  'use strict';
  // ───── 분야 고르기: 누르면 그 분야의 주제와 견본을 보여 주고, 의뢰 칸의 분야도 맞춰요 ─────
  var tabs = [].slice.call(document.querySelectorAll('.fds [role=tab]')), onField = function () {};
  // 결혼은 한 해 대신 네 주 동안 해요. data-w에 적어 둔 글로 바꾸고, 다른 분야를 고르면 처음 글로 돌려요
  function words(k) { document.querySelectorAll('[data-w]').forEach(function (e) { if (e.dataset.y === undefined) e.dataset.y = e.textContent; e.textContent = k === 'W' ? e.dataset.w : e.dataset.y; }); }
  function field(k, focus) {
    tabs.forEach(function (t) {
      var on = t.dataset.k === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById('f-' + t.dataset.k).hidden = !on;
      if (on && focus) t.focus();
    });
    words(k); onField(k);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { field(t.dataset.k); });
    t.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); field(tabs[(i + d + tabs.length) % tabs.length].dataset.k, true); }
    });
  });
  // 견본 보기: 지금 고른 분야의 견본으로 가요. 준비 중인 분야면 분야 고르기로 가요
  function sample() { (document.querySelector('.fp:not([hidden]) .ifh') || document.getElementById('s-field')).scrollIntoView(); }
  document.querySelector('.cta [href="#s-sample"]').addEventListener('click', function (e) { e.preventDefault(); sample(); });
  var want = (/[?&]f=([a-z]+)/.exec(location.search) || [])[1], first = tabs.filter(function (t) { return t.dataset.slug === want; })[0];
  if (first) { field(first.dataset.k); if (!location.hash) document.getElementById('s-field').scrollIntoView(); else if (location.hash === '#s-sample') sample(); }

  // ───── 의뢰 칸 ─────
  // 분야마다 다른 글: 사람을 부르는 말(받침에 맞춘 말까지), 수의 보기, 모임 이름
  var KIND = {
    T: { who: '선생님', is: '선생님이', n: '예: 14', dept: '부서 이름 (선택)', eg: '예: 유초등부' },
    L: { who: '리더', is: '리더가', n: '예: 12', dept: '모임 이름 (선택)', eg: '예: 구역, 목장, 청년부' },
    P: { who: '부모님', is: '부모님이', n: '예: 14', dept: '아이들의 나이나 모임 이름 (선택)', eg: '예: 초등부 부모 모임' },
    M: { who: '성도님', is: '성도님이', n: '예: 14', dept: '모임 이름 (선택)', eg: '예: 청년부, 남전도회' },
    W: { who: '참가자', is: '참가자가', n: '부부마다 두 명으로 세어 주세요', dept: '모임 이름 (선택)', eg: '예: 결혼예비학교, 신혼부부 모임' }
  };
  var C = window.RP_CONFIG, box = document.getElementById('ord'), MIN = 10; if (!C || !box) return;
  var form = box.querySelector('form'), msg = form.querySelector('.err'), send = form.querySelector('button'), S = {}, K = 'T';   // S: 분야마다 서버가 알려 준 것 {open, free}
  function call(fn, args) {
    return fetch(C.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'content-type': 'application/json', apikey: C.key }, body: JSON.stringify(args) })
      .catch(function () { throw new Error('인터넷 연결을 확인하고 다시 눌러 주세요.'); })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok) return j;
          var m = String(j.message || '');
          throw new Error(m.indexOf('bad: ') === 0 ? m.slice(5) : '잠시 뒤에 다시 눌러 주세요. 계속 되지 않으면 메일로 알려 주세요.');
        });
      });
  }
  function val(n) { var e = form.elements[n]; return e ? String(e.value || '').trim() : ''; }
  function few() { var n = val('n'); return /^\d{1,4}$/.test(n) && +n > 0 && +n < MIN; }
  function pack() { return val('pack') === '1'; }
  function kind(k) {
    if (!KIND[k] || !S[k]) return;
    if (k !== K) form.querySelectorAll('[name=topic]').forEach(function (e) { e.checked = false; });
    K = k; words(k); form.querySelector('[name=kind][value=' + k + ']').checked = true;
    var w = KIND[k]; form.querySelector('.n-l').textContent = w.who + ' 수'; form.querySelector('.d-l').textContent = w.dept; form.querySelector('.w-l').textContent = w.is;
    form.elements.n.placeholder = w.n; form.elements.dept.placeholder = w.eg;
    form.querySelectorAll('[data-of]').forEach(function (e) { e.hidden = e.dataset.of !== k; });
    draw();
  }
  function draw() {
    form.querySelector('.tpc').hidden = !few() || pack();
    form.querySelector('.sum-t').textContent = S[K] && S[K].free ? '시범 기간이라 비용은 받지 않습니다.' : '비용 ' + (pack() ? '49,900원 (한 번씩 네 번이면 79,600원)' : '19,900원');
  }
  function stop(t, name) { msg.textContent = t; var e = name && form.querySelector('[name="' + name + '"]'); if (e) e.focus(); return false; }
  function check() {
    var n = val('n');
    if (!val('church')) return stop('교회 이름을 적어 주세요.', 'church');
    if (!/^\d{1,4}$/.test(n) || +n < 1 || +n > 5000) return stop(KIND[K].who + ' 수를 숫자로 적어 주세요.', 'n');
    if (!/^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/.test(val('email'))) return stop('자료를 받으실 이메일을 다시 확인해 주세요.', 'email');
    if (few() && !pack() && !val('topic')) return stop('주제를 골라 주세요.', 'topic');
    if (!val('minutes')) return stop('시간을 골라 주세요.', 'minutes');
    if (!form.elements.agree.checked) return stop('개인정보 처리에 동의해 주세요.', 'agree');
    return true;
  }
  form.addEventListener('input', function (e) { msg.textContent = ''; if (e.target.name === 'kind') kind(e.target.value); else draw(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); msg.textContent = ''; if (send.disabled || !check()) return;
    send.disabled = true; send.textContent = '보내는 중입니다';
    call('report_order_new', { p: { product: K, church: val('church'), dept: val('dept'), name: val('name'), email: val('email'), expected: { [K]: +val('n') }, pack: pack(), topic: few() && !pack() ? val('topic') : '', minutes: val('minutes'),
      want: val('want'), memo: (form.elements.visit.checked ? '[출강 신청] ' : '') + val('memo'), agree: true } })
      .then(function () {
        var d = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p');
        d.className = 'thx'; h.textContent = '의뢰를 받았습니다'; h.tabIndex = -1;
        p.textContent = '내용을 확인한 뒤 적어 주신 이메일(' + val('email') + ')로 답을 드리겠습니다. 메일이 보이지 않으면 스팸함도 살펴봐 주세요.';
        d.append(h, p); form.replaceWith(d); h.focus();
      })
      .catch(function (x) { send.disabled = false; send.textContent = '의뢰 보내기'; msg.textContent = x.message; });
  });
  // 분야마다 의뢰를 받는지 물어봐요. 서버에 새 SQL이 아직 없으면 교사만 예전 이름으로 묻고, 한 해 세미나는 보여 주지 않아요
  function ask(k) {
    return call('report_intake_s', { p_kind: k }).then(function (s) { form.querySelector('.pk').hidden = false; return s; }, function () { return k === 'T' ? call('report_intake_t', {}) : null; })
      .then(function (s) { if (s && s.open === true) S[k] = { free: s.free === true }; }, function () { /* 닿지 않으면 받지 않는 것으로 둬요 */ });
  }
  Promise.all(Object.keys(KIND).map(ask)).then(function () {
    var open = Object.keys(S), now = (document.querySelector('.fds [aria-selected=true]') || { dataset: {} }).dataset.k; if (!open.length) return;
    form.querySelectorAll('[name=kind]').forEach(function (e) {
      if (!KIND[e.value] || S[e.value]) return;
      var t = document.createElement('small'); t.textContent = ' 지금은 받지 않음'; e.disabled = true; e.nextElementSibling.append(t);
    });
    var free = open.every(function (k) { return S[k].free; });
    document.querySelectorAll('[data-intake]').forEach(function (e) { e.hidden = e.dataset.intake.split(' ').indexOf(free ? 'free' : 'paid') < 0; });
    kind(S[now] ? now : open.sort().reverse()[0]); onField = kind;
    if (location.hash === '#s-ask') box.scrollIntoView();
  });
})();

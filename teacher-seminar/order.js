/* 교사 세미나와 리더 세미나 소개 쪽의 의뢰 칸. 어느 세미나인지는 #ord의 data-kind(T 교사, L 리더)에 적어요. 리포트의 order.js와 같은 방법으로 서버에 지금 의뢰를 받는지, 시범 기간이라 무료인지 물어봐요.
   받지 않거나 서버에 닿지 않으면 처음 적힌 '받지 않습니다' 글이 그대로 남아요. 10명보다 적으면 주제를 고르는 칸을 열어요 */
(function () {
  'use strict';
  var C = window.RP_CONFIG, box = document.getElementById('ord'), MIN = 10; if (!C || !box) return;
  var form = box.querySelector('form'), msg = form.querySelector('.err'), send = form.querySelector('button'), free = false, K = box.dataset.kind === 'L' ? 'L' : 'T', WHO = K === 'L' ? '리더' : '선생님';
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
  function draw() {
    var any = form.querySelector('.any'), i = any && any.querySelector('input');   // 교사 세미나는 시간을 늘 의뢰하는 분이 골라요
    form.querySelector('.tpc').hidden = !few() || pack();
    if (any) any.hidden = few();
    if (!any) { /* 고르는 칸만 있어요 */ } else if (few() && i.checked) i.checked = false;                                  // 답이 없으니 시간도 직접 골라요
    else if (!few() && !form.querySelector('[name=minutes]:checked')) i.checked = true;
    form.querySelector('.sum-t').textContent = free ? '시범 기간이라 비용은 받지 않습니다.' : '비용 ' + (pack() ? '49,900원' : '19,900원');
  }
  function stop(t, name) { msg.textContent = t; var e = name && form.querySelector('[name="' + name + '"]'); if (e) e.focus(); return false; }
  function check() {
    var n = val('n');
    if (!val('church')) return stop('교회 이름을 적어 주세요.', 'church');
    if (!/^\d{1,4}$/.test(n) || +n < 1 || +n > 5000) return stop(WHO + ' 수를 숫자로 적어 주세요.', 'n');
    if (!/^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/.test(val('email'))) return stop('자료를 받으실 이메일을 다시 확인해 주세요.', 'email');
    if (few() && !pack() && !val('topic')) return stop('주제를 골라 주세요.', 'topic');
    if ((few() || !form.querySelector('.any')) && !val('minutes')) return stop('시간을 골라 주세요.', 'minutes');
    if (!form.elements.agree.checked) return stop('개인정보 처리에 동의해 주세요.', 'agree');
    return true;
  }
  form.addEventListener('input', function () { msg.textContent = ''; draw(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); msg.textContent = ''; if (send.disabled || !check()) return;
    send.disabled = true; send.textContent = '보내는 중입니다';
    call('report_order_new', { p: { product: K, church: val('church'), dept: val('dept'), name: val('name'), email: val('email'), expected: K === 'L' ? { L: +val('n') } : { T: +val('n') }, pack: pack(), topic: few() && !pack() ? val('topic') : '', minutes: val('minutes'),
      want: val('want'), memo: val('memo'), agree: true } })
      .then(function () {
        var d = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p');
        d.className = 'thx'; h.textContent = '의뢰를 받았습니다'; h.tabIndex = -1;
        p.textContent = '내용을 확인한 뒤 적어 주신 이메일(' + val('email') + ')로 답을 드리겠습니다. 메일이 보이지 않으면 스팸함도 살펴봐 주세요.';
        d.append(h, p); form.replaceWith(d); h.focus();
      })
      .catch(function (x) { send.disabled = false; send.textContent = '의뢰 보내기'; msg.textContent = x.message; });
  });
  // 서버에 새 SQL이 아직 없으면 교사 세미나만 예전 이름으로 묻고, 한 해 세미나는 보여 주지 않아요
  call('report_intake_s', { p_kind: K }).then(function (s) { form.querySelector('.pk').hidden = false; return s; }, function () { return K === 'T' ? call('report_intake_t', {}) : null; }).then(function (s) {
    if (!s || s.open !== true) return;
    free = s.free === true;
    document.querySelectorAll('[data-intake]').forEach(function (e) { e.hidden = e.dataset.intake.split(' ').indexOf(free ? 'free' : 'paid') < 0; });
    draw();
    if (location.hash === '#s-ask') box.scrollIntoView();
  }).catch(function () { /* 받지 않는다는 글을 그대로 둬요 */ });
})();

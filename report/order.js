/* 리포트 소개 쪽의 의뢰 칸. 서버에 지금 의뢰를 받는지, 시범 기간이라 무료인지 물어보고 그대로 보여 줘요.
   받지 않거나 서버에 닿지 않으면 처음 적힌 '받지 않습니다' 글이 그대로 남아요. 서버가 준 글은 textContent로만 넣어요 */
(function () {
  'use strict';
  var C = window.RP_CONFIG, box = document.getElementById('ord'); if (!C || !box) return;
  var KINDS = { A: '교인 전체', B: '섬기는 사람', C: '새가족' };
  var form = box.querySelector('form'), msg = form.querySelector('.err'), send = form.querySelector('button'), free = false;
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
  function kinds() { var p = val('product'); return p === 'all' ? ['A', 'B', 'C'] : p ? [p] : []; }
  // 고른 상품에 맞는 칸만 보여 줘요
  function draw() {
    var p = val('product'), dept = p === 'dept', whole = val('audience') === 'church';
    form.querySelector('.aud').hidden = !dept;
    form.querySelector('.dp').hidden = !dept || whole;
    ['dept', 'A', 'B', 'C'].forEach(function (k) { form.querySelector('.n-' + k).hidden = kinds().indexOf(k) < 0 && !(k === 'dept' && !p); });
    var pick = form.querySelector('[name=product]:checked'), sum = form.querySelector('.sum-t');
    sum.textContent = !pick ? '' : free ? '시범 기간이라 비용은 받지 않습니다.' : '비용 ' + pick.dataset.price + '원' + (form.elements.lecture.checked ? ', 해설 강의 300,000원과 교통비 별도' : '');
  }
  function stop(t, name) { msg.textContent = t; var e = name && form.querySelector('[name="' + name + '"]'); if (e) e.focus(); }
  function check() {
    if (!val('product')) return stop('어떤 리포트가 필요한지 골라 주세요.', 'product'), false;
    if (val('product') === 'dept') {
      if (!val('audience')) return stop('어떤 부서인지 골라 주세요.', 'audience'), false;
      if (val('audience') !== 'church' && !val('dept')) return stop('부서 이름을 적어 주세요.', 'dept'), false;
    }
    if (!val('church')) return stop('교회 이름을 적어 주세요.', 'church'), false;
    if (!/^[^@\s<>",;]+@[^@\s<>",;]+\.[^@\s<>",;]+$/.test(val('email'))) return stop('보고서를 받으실 이메일을 다시 확인해 주세요.', 'email'), false;
    for (var i = 0, K = kinds(); i < K.length; i++) {
      var n = val('n-' + K[i]);
      if (!/^\d{1,4}$/.test(n) || +n < 1 || +n > 5000) return stop((KINDS[K[i]] ? KINDS[K[i]] + ' 설문에 ' : '설문에 ') + '답할 인원을 숫자로 적어 주세요.', 'n-' + K[i]), false;
      if (+n < 10) return stop('답할 사람이 10명 이상이어야 보고서를 만들 수 있습니다.', 'n-' + K[i]), false;
    }
    if (!form.elements.agree.checked) return stop('개인정보 처리에 동의해 주세요.', 'agree'), false;
    return true;
  }
  // 안내 글은 적는 순간 지워요. 칸을 떠날 때(change) 지우면 단추가 움직여서 누른 것이 빗나가요
  form.addEventListener('input', function () { msg.textContent = ''; draw(); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); msg.textContent = ''; if (send.disabled || !check()) return;
    var ex = {}, dept = val('product') === 'dept'; kinds().forEach(function (k) { ex[k] = +val('n-' + k); });
    send.disabled = true; send.textContent = '보내는 중입니다';
    call('report_order_new', { p: { product: val('product'), audience: dept ? val('audience') : '', dept: dept && val('audience') !== 'church' ? val('dept') : '', church: val('church'), name: val('name'), email: val('email'), phone: val('phone'),
      expected: ex, want: val('want'), memo: val('memo'), lecture: !free && form.elements.lecture.checked, agree: true } })
      .then(function () {
        var d = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p');
        d.className = 'thx'; h.textContent = '의뢰를 받았습니다'; h.tabIndex = -1;
        p.textContent = '내용을 확인한 뒤 적어 주신 이메일(' + val('email') + ')로 답을 드리겠습니다. 메일이 보이지 않으면 스팸함도 살펴봐 주세요.';
        d.append(h, p); form.replaceWith(d); h.focus();
      })
      .catch(function (x) { send.disabled = false; send.textContent = '의뢰 보내기'; msg.textContent = x.message; });
  });
  call('report_intake', {}).then(function (s) {
    if (!s || s.open !== true) return;
    free = s.free === true;
    document.querySelectorAll('[data-intake]').forEach(function (e) { e.hidden = e.dataset.intake.split(' ').indexOf(free ? 'free' : 'paid') < 0; });
    draw();
    if (location.hash === '#s-ask') box.scrollIntoView();
  }).catch(function () { /* 받지 않는다는 글을 그대로 둬요 */ });
})();

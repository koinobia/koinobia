/* 교회 담당자 화면. 문항 확인, 입금 안내, 응답 링크와 QR 코드, 진행 상황 */
(function () {
  'use strict';
  var R = window.RP, el = R.el, NAME = { A: '교인 전체', B: '섬기는 사람', C: '새가족', T: '선생님', L: '리더' }, D;
  var PRODUCT = { dept: '부서 리포트', A: '교회 리포트 A', B: '교회 리포트 B', C: '교회 리포트 C', all: '교회 종합 리포트', T: '교사 세미나', L: '리더 세미나' };
  function sem() { return !!D.field || D.product === 'T' || D.product === 'L'; }   // 세미나 상품. 설문이 짧고 자료를 보낸다
  function pack() { return !!(D.kit && D.kit.pack); }
  function name(s) { return NAME[s.kind] || D.who || D.dept || '부서'; }
  function head(t, s) { return [R.logo(), el('p', { class: 'eyebrow' }, D.church + ' ' + (D.field || PRODUCT[D.product])), el('h1', {}, t), s && el('p', {}, s)]; }
  function btn(t, f, line) { return el('button', { class: 'btn' + (line ? ' line' : ''), type: 'button', onclick: f }, t); }
  function err() { return el('p', { class: 'err', role: 'alert' }); }

  function questions() {
    return D.surveys.map(function (s) {
      return el('details', { open: D.surveys.length === 1 }, el('summary', {}, name(s) + ' 설문 문항 ' + s.questions.length + '개'),
        el('ol', { class: 'qs' }, s.questions.map(function (q) {
          var d = q.type === 'text' ? '글로 적기' : q.type === 'scale' ? '1~5점, ' + q.ends.join(' ~ ') : q.type === 'grid' ? '1~5점' + (q.na ? ' 또는 ' + q.na : '') + ': ' + q.rows.join(', ') : q.type === 'need' ? (q.ends.length > 2 ? '지금 하는 정도와 배우고 싶은 정도를' : '지금 수준과 필요한 수준을') + ' 1~5점으로: ' + q.rows.join(', ') : q.opts.join(' / ');
          return el('li', {}, q.title, el('small', {}, d), q.when && el('small', {}, q.when.has != null ? '‘' + s.questions.find(function (x) { return x.id === q.when.id; }).opts[q.when.has] + '’ 답을 고른 분께만 나옵니다.' : '앞 물음에 다른 답을 골랐을 때만 나옵니다.'));
        })));
    });
  }
  function act(b, e) {
    b.disabled = true; e.textContent = '';
    R.call('report_church_ok', { p_token: R.token, p_ok: true, p_note: '' }).then(function (d) { D = d; draw(); }).catch(function (x) { b.disabled = false; e.textContent = x.message; });
  }
  // 응답 받는 방법: 링크 하나(기본) 또는 한 사람에 한 장씩 주는 QR 쪽지
  function way(slip, e) {
    e.textContent = '';
    return R.call('report_church_way', { p_token: R.token, p_slip: slip }).then(function (d) { D = d; }, function (x) { e.textContent = x.message; throw x; });
  }
  function ways() {
    if (!D.slip_ok) return null;
    var e = err();
    function one(slip, t, s) {
      var i = el('input', { type: 'radio', name: 'way', checked: D.slip === slip, onchange: function () { way(slip, e).catch(function () { box.querySelectorAll('input')[D.slip ? 1 : 0].checked = true; }); } });
      return el('label', { class: 'opt' }, i, el('span', {}, el('span', {}, t, el('small', {}, s))));
    }
    var box = el('div', { class: 'opts two', role: 'radiogroup', 'aria-label': '응답 받는 방법' },
      one(false, '링크 하나로 받기', '단체방에 올리면 됩니다. 한 휴대폰에서 한 번만 답할 수 있지만, 다른 기기로 또 답하는 것까지는 막지 못합니다.'),
      one(true, 'QR 쪽지로 받기', '한 사람에 한 장씩 인쇄해 나눠 줍니다. 쪽지 한 장으로 한 번만 답할 수 있습니다.'));
    return el('div', { class: 'card' }, el('h3', {}, '응답 받는 방법'), box, e);
  }
  function check() {
    var e1 = err();
    var small = D.surveys.some(function (s) { return s.small; });
    var ok = btn('이대로 시작', function () { act(ok, e1); });
    R.show.apply(null, head('설문을 확인해 주세요', sem() ? name({ kind: D.product }) + '들께 드릴 물음입니다. ' + (pack() ? '답이 많은 주제부터 네 번의 차례를 정합니다.' : '가장 많은 답에 맞추어 주제를 고릅니다.') : '문항을 읽어 보시고 시작해 주세요. 같은 교회가 다시 설문할 때 지난 결과와 비교할 수 있도록 정해 둔 문항을 그대로 씁니다.').concat(questions(), small && !sem() && el('p', { class: 'sub' }, '대상이 적은 설문은 누가 답했는지 짐작할 수 없도록 나이를 묻지 않습니다.'),
      el('div', { class: 'steps' },
        D.ok ? el('div', { class: 'card' }, el('h3', {}, '문항 확인을 마쳤습니다'), el('p', {}, D.slip ? '입금을 확인하면 설문이 열리고, 쪽지를 인쇄할 수 있다고 메일로 알려 드립니다.' : '입금을 확인하면 설문이 열리고, 응답 링크를 메일로 보내 드립니다.')) :
          [ways(), el('div', { class: 'card' }, el('h3', {}, '문항을 확인하셨으면'), el('p', {}, '응답은 열린 날부터 ' + D.days + '일 동안 받습니다.'), ok, e1)],
        D.price > 0 && el('div', { class: 'card' }, el('h3', {}, '비용'), D.paid ? el('p', {}, '입금을 확인했습니다.') : [el('p', { class: 'big' }, D.price.toLocaleString('ko-KR') + '원'), el('p', { class: 'pre' }, D.bank || '계좌는 메일로 알려 드립니다.')]))));
  }
  function qr(url, k) {
    var q = window.qrcode(0, 'M'); q.addData(url); q.make(); var n = q.getModuleCount(), c = el('canvas', { class: 'qr', role: 'img', 'aria-label': '응답 QR 코드' }), m = 4;
    c.width = c.height = (n + m * 2) * k; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.width); g.fillStyle = '#14161F';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + m) * k, (y + m) * k, k, k);
    return c;
  }
  function link(s) { return new URL('../s/#' + s.token, location.href).href; }
  // 쪽지를 A4 한 쪽에 열 장씩 놓고 인쇄 창을 연다. 화면에는 보이지 않는다
  function print(s, more, e, b) {
    b.disabled = true; e.textContent = '쪽지를 만들고 있습니다.';
    R.call('report_church_slips', { p_token: R.token, p_kind: s.kind, p_more: more }).then(function (d) {
      var old = document.querySelector('.slips'); if (old) old.remove();
      document.body.append(el('div', { class: 'slips' }, d.codes.map(function (c) {
        return el('div', { class: 'slip' }, qr(link(s) + '.' + c, 6), el('div', {}, el('b', {}, D.church), el('b', {}, name(s) + ' 설문'),
          el('p', {}, 'QR 코드를 휴대폰으로 찍어 주세요. ' + (sem() ? '1~2분' : '5~15분') + ' 정도 걸리고 이름은 묻지 않습니다.'), el('p', {}, '이 쪽지로 한 번만 답할 수 있습니다.', el('br'), R.day(D.close_on) + '까지 답해 주세요.')));
      })));
      b.disabled = false; e.textContent = '쪽지 ' + d.codes.length + '장, A4 ' + Math.ceil(d.codes.length / 10) + '쪽입니다. 인쇄 창이 열리지 않으면 컴퓨터에서 이 화면을 열어 주세요.';
      return (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () { window.print(); });
    }).catch(function (x) { b.disabled = false; e.textContent = x.message; });
  }
  function slipCard(s) {
    var e = el('p', { class: 'sub', role: 'status' });
    var a = btn('쪽지 인쇄하기', function () { print(s, false, e, a); }), m = btn('10장 더 만들기', function () { print(s, true, e, m); }, true);
    return el('div', { class: 'card' }, el('h3', {}, name(s)), el('p', { class: 'big' }, s.n + '명'),
      el('p', {}, '쪽지 ' + s.expected + '장을 인쇄해 한 사람에 한 장씩 나눠 주세요. 누가 어느 쪽지를 받았는지 알 수 없게 섞어서 나눠 주시면 됩니다.'), el('div', { class: 'acts' }, a, m), e);
  }
  function swap() {
    if (!D.slip_ok || D.surveys.some(function (s) { return s.n; })) return null;
    var e = err(), b = btn(D.slip ? '링크 하나로 바꾸기' : 'QR 쪽지로 바꾸기', function () { b.disabled = true; way(!D.slip, e).then(draw, function () { b.disabled = false; }); }, true);
    return el('div', { class: 'card' }, el('h3', {}, '응답 받는 방법 바꾸기'), el('p', {}, D.slip ? '링크 하나를 단체방에 올려 받습니다. 첫 응답이 들어오기 전까지만 바꿀 수 있습니다.' : '한 사람에 한 장씩 나눠 주는 QR 쪽지로 받습니다. 쪽지 한 장으로 한 번만 답할 수 있습니다. 첫 응답이 들어오기 전까지만 바꿀 수 있습니다.'), b, e);
  }
  function open() {
    R.show.apply(null, head('응답을 받고 있습니다', R.day(D.close_on) + '까지 받습니다. ' + (sem() ? '10명이 답하면 그 답으로 ' + (pack() ? '차례를' : '주제를') + ' 정할 수 있습니다.' : '10명보다 적게 답한 설문은 보고서를 만들 수 없습니다.')).concat(D.surveys.map(function (s) {
      if (D.slip) return slipCard(s);
      var url = link(s), c = qr(url, 12), e = el('p', { class: 'sub', role: 'status' });
      return el('div', { class: 'card' }, el('h3', {}, name(s)), el('p', { class: 'big' }, s.n + '명'), el('span', { class: 'link' }, url), c,
        el('div', { class: 'acts' }, btn('링크 복사', function () { navigator.clipboard.writeText(url).then(function () { e.textContent = '복사했습니다.'; }, function () { e.textContent = '위 주소를 길게 눌러 복사해 주세요.'; }); }),
          btn('QR 코드 내려받기', function () { var a = el('a', { href: c.toDataURL('image/png'), download: name(s).replace(/\s/g, '_') + '_설문_QR.png' }); document.body.append(a); a.click(); a.remove(); }, true)), e);
    }), btn('응답 수 새로 보기', load, true), swap()));
  }
  function draw() { paint(); document.querySelector('main').append(el('p', { class: 'sub' }, el('a', { href: '../privacy/', target: '_blank', rel: 'noopener' }, '개인정보 처리방침'))); }
  // 세미나 한 달 뒤: 짧은 설문의 링크나 답, 그리고 담당자의 후기
  function later(a) {
    if (a.state === 'open') {
      var url = link({ token: a.token }), e = el('p', { class: 'sub', role: 'status' });
      return el('div', { class: 'card' }, el('h3', {}, '한 달 뒤 설문'), el('p', { class: 'big' }, a.n + '명'), el('p', {}, name({ kind: D.product }) + '들께 아래 링크를 보내 주세요. 물음은 세 개입니다. ' + R.day(a.close_on) + '까지 받고, 10명이 답하면 모은 숫자를 알려 드립니다.'), el('span', { class: 'link' }, url),
        el('div', { class: 'acts' }, btn('링크 복사', function () { navigator.clipboard.writeText(url).then(function () { e.textContent = '복사했습니다.'; }, function () { e.textContent = '위 주소를 길게 눌러 복사해 주세요.'; }); })), e);
    }
    if (a.sums) return el('div', { class: 'card' }, el('h3', {}, '한 달 뒤 설문의 답'), el('p', {}, a.n + '명이 답했습니다.'),
      a.sums.map(function (q) { return [el('h4', {}, q.title), el('ul', { class: 'cnt' }, q.rows.map(function (r) { return el('li', {}, el('span', {}, r[0]), el('b', {}, r[1] == null ? '3명보다 적음' : r[1] + '명')); }))]; }).flat());
    if (a.asked) return el('div', { class: 'card' }, el('h3', {}, '한 달 뒤 설문'), el('p', {}, a.n + '명이 답했습니다. 10명보다 적어 답은 보여 드리지 않습니다.'));
    return el('div', { class: 'card' }, el('h3', {}, '함께 돌아보기'), el('p', {}, '모이셨을 때 10분만 이야기해 보세요.'), el('ul', { class: 'cnt' }, (a.titles || []).map(function (t) { return el('li', {}, t); })));
  }
  function review(a) {
    var t = el('textarea', { maxlength: 500, 'aria-label': '후기' }), ok = el('input', { type: 'checkbox', checked: a.say_ok, onchange: show }), nm = el('input', { type: 'checkbox', checked: a.say_named }), e = el('p', { class: 'sub', role: 'status' });
    var n = el('label', { class: 'agree' }, nm, el('span', {}, '교회 이름도 함께 적어도 됩니다.'));
    function show() { n.hidden = !ok.checked; }
    t.value = a.say || ''; show();
    var b = btn(a.say ? '고치기' : '보내기', function () {
      if (!t.value.trim() && !a.say) { e.textContent = '후기를 적어 주세요.'; return; }
      b.disabled = true; e.textContent = '';
      R.call('report_church_say', { p_token: R.token, p_text: t.value, p_ok: ok.checked, p_named: ok.checked && nm.checked }).then(function (d) { D = d; draw(); var m = document.querySelector('.said'); if (m) { m.textContent = d.after.say ? '고맙습니다. 잘 받았습니다.' : '후기를 지웠습니다.'; m.scrollIntoView({ block: 'center' }); } })
        .catch(function (x) { b.disabled = false; e.textContent = x.message; });
    });
    e.classList.add('said');
    return el('div', { class: 'card' }, el('h3', {}, '후기'), el('p', {}, '좋았던 것이나 아쉬웠던 것을 적어 주세요. 자료를 고치는 데 씁니다. 사람 이름은 적지 말아 주세요.'), t,
      el('label', { class: 'agree' }, ok, el('span', {}, '코이노비아 사이트와 안내 글에 실어도 됩니다(선택).')), n, el('p', { class: 'sub' }, '이 화면에서 언제든 고치거나 거두실 수 있습니다.'), b, e);
  }
  function kit() {
    if (D.state === 'sent') return R.show.apply(null, head('자료를 보내 드렸습니다', '담당자 메일을 확인해 주세요. 보이지 않으면 스팸함도 살펴봐 주세요.').concat(D.after ? [later(D.after), review(D.after)] : []));
    R.show.apply(null, head('자료를 만들고 있습니다', '다 만들면 메일로 보내 드립니다.').concat(D.surveys.length ? el('p', { class: 'sub' }, '응답: ' + D.surveys[0].n + '명') : []));
  }
  function paint() {
    if (D.state === 'check') return check();
    if (D.state === 'open') return open();
    if (sem()) return kit();
    if (D.state === 'sent') return R.show.apply(null, head('보고서를 보내 드렸습니다', '담당자 메일을 확인해 주세요. 보이지 않으면 스팸함도 살펴봐 주세요.'));
    R.show.apply(null, head('보고서를 만들고 있습니다', '설문이 끝났습니다. 다 만들면 메일로 보내 드립니다.').concat(el('p', { class: 'sub' }, '응답: ' + D.surveys.map(function (s) { return name(s) + ' ' + s.n + '명'; }).join(', '))));
  }
  function load() { return R.call('report_church_get', { p_token: R.token }).then(function (d) { D = d; draw(); }).catch(function (e) { R.stop('화면을 열지 못했습니다', e.message); }); }
  if (!/^[0-9a-f]{32}$/.test(R.token)) return R.stop('주소가 맞지 않습니다', '메일로 받은 링크를 다시 눌러 주세요.');
  load();
})();

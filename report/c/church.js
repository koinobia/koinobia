/* 교회 담당자 화면. 문항 확인, 입금 안내, 응답 링크와 QR 코드, 진행 상황 */
(function () {
  'use strict';
  var R = window.RP, el = R.el, NAME = { A: '교인 전체', B: '섬기는 사람', C: '새가족' }, D;
  var PRODUCT = { dept: '부서 리포트', A: '교회 리포트 A', B: '교회 리포트 B', C: '교회 리포트 C', all: '교회 종합 리포트' };
  function name(s) { return NAME[s.kind] || D.dept || '부서'; }
  function head(t, s) { return [R.logo(), el('p', { class: 'eyebrow' }, D.church + ' ' + PRODUCT[D.product]), el('h1', {}, t), s && el('p', {}, s)]; }
  function btn(t, f, line) { return el('button', { class: 'btn' + (line ? ' line' : ''), type: 'button', onclick: f }, t); }
  function err() { return el('p', { class: 'err', role: 'alert' }); }

  function questions() {
    return D.surveys.map(function (s) {
      return el('details', { open: D.surveys.length === 1 }, el('summary', {}, name(s) + ' 설문 문항 ' + s.questions.length + '개'),
        el('ol', { class: 'qs' }, s.questions.map(function (q) {
          var d = q.type === 'text' ? '글로 적기' : q.type === 'scale' ? '1~5점, ' + q.ends.join(' ~ ') : q.type === 'grid' ? '1~5점: ' + q.rows.join(', ') : q.type === 'need' ? '지금 수준과 필요한 수준을 1~5점으로: ' + q.rows.join(', ') : q.opts.join(' / ');
          return el('li', {}, q.title, el('small', {}, d), q.when && el('small', {}, '앞 물음에 다른 답을 골랐을 때만 나옵니다.'));
        })));
    });
  }
  function act(b, ok, note, e) {
    b.disabled = true; e.textContent = '';
    R.call('report_church_ok', { p_token: R.token, p_ok: ok, p_note: note || '' }).then(function (d) { D = d; draw(); }).catch(function (x) { b.disabled = false; e.textContent = x.message; });
  }
  function check() {
    var e1 = err(), e2 = err(), t = el('textarea', { maxlength: 1000, 'aria-label': '고칠 곳', placeholder: '예: 3번 문항에 주차 항목을 넣어 주세요.' });
    var small = D.surveys.some(function (s) { return s.small; });
    var ok = btn('이대로 시작', function () { act(ok, true, '', e1); }), fix = btn('고칠 곳 보내기', function () { act(fix, false, t.value, e2); }, true);
    R.show.apply(null, head('설문을 확인해 주세요', '문항을 읽어 보시고 시작해 주세요.').concat(questions(), small && el('p', { class: 'sub' }, '대상이 적은 설문은 누가 답했는지 짐작할 수 없도록 나이를 묻지 않습니다.'),
      el('div', { class: 'steps' },
        D.ok ? el('div', { class: 'card' }, el('h3', {}, '문항 확인을 마쳤습니다'), el('p', {}, '입금을 확인하면 설문이 열리고, 응답 링크를 메일로 보내 드립니다.')) :
          [el('div', { class: 'card' }, el('h3', {}, '문항이 괜찮으면'), el('p', {}, '설문이 열린 뒤에는 문항을 바꿀 수 없습니다. 응답은 열린 날부터 ' + D.days + '일 동안 받습니다.'), ok, e1),
            el('div', { class: 'card' }, el('h3', {}, '고칠 것이 있으면'), D.note && el('p', { class: 'sub pre' }, '보내 주신 내용: ' + D.note), t, fix, e2)],
        D.price > 0 && el('div', { class: 'card' }, el('h3', {}, '비용'), D.paid ? el('p', {}, '입금을 확인했습니다.') : [el('p', { class: 'big' }, D.price.toLocaleString('ko-KR') + '원'), el('p', { class: 'pre' }, D.bank || '계좌는 메일로 알려 드립니다.')]))));
  }
  function qr(url) {
    var q = window.qrcode(0, 'M'); q.addData(url); q.make(); var n = q.getModuleCount(), k = 12, c = el('canvas', { class: 'qr', role: 'img', 'aria-label': '응답 QR 코드' }), m = 4;
    c.width = c.height = (n + m * 2) * k; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.width); g.fillStyle = '#14161F';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + m) * k, (y + m) * k, k, k);
    return c;
  }
  function open() {
    R.show.apply(null, head('응답을 받고 있습니다', R.day(D.close_on) + '까지 받습니다. 10명보다 적게 답한 설문은 보고서를 만들 수 없습니다.').concat(D.surveys.map(function (s) {
      var url = new URL('../s/#' + s.token, location.href).href, c = qr(url), e = el('p', { class: 'sub', role: 'status' });
      return el('div', { class: 'card' }, el('h3', {}, name(s)), el('p', { class: 'big' }, s.n + '명'), el('span', { class: 'link' }, url), c,
        el('div', { class: 'acts' }, btn('링크 복사', function () { navigator.clipboard.writeText(url).then(function () { e.textContent = '복사했습니다.'; }, function () { e.textContent = '위 주소를 길게 눌러 복사해 주세요.'; }); }),
          btn('QR 코드 내려받기', function () { var a = el('a', { href: c.toDataURL('image/png'), download: name(s).replace(/\s/g, '_') + '_설문_QR.png' }); document.body.append(a); a.click(); a.remove(); }, true)), e);
    }), btn('응답 수 새로 보기', load, true)));
  }
  function draw() {
    if (D.state === 'check') return check();
    if (D.state === 'open') return open();
    if (D.state === 'sent') return R.show.apply(null, head('보고서를 보내 드렸습니다', '담당자 메일을 확인해 주세요. 보이지 않으면 스팸함도 살펴봐 주세요.'));
    R.show.apply(null, head('보고서를 만들고 있습니다', '설문이 끝났습니다. 다 만들면 메일로 보내 드립니다.').concat(el('p', { class: 'sub' }, '응답: ' + D.surveys.map(function (s) { return name(s) + ' ' + s.n + '명'; }).join(', '))));
  }
  function load() { return R.call('report_church_get', { p_token: R.token }).then(function (d) { D = d; draw(); }).catch(function (e) { R.stop('화면을 열지 못했습니다', e.message); }); }
  if (!/^[0-9a-f]{32}$/.test(R.token)) return R.stop('주소가 맞지 않습니다', '메일로 받은 링크를 다시 눌러 주세요.');
  load();
})();

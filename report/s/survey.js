/* 응답 화면. 물음을 한 번에 하나씩 보여 준다. 적던 답은 이 탭에만 두고(sessionStorage) 보내면 지운다 */
(function () {
  'use strict';
  var R = window.RP, el = R.el, S, A = {}, at = 0, KEY = 'rp-' + R.token;
  function get(s, k) { try { return s.getItem(k); } catch (e) { return null; } }
  function put(s, k, v) { try { if (v == null) s.removeItem(k); else s.setItem(k, v); } catch (e) { /* 저장을 막은 브라우저 */ } }
  function device() {
    var d = get(localStorage, 'rp-device');
    if (!d) { d = Array.from(crypto.getRandomValues(new Uint8Array(16)), function (b) { return b.toString(16).padStart(2, '0'); }).join(''); put(localStorage, 'rp-device', d); }
    return d;
  }
  // 앞 물음의 답에 따라 나오는 물음: not은 그 보기를 고르지 않았을 때, has는 골랐을 때
  function seen(w) { var a = A[w.id]; return a != null && (w.has != null ? [].concat(a).indexOf(w.has) >= 0 : a !== w.not); }
  function list() { return S.questions.filter(function (q) { return !q.when || seen(q.when); }); }
  // 한 사람이 답하는 물음의 수. 영역을 몇 개 고르느냐에 따라 달라지면 '6~8개'처럼 적는다
  function count() {
    var n = S.questions.filter(function (q) { return !q.when; }).length, b = S.questions.filter(function (q) { return q.when && q.when.has != null; });
    if (!b.length) return list().length + '개';
    var up = S.questions.find(function (q) { return q.id === b[0].when.id; }), per = b.filter(function (q) { return q.when.has === b[0].when.has; }).length;
    return (n + per) + '~' + (n + per * (up.max || 1)) + '개';
  }
  var TOTAL = '이름과 교회를 알 수 없게 여러 교회의 답을 더한 숫자만 남겨, 교육 자료를 고치고 코이노비아의 글에 씁니다.';
  function save() { put(sessionStorage, KEY, JSON.stringify(A)); }

  function first() {
    if (S.audience === 'after') return after();
    if (S.field || S.kind === 'T' || S.kind === 'L') return seminar();
    var youth = S.audience === 'youth', yes = el('input', { type: 'checkbox', onchange: function () { say(''); } });
    R.show(R.logo(), el('p', { class: 'eyebrow' }, S.church), el('h1', {}, (S.dept || { A: '교인', B: '섬기는 분', C: '새가족' }[S.kind] || '교회') + ' 설문'),
      el('p', {}, '물음 ' + count() + ', 5~15분 정도 걸립니다. ' + R.day(S.close_on) + '까지 답할 수 있습니다.'),
      youth && el('p', {}, '만 14세가 넘은 분만 답해 주세요.'),
      el('ul', { class: 'notes' },
        el('li', {}, el('b', {}, '이름을 묻지 않습니다'), '교회에는 여러 답을 모은 보고서만 갑니다. 분석을 맡은 코이노비아 담당자는 이름 없는 답을 한 줄씩 볼 수 있습니다.'),
        S.slip && el('li', {}, el('b', {}, '쪽지로 누구인지 찾지 않습니다'), '쪽지 번호는 한 번만 답하게 하려고 씁니다. 어느 쪽지로 어떤 답을 했는지는 남기지 않습니다.'),
        el('li', {}, el('b', {}, '글로 적은 답은 AI가 주제별로 나눕니다'), 'Anthropic의 Claude를 씁니다. 이름과 연락처는 적지 말아 주세요.'),
        el('li', {}, el('b', {}, '답은 보고서를 보내고 30일 뒤에 지웁니다'), youth ? '이름 없는 합계만 남깁니다.' : TOTAL),
        el('li', {}, el('b', {}, '신앙을 묻는 문항이 있습니다'), '답하고 싶지 않으면 언제든 창을 닫으셔도 됩니다.')),
      el('p', { class: 'sub' }, el('a', { href: '../privacy/', target: '_blank', rel: 'noopener' }, '개인정보 처리방침 보기')),
      el('label', { class: 'agree' }, yes, el('span', {}, '신앙에 관한 답을 위와 같이 처리하는 데 동의합니다.')),
      el('p', { class: 'err', role: 'alert' }),
      el('button', { class: 'btn', type: 'button', onclick: function () { if (!yes.checked) { say('동의 칸을 눌러 주세요.'); return; } at = 0; draw(); } }, '시작하기'));
  }

  // 세미나(교사, 리더, 부모, 재정, 결혼)의 설문. 글로 적는 답이 없어 안내가 짧다. 보기에 신앙(부모)이나 헌금(재정)이 나오는 분야는 그것을 알리고 동의를 받는다
  function seminar() {
    var who = S.who || (S.kind === 'L' ? '리더' : '선생님'), name = S.field || (S.kind === 'L' ? '리더 세미나' : '교사 세미나'), ask = JSON.stringify(S.questions), faith = ask.indexOf('헌금') >= 0 ? '헌금에 관한 보기가 있습니다' : ask.indexOf('신앙생활') >= 0 ? '함께 신앙생활 하는 일에 관한 보기가 있습니다' : ask.indexOf('신앙') >= 0 ? '집에서 신앙을 나누는 일에 관한 보기가 있습니다' : '', yes = el('input', { type: 'checkbox', onchange: function () { say(''); } });
    R.show(R.logo(), el('p', { class: 'eyebrow' }, S.church + ' ' + S.dept), el('h1', {}, who + '께 여쭙니다'),
      el('p', {}, name + '에서 무엇을 함께 배울지 정하려고 합니다. 물음은 ' + count() + '이고 ' + (S.questions.length > 5 ? '2~3분' : '1~2분') + ' 걸립니다. ' + R.day(S.close_on) + '까지 답할 수 있습니다.'),
      el('ul', { class: 'notes' },
        el('li', {}, el('b', {}, '이름을 묻지 않습니다'), '교회에는 여러 답을 모은 숫자만 갑니다. 3명보다 적게 고른 답은 알려 드리지 않습니다.'),
        S.slip && el('li', {}, el('b', {}, '쪽지로 누구인지 찾지 않습니다'), '쪽지 번호는 한 번만 답하게 하려고 씁니다.'),
        el('li', {}, el('b', {}, '가장 많은 답에 맞추어 주제를 정합니다'), '자료를 만드는 코이노비아 담당자는 이름 없는 답을 한 줄씩 볼 수 있습니다.'),
        el('li', {}, el('b', {}, '답은 자료를 보내고 30일 뒤에 지웁니다'), TOTAL),
        faith && el('li', {}, el('b', {}, faith), (ask.indexOf('헌금') >= 0 ? '수입이나 빚, 헌금의 액수는 묻지 않습니다. ' : '') + '답하고 싶지 않으면 언제든 창을 닫으셔도 됩니다.')),
      el('p', { class: 'sub' }, el('a', { href: '../privacy/', target: '_blank', rel: 'noopener' }, '개인정보 처리방침 보기')),
      faith && el('label', { class: 'agree' }, yes, el('span', {}, '신앙에 관한 답을 위와 같이 처리하는 데 동의합니다.')),
      el('p', { class: 'err', role: 'alert' }),
      el('button', { class: 'btn', type: 'button', onclick: function () { if (faith && !yes.checked) { say('동의 칸을 눌러 주세요.'); return; } at = 0; draw(); } }, '시작하기'));
  }

  // 세미나 한 달 뒤의 세 물음. 어느 분야든 같은 화면을 쓴다
  function after() {
    R.show(R.logo(), el('p', { class: 'eyebrow' }, S.church + ' ' + S.dept), el('h1', {}, '한 달 동안 어떠셨나요?'),
      el('p', {}, S.field + '에서 정한 것을 해 보셨는지 여쭙니다. 물음은 ' + S.questions.length + '개이고 1분이면 됩니다. ' + R.day(S.close_on) + '까지 답할 수 있습니다.'),
      el('ul', { class: 'notes' },
        el('li', {}, el('b', {}, '이름을 묻지 않습니다'), '10명이 답하면 교회에 모은 숫자를 알려 드립니다. 3명보다 적게 고른 답은 알려 드리지 않습니다.'),
        el('li', {}, el('b', {}, '답은 설문이 끝나고 30일 뒤에 지웁니다'), TOTAL)),
      el('p', { class: 'sub' }, el('a', { href: '../privacy/', target: '_blank', rel: 'noopener' }, '개인정보 처리방침 보기')),
      el('p', { class: 'err', role: 'alert' }),
      el('button', { class: 'btn', type: 'button', onclick: function () { at = 0; draw(); } }, '시작하기'));
  }

  function radio(name, val, now, label, aria, pick) {
    var i = el('input', { type: 'radio', name: name, value: String(val), checked: now === val, 'aria-label': aria || false, onchange: function () { pick(val); save(); say(''); } });
    return el('label', { class: 'opt' }, i, el('span', {}, label));
  }
  function five(name, now, ends, pick, na) {
    return [el('div', { class: 'five' }, [1, 2, 3, 4, 5].map(function (v) { return radio(name, v, now, String(v), v + '점' + (v === 1 ? ', ' + ends[0] : v === 5 ? ', ' + ends[1] : ''), pick); })),
      el('div', { class: 'ends', 'aria-hidden': 'true' }, el('span', {}, ends[0]), el('span', {}, ends[1])),
      na && el('div', { class: 'na' }, radio(name, 0, now, na, null, pick))];
  }
  function say(t) { var e = document.querySelector('.err'); if (e) e.textContent = t; }

  // 보기를 보여 줄 차례. mix 문항은 사람마다 섞고 마지막 보기(잘 모르겠다)는 끝에 둔다. 답은 원래 번호로 담는다
  var MIX = {};
  function order(q) {
    if (MIX[q.id]) return MIX[q.id];
    var L = q.opts.map(function (o, i) { return i; });
    if (q.mix) for (var i = L.length - 2; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = L[i]; L[i] = L[j]; L[j] = t; }
    return (MIX[q.id] = L);
  }

  function body(q) {
    var a = A[q.id];
    if (q.type === 'one') return el('div', { class: 'opts', role: 'radiogroup', 'aria-labelledby': 'q' }, order(q).map(function (i) { return radio(q.id, i, a, q.opts[i], null, function (v) { A[q.id] = v; }); }));
    if (q.type === 'many') return el('div', { class: 'opts', role: 'group', 'aria-labelledby': 'q' }, q.opts.map(function (o, i) {
      return el('label', { class: 'opt' }, el('input', { type: 'checkbox', checked: (a || []).indexOf(i) >= 0, onchange: function (e) {
        var c = (A[q.id] || []).filter(function (x) { return x !== i; }); say('');
        if (e.target.checked && q.none != null) {                             // '없다'는 다른 보기와 함께 고를 수 없다
          if (i === q.none) c = []; else c = c.filter(function (x) { return x !== q.none; });
          e.target.closest('.opts').querySelectorAll('input').forEach(function (x, k) { x.checked = k === i || c.indexOf(k) >= 0; });
        }
        if (e.target.checked) { if (q.max && c.length >= q.max) { e.target.checked = false; return say(q.max + '개까지 고를 수 있어요. 고른 것을 다시 누르면 빠집니다.'); } c.push(i); }
        A[q.id] = c.sort(function (x, y) { return x - y; }); save();
      } }), el('span', {}, o)); }));
    if (q.type === 'scale') return el('div', { class: 'opts', role: 'radiogroup', 'aria-labelledby': 'q' }, five(q.id, a, q.ends, function (v) { A[q.id] = v; }));
    if (q.type === 'text') { var t = el('textarea', { maxlength: 500, 'aria-labelledby': 'q', oninput: function () { A[q.id] = t.value; save(); } }); t.value = a || ''; return t; }
    A[q.id] = a = a || q.rows.map(function () { return q.type === 'need' ? [0, 0] : null; });   // 0은 겪어 보지 않음
    return el('div', {}, q.rows.map(function (name, i) {
      return el('fieldset', { class: 'row' }, el('legend', {}, name), q.type === 'grid' ? five(q.id + i, a[i], q.ends, function (v) { a[i] = v; }, q.na) :
        (q.ends.length > 2 ? ['나는 지금 얼마나 하고 있나요?', '앞으로 얼마나 더 배우고 싶나요?'] : ['지금 나의 수준', '나에게 필요한 수준']).map(function (l, j) { return el('fieldset', { class: 'pair' }, el('legend', {}, l), five(q.id + i + '-' + j, a[i][j], q.ends.length > 2 ? q.ends.slice(2 * j, 2 * j + 2) : q.ends, function (v) { a[i][j] = v; })); }));
    }));
  }
  function missing(q) {
    var a = A[q.id];
    if (q.type === 'grid' || q.type === 'need') { var n = a.flat().filter(function (v) { return !v && !(v === 0 && q.na); }).length; return n && '아직 고르지 않은 칸이 ' + n + '개 있어요.'; }
    if (!q.req) return '';
    return (q.type === 'many' ? !(a || []).length : a == null) && '답을 골라 주세요.';
  }

  function draw() {
    var L = list(), q = L[at], end = at === L.length - 1;
    var next = el('button', { class: 'btn', type: 'button', onclick: function () {
      var m = missing(q); if (m) { say(m); document.querySelector('.err').scrollIntoView({ block: 'center' }); return; }
      if (at < list().length - 1) { at++; draw(); } else send(next);
    } }, end && !S.questions.some(function (x) { return x.when && x.when.id === q.id; }) ? '보내기' : '다음');
    R.show(el('div', { class: 'bar' }, bar(at / L.length)), el('p', { class: 'count' }, (at + 1) + ' / ' + L.length),
      el('h2', { id: 'q' }, q.title), !q.req && el('p', { class: 'sub' }, q.type === 'text' ? '적지 않고 넘어가도 됩니다. 이름과 연락처는 적지 말아 주세요.' : '고르지 않고 넘어가도 됩니다.'),
      body(q), el('p', { class: 'err', role: 'alert' }),
      el('div', { class: 'nav' }, el('div', {}, el('button', { class: 'btn line', type: 'button', onclick: function () { if (at) { at--; draw(); } else first(); } }, '이전'), next)));
  }
  function bar(x) { var i = el('i'); i.style.width = Math.round(100 * x) + '%'; return i; }

  function send(b) {
    var out = {}; list().forEach(function (q) { var a = A[q.id]; if (a != null && !(q.type === 'text' && !a.trim())) out[q.id] = a; });
    out.total_told = true;                                                      // 합계에 쓴다는 안내(TOTAL)를 본 답이라는 표시. 안내를 빼면 이 줄도 뺀다
    b.disabled = true; b.textContent = '보내는 중';
    R.call('report_answer_put', { p_token: R.token, p_device: device(), p_ans: out }).then(function () { put(sessionStorage, KEY, null); put(localStorage, KEY + '-done', '1'); done(); })
      .catch(function (e) { b.disabled = false; b.textContent = '보내기'; if (/이미 답했|이미 쓴/.test(e.message)) { put(localStorage, KEY + '-done', '1'); already(); } else say(e.message); });
  }
  function done() {
    R.show(R.logo(), el('h1', {}, '답을 보냈습니다'), el('p', {}, '고맙습니다. 이제 창을 닫으셔도 됩니다.'),
      S.audience === 'youth' && el('div', { class: 'card' }, el('h3', {}, '이야기할 사람이 필요하면'), el('p', {}, '청소년상담전화 1388은 하루 종일 받습니다. 이 설문에 적은 글은 바로 읽히지 않으니, 힘든 일이 있으면 전화해 주세요.'), el('a', { class: 'btn line', href: 'tel:1388', role: 'button', id: 'tel' }, '1388에 전화하기')));
  }
  function already() { if (S.slip) R.stop('이미 쓴 쪽지입니다', '쪽지 한 장으로 한 번만 답할 수 있습니다. 고맙습니다.'); else R.stop('이미 답하셨습니다', '한 기기에서 한 번만 답할 수 있습니다. 고맙습니다.'); }

  if (!/^[0-9a-f]{32}(\.[0-9a-f]{12})?$/.test(R.token)) return R.stop('설문 주소가 맞지 않습니다', '받은 링크를 다시 눌러 주세요.');
  R.call('report_survey_get', { p_token: R.token }).then(function (s) {
    S = s; document.title = s.church + ' 설문';
    if (s.state === 'used' || get(localStorage, KEY + '-done')) return already();
    if (s.state === 'slip') return R.stop('쪽지로 답하는 설문입니다', '받은 쪽지의 QR 코드를 휴대폰으로 찍어 주세요. 쪽지가 없으면 나눠 준 분께 말씀해 주세요.');
    if (s.state === 'wait') return R.stop('아직 열리지 않은 설문입니다');
    if (s.state === 'closed') return R.stop('끝난 설문입니다', '관심을 가져 주셔서 고맙습니다.');
    try { A = JSON.parse(get(sessionStorage, KEY) || '{}'); } catch (e) { A = {}; }
    first();
  }).catch(function (e) { R.stop('설문을 열지 못했습니다', e.message); });
})();

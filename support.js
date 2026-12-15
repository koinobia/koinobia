// 후원 페이지(/support/)의 후원 방법을 그려요.
// 설정은 site.js의 donate에 있고, 채운 것만 보여요. 켜는 순서는 README의 '후원 켜기'를 보세요.
//
// ── 어떻게 돌아가나 ──
//   카드 후원은 포트원(PortOne) 결제창을 써요. 결제창 스크립트는 [후원하기]를 눌렀을 때에만 불러와요(그냥 페이지를 열 때는 부르지 않아요).
//   - 한 번 후원: 결제창에서 결제가 끝나면 이 페이지에서 감사 글을 보여 줘요. 돈이 들어온 기록은 포트원 관리자 콘솔에서 봐요.
//   - 매달 후원: 결제창에서 카드를 등록하면(빌링키) 그 값을 monthly.endpoint(서버)로 보내요. 서버가 첫 결제를 하고 "후원 번호"를 돌려줘요.
//     매달 결제는 서버가 맡아요. 후원하는 사람은 그 번호로 아래 "매달 후원 멈추기"에서 스스로 멈춰요. 서버 약속은 README '매달 후원'.
//   - 휴대폰에서는 결제창이 다른 화면으로 갔다가 이 주소로 돌아와요. 돌아온 주소에 붙은 결과(?paymentId=…, ?billingKey=…, ?code=…)를 읽고 바로 지워요.
//   카드 번호는 이 사이트가 받지도 저장하지도 않아요. 이름·연락처도 받지 않아요(결제창에서 결제 회사가 받아요).
//   서버가 준 글은 모두 textContent로만 넣어요.
(function () {
  'use strict';
  var C = window.KOINOBIA || {};
  var D = C.donate || {};
  var root = document.getElementById('donationMethod');
  if (!root) return;

  var SDK = 'https://cdn.portone.io/v2/browser-sdk.js';
  var MIN = 1000, MAX = 1000000;
  var PENDING = 'koinobia-donate-pending';
  var store = (D.portone && D.portone.storeId) || '';
  var payKey = (D.portone && D.portone.channelKey) || '';
  var billKey = (D.monthly && D.monthly.billingChannelKey) || '';
  var endpoint = (D.monthly && D.monthly.endpoint) || '';
  var canPay = !!(store && payKey);
  var canMonthly = !!(canPay && billKey && /^https:\/\//i.test(endpoint));
  var amounts = (D.amounts && D.amounts.length ? D.amounts : [10000, 30000, 50000]).filter(function (n) { return n >= MIN && n <= MAX; });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  function uid(prefix) {
    var r = (window.crypto && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : String(Date.now()) + Math.random().toString(36).slice(2, 8);
    return prefix + '-' + r;
  }
  function note(kind, text) {   // kind: ok | err
    var n = document.getElementById('dnNote');
    if (!n) { n = el('p', 'dn-note'); n.id = 'dnNote'; n.setAttribute('role', 'status'); root.insertBefore(n, root.firstChild); }
    n.className = 'dn-note dn-' + kind;
    n.textContent = text;
  }
  function loadSdk() {
    if (window.PortOne) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement('script');
      s.src = SDK; s.onload = ok;
      s.onerror = function () { no(new Error('결제창을 불러오지 못했습니다. 잠시 뒤 다시 시도해 주세요.')); };
      document.head.appendChild(s);
    });
  }
  function clean() { try { history.replaceState(null, '', location.pathname); } catch (e) { /* 무시 */ } }

  // 후원 번호는 이때 한 번만 보여 줘요(서버에는 번호 자체가 남지 않아요). 적어 두거나 복사하게 해요
  function codeNote(amount, code) {
    note('ok', '매달 ' + won(amount) + ' 후원을 시작했습니다. 첫 결제가 되었습니다. 마음을 보태 주셔서 감사합니다.');
    var n = document.getElementById('dnNote');
    n.appendChild(el('span', 'dn-code-h', '후원 번호'));
    var c = el('strong', 'dn-code', code); n.appendChild(c);
    if (navigator.clipboard) {
      var b = el('button', 'btn btn-ghost btn-sm', '복사'); b.type = 'button';
      b.addEventListener('click', function () { navigator.clipboard.writeText(code).then(function () { b.textContent = '복사했습니다'; }); });
      n.appendChild(b);
    }
    n.appendChild(el('span', 'dn-code-f', '이 번호는 다시 보여 드릴 수 없습니다. 후원을 멈추실 때 필요하니 꼭 적어 두세요.'));
  }
  function ask(body) {   // 서버로 보내고 {ok, status, j}를 돌려줘요. 서버에 못 닿으면 j는 비어 있어요
    return fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok === true, status: r.status, j: j }; }); })
      .catch(function () { return { ok: false, status: 0, j: {} }; });
  }

  // 매달 후원: 등록한 카드(빌링키)를 서버로 보내 첫 결제를 하고 매달 결제를 맡겨요
  function startMonthly(billingKey, amount, issueId) {
    return ask({ action: 'start', billingKey: billingKey, amount: amount, issueId: issueId }).then(function (r) {
      if (r.ok && r.j.code) { codeNote(amount, r.j.code); return; }
      if (r.status === 500 && r.j.error === 'confirm') { note('err', r.j.message); return; }
      note('err', '매달 후원을 시작하지 못했습니다. ' + (r.j.message ? '(' + r.j.message + ') ' : '') + '카드가 결제되었는지 확인이 필요하면 문의로 알려 주세요.');
    });
  }

  // 매달 후원 멈추기: 후원 번호로
  function renderStop() {
    var box = el('details', 'dn-stop');
    box.appendChild(el('summary', null, '매달 후원 멈추기'));
    var p = el('p', 'dn-fine', '후원을 시작할 때 받으신 후원 번호(영문·숫자 12자)를 적어 주세요. 번호가 없으시면 문의로 알려 주세요.');
    var row = el('div', 'dn-custom');
    var label = el('label', null, '후원 번호'); label.setAttribute('for', 'dnStop');
    var input = el('input'); input.id = 'dnStop'; input.type = 'text'; input.autocomplete = 'off'; input.maxLength = 20; input.placeholder = 'XXXX-XXXX-XXXX';
    row.appendChild(label); row.appendChild(input);
    var act = el('div', 'dn-act'); var go = el('button', 'btn btn-ghost btn-sm', '멈추기'); go.type = 'button'; act.appendChild(go);
    go.addEventListener('click', function () {
      var code = input.value.trim();
      if (!code) { input.focus(); return; }
      go.disabled = true;
      ask({ action: 'cancel', code: code }).then(function (r) {
        if (r.ok) { note('ok', '매달 후원을 멈췄습니다. 지금까지 함께해 주셔서 감사합니다.'); input.value = ''; box.open = false; }
        else note('err', r.status === 400 && r.j.message ? r.j.message : '멈추지 못했습니다. 잠시 뒤 다시 시도하시거나 문의로 알려 주세요.');
      }).then(function () { go.disabled = false; });
    });
    box.appendChild(p); box.appendChild(row); box.appendChild(act);
    return box;
  }

  // 휴대폰 결제창에서 돌아왔을 때 결과를 읽어요
  function readReturn() {
    var q = new URLSearchParams(location.search);
    var code = q.get('code'), msg = q.get('message'), pid = q.get('paymentId'), bk = q.get('billingKey');
    if (!code && !pid && !bk) return;
    var pending = null;
    try { pending = JSON.parse(sessionStorage.getItem(PENDING) || 'null'); sessionStorage.removeItem(PENDING); } catch (e) { /* 무시 */ }
    clean();
    if (code) { note('err', '후원이 끝나지 않았습니다. ' + (msg ? '(' + msg + ') ' : '') + '다시 시도하시거나 문의로 알려 주세요.'); return; }
    if (bk && pending && pending.amount && canMonthly) { startMonthly(bk, pending.amount, pending.issueId); return; }
    if (pid) note('ok', '후원해 주셔서 감사합니다. 보내 주신 마음을 소중히 쓰겠습니다.');
  }

  function renderForm() {
    var state = { mode: 'once', amount: amounts[0] || 10000, custom: false };
    var form = el('div', 'dn');

    if (canMonthly) {
      var modes = el('div', 'dn-seg'); modes.setAttribute('role', 'group'); modes.setAttribute('aria-label', '후원 방식');
      [['once', '한 번만'], ['monthly', '매달']].forEach(function (m) {
        var b = el('button', null, m[1]); b.type = 'button'; b.dataset.mode = m[0];
        b.setAttribute('aria-pressed', m[0] === 'once' ? 'true' : 'false');
        b.addEventListener('click', function () { state.mode = m[0]; sync(); });
        modes.appendChild(b);
      });
      form.appendChild(modes);
    }

    var amt = el('div', 'dn-amt'); amt.setAttribute('role', 'group'); amt.setAttribute('aria-label', '후원 금액');
    amounts.forEach(function (n) {
      var b = el('button', null, won(n)); b.type = 'button'; b.dataset.amount = String(n);
      b.addEventListener('click', function () { state.amount = n; state.custom = false; sync(); });
      amt.appendChild(b);
    });
    var cb = el('button', null, '직접 입력'); cb.type = 'button'; cb.dataset.amount = 'custom';
    cb.addEventListener('click', function () { state.custom = true; state.amount = Number(input.value) || 0; sync(); input.focus(); });
    amt.appendChild(cb);
    form.appendChild(amt);

    var row = el('div', 'dn-custom'); row.hidden = true;
    var label = el('label', null, '금액(원)'); label.setAttribute('for', 'dnInput');
    var input = el('input'); input.id = 'dnInput'; input.type = 'number'; input.inputMode = 'numeric';
    input.min = String(MIN); input.max = String(MAX); input.step = '1000'; input.placeholder = '예: 20000';
    input.addEventListener('input', function () { state.amount = Number(input.value) || 0; sync(); });
    row.appendChild(label); row.appendChild(input);
    form.appendChild(row);

    var hint = el('p', 'dn-hint');
    var go = el('button', 'btn', '후원하기'); go.type = 'button';
    form.appendChild(hint);
    var act = el('div', 'dn-act'); act.appendChild(go); form.appendChild(act);

    function valid() { return Number.isInteger(state.amount) && state.amount >= MIN && state.amount <= MAX; }
    function sync() {
      Array.prototype.forEach.call(form.querySelectorAll('.dn-seg button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === state.mode)); });
      Array.prototype.forEach.call(amt.children, function (b) {
        var on = state.custom ? b.dataset.amount === 'custom' : b.dataset.amount === String(state.amount);
        b.setAttribute('aria-pressed', String(on));
      });
      row.hidden = !state.custom;
      var who = state.mode === 'monthly' ? '매달 ' : '';
      go.textContent = valid() ? who + won(state.amount) + ' 후원하기' : '후원하기';
      hint.textContent = valid() ? '' : '금액은 ' + won(MIN) + ' 이상 ' + won(MAX) + ' 이하로 적어 주세요.';
      hint.hidden = !state.custom || valid() || !input.value;
      go.disabled = !valid();
    }

    go.addEventListener('click', function () {
      if (!valid()) return;
      var amount = state.amount, monthly = state.mode === 'monthly';
      go.disabled = true;
      var back = location.origin + location.pathname;
      loadSdk().then(function () {
        if (monthly) {
          var issueId = uid('koi-issue');
          try { sessionStorage.setItem(PENDING, JSON.stringify({ amount: amount, issueId: issueId })); } catch (e) { /* 무시 */ }
          return window.PortOne.requestIssueBillingKey({
            storeId: store, channelKey: billKey, billingKeyMethod: 'CARD',
            issueId: issueId, issueName: '코이노비아 매달 후원', redirectUrl: back
          }).then(function (r) {
            try { sessionStorage.removeItem(PENDING); } catch (e) { /* 무시 */ }
            if (!r || r.code != null || !r.billingKey) throw new Error((r && r.message) || '');
            return startMonthly(r.billingKey, amount, issueId);
          });
        }
        return window.PortOne.requestPayment({
          storeId: store, channelKey: payKey, paymentId: uid('koi-pay'),
          orderName: '코이노비아 후원', totalAmount: amount, currency: 'CURRENCY_KRW', payMethod: 'CARD',
          redirectUrl: back
        }).then(function (r) {
          if (!r || r.code != null) throw new Error((r && r.message) || '');
          note('ok', '후원해 주셔서 감사합니다. 보내 주신 마음을 소중히 쓰겠습니다.');
        });
      }).catch(function (e) {
        note('err', '후원이 끝나지 않았습니다. ' + (e && e.message ? '(' + e.message + ') ' : '') + '다시 시도하시거나 문의로 알려 주세요.');
      }).then(function () { sync(); });
    });

    sync();
    return form;
  }

  function renderTransfer(primary) {
    var t = D.transfer || {};
    var url = /^https:\/\//i.test(t.url || '') ? t.url : '';
    if (!url && !t.account) return null;
    var box = el('div', 'dn-alt');
    box.appendChild(el('p', 'dn-alt-h', primary ? '송금으로 후원하기' : '카드 말고 송금으로 보내실 수도 있습니다'));
    if (url) {
      var p = el('p'); var a = el('a', 'btn btn-ghost btn-sm', '토스로 보내기');
      a.href = url; a.rel = 'noopener'; p.appendChild(a); box.appendChild(p);
    }
    if (t.account) {
      var q = el('p', 'dn-acct'); q.appendChild(el('span', null, t.account));
      if (navigator.clipboard) {
        var c = el('button', 'btn btn-ghost btn-sm', '복사'); c.type = 'button';
        c.addEventListener('click', function () {
          navigator.clipboard.writeText(t.account).then(function () { c.textContent = '복사했습니다'; });
        });
        q.appendChild(c);
      }
      box.appendChild(q);
    }
    return box;
  }

  function render() {
    var kids = [];
    if (canPay) {
      kids.push(el('p', null, '카드로 후원하실 수 있습니다. 금액을 고르고 후원하기를 눌러 주세요.'));
      kids.push(renderForm());
      if (canMonthly) {
        kids.push(el('p', 'dn-fine', '매달 후원은 등록한 카드로 매달 같은 날 같은 금액이 결제됩니다. 후원을 시작하면 후원 번호를 알려 드리며, 그 번호로 언제든 스스로 멈추실 수 있습니다.'));
        kids.push(renderStop());
      }
      var alt = renderTransfer(false); if (alt) kids.push(alt);
    } else if (D.transfer && ((D.transfer.url && /^https:\/\//i.test(D.transfer.url)) || D.transfer.account)) {
      kids.push(el('p', null, '아래 방법으로 후원하실 수 있습니다.'));
      kids.push(renderTransfer(true));
    } else if (C.donateUrl && /^https:\/\//i.test(C.donateUrl)) {
      kids.push(el('p', null, '아래 버튼으로 후원하실 수 있습니다.'));
      var p = el('p'); var a = el('a', 'btn', '후원하기'); a.href = C.donateUrl; a.rel = 'noopener'; p.appendChild(a); kids.push(p);
    } else {
      return;   // 준비 중 글은 HTML에 이미 있어요
    }
    root.textContent = '';
    kids.forEach(function (k) { root.appendChild(k); });
  }

  render();
  readReturn();

  // 결제를 받으려면 화면에 밝혀야 하는 사업자 정보. name이 있어야 나타나요
  var b = D.business || {};
  var biz = document.getElementById('bizInfo');
  if (biz && b.name) {
    var parts = [['상호', b.name], ['대표', b.owner], ['사업자등록번호', b.regNo], ['주소', b.address], ['연락처', b.phone]]
      .filter(function (x) { return x[1]; })
      .map(function (x) { return x[0] + ' ' + x[1]; });
    biz.textContent = parts.join(' · ');
    biz.hidden = false;
  }
})();

// 함께해 주신 분들(닉네임 명단, 2026-12-15). 서버 함수 didako_support_names(로그인 없이, site.js의 newsApi 주소·공개 키)가
// { monthly: [닉네임…], once: [닉네임…] }만 돌려줘요(계정·금액·날짜 없음). 가나다순으로 다시 맞춰 textContent로만 넣어요.
// 이름이 하나도 없거나 서버에 못 닿으면 칸째 숨겨 둬요. 주소 끝 ?names=demo는 지어낸 이름으로 모양만 보여 줘요.
(function () {
  'use strict';
  var box = document.getElementById('supportNames');
  if (!box) return;
  function list(id, names) {
    var g = document.getElementById(id), ul = g && g.querySelector('ul');
    if (!ul) return 0;
    var a = (Array.isArray(names) ? names : []).filter(function (x) { return typeof x === 'string' && x.trim(); })
      .sort(function (x, y) { return x.localeCompare(y, 'ko'); });
    ul.textContent = '';
    a.forEach(function (n) { var li = document.createElement('li'); li.textContent = n; ul.appendChild(li); });
    g.hidden = !a.length;
    return a.length;
  }
  function fill(j) {
    if (!j) return;
    var n = list('snMonthly', j.monthly) + list('snOnce', j.once);
    box.hidden = !n;
  }
  if (/[?&]names=demo(&|$)/.test(location.search)) {
    return fill({ monthly: ['하늘 바라기', '봄비', '가람', '새벽 등불'], once: ['나무', '들꽃', '작은 씨앗', '은혜로', '바람결', '다솜'] });
  }
  var api = (window.KOINOBIA || {}).newsApi || {};
  if (!api.url || !api.key || !window.fetch) return;
  fetch(api.url.replace(/\/+$/, '') + '/rest/v1/rpc/didako_support_names', {
    method: 'POST', headers: { apikey: api.key, 'Content-Type': 'application/json' }, body: '{}'
  }).then(function (r) { return r.ok ? r.json() : null; }).then(fill).catch(function () { /* 못 받으면 칸을 숨긴 채로 둬요 */ });
})();

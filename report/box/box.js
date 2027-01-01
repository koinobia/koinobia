/* 리포트 보관함. 교회 담당자가 카카오나 구글로 로그인해 받은 보고서를 다시 연다.
   서버는 koinobia-report 저장소의 supabase/003_report_box.sql, 로그인 계정은 코이데, 디다코, 도키마와 같다.
   - 처음에는 보고서 메일의 링크(#글자)로 들어온다. 그 글자는 로그인하고 돌아올 때까지만 이 탭에 두고, 교회와 이은 뒤 지운다
   - 서버가 준 글은 textContent로만 넣는다
   - ?demo 는 지어낸 교회로 모양만 본다 */
(function () {
  'use strict';
  var C = window.RP_CONFIG, KEY = 'rp-box-key', DEMO = /[?&]demo\b/.test(location.search), MAIL = 'koinobia.admin@gmail.com';
  // 로그인 방법. 네이버는 Supabase에 custom:naver를 넣은 뒤 on을 true로 바꾼다(koinobia-report docs/naver-login.md)
  var LOGIN = [
    { id: 'kakao', cls: 'kakao', name: '카카오', on: true, d: [['currentColor', 'M12 3.500c-5.200 0-9.400 3.300-9.400 7.300 0 2.600 1.800 4.900 4.400 6.200l-.9 3.400c-.1.4.3.6.6.4l4-2.700c.4 0 .9.1 1.300.1 5.200 0 9.400-3.300 9.400-7.400S17.200 3.500 12 3.500z']] },
    { id: 'custom:naver', cls: 'naver', name: '네이버', on: false, d: [['currentColor', 'M15.300 12.700 8.400 3H3v18h5.700v-9.700l6.900 9.700H21V3h-5.700z']] },
    { id: 'google', cls: 'google', name: '구글', on: true, d: [['#4285F4', 'M22.500 12.200c0-.7-.1-1.400-.2-2.100H12v4h5.900a5 5 0 0 1-2.200 3.300v2.700h3.500c2.100-1.900 3.300-4.700 3.300-7.900z'], ['#34A853', 'M12 23c3 0 5.500-1 7.300-2.700l-3.500-2.700c-1 .7-2.300 1.100-3.800 1.100-2.900 0-5.300-1.900-6.200-4.600H2.200V17A11 11 0 0 0 12 23z'], ['#FBBC05', 'M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.200a11 11 0 0 0 0 9.900l3.600-2.900z'], ['#EA4335', 'M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7.100l3.600 2.800C6.700 7.300 9.100 5.400 12 5.400z']] }
  ];
  var NAME = { A: '교회 리포트 A', B: '교회 리포트 B', C: '교회 리포트 C', all: '교회 종합 리포트' };
  // 보고서의 '배우고 싶은 것'마다 무엇을 가르칠지. 읽는 사람은 목회자다(2026-12-29 사용자). 물음의 이름은 koinobia-report의 report/questions.py와 같다.
  // 앱과 교재는 카드에 넣지 않고 아래에 한 번만 권한다(2026-12-29 사용자: 앱 열기가 너무 노골적이다). 권할 것이 없는 주제는 셋째 칸을 비운다
  var APP = {
    dokima: ['성경의 이야기를 하루에 한 개씩 배우는 ', '도키마', 'https://dokima.koinobia.com/'], didako: ['궁금한 점을 적으며 읽거나 묵상하도록 돕는 ', '디다코', 'https://didako.koinobia.com/'],
    koide: ['기도제목을 적고 이어서 기도하도록 돕는 ', '코이데', 'https://koide.koinobia.com/'], family: ['온 가족이 함께 드리는 ', '가정예배 교재', '/books/family/']
  };
  var LEARN = [
    [/줄거리|흐름/, '창조, 족장, 출애굽, 왕국, 포로와 귀환, 예수님, 교회로 이어지는 큰 줄기를 가르칩니다. 설교와 소그룹 본문이 그 가운데 어디인지도 짚어 줍니다.', 'dokima'],
    [/교리/, '하나님, 사람과 죄, 예수님, 구원, 교회를 차례로 다룹니다. 용어의 뜻을 먼저 풀어 주고, 근거가 되는 본문을 함께 읽습니다.', 'dokima'],
    [/묵상/, '본문의 앞뒤를 살피고, 무엇을 말하는지 묻고, 삶에 적용하는 순서를 가르칩니다. 모임에서 같은 본문으로 함께 연습합니다.', 'didako'],
    [/의심과 질문/, '하나님은 계신지, 고난은 왜 있는지, 성경을 믿을 수 있는지처럼 자주 나오는 질문을 하나씩 다룹니다. 질문은 이름 없이 미리 받습니다.', 'didako'],
    [/기도/, '찬양, 고백, 감사, 간구처럼 기도에 담는 내용을 주기도문과 시편으로 가르칩니다. 배운 대로 짧게 함께 기도합니다.', 'koide'],
    [/가정/, '가정예배를 드리는 순서와 자녀의 질문에 답하는 법을 가르칩니다. 집에서 바로 쓸 짧은 본문과 질문도 나눠 줍니다.', 'family'],
    [/묻는|신앙을 말하는/, '복음의 핵심을 짧게 말하는 법과 자주 받는 질문에 답하는 법을 가르칩니다. 둘씩 짝을 지어 말해 봅니다.'],
    [/일상|일터/, '일, 돈, 관계, 쉼에 대해 성경이 무엇을 말하는지 다룹니다. 교인이 실제로 겪는 상황을 놓고 함께 이야기합니다.'],
    [/진로/, '하나님의 뜻을 분별하는 법과 일의 의미를 다룹니다. 여러 직업을 가진 교인의 이야기를 듣는 시간도 둡니다.'],
    [/과학/, '성경의 창조 이야기가 무엇을 말하는지, 과학은 무엇을 설명하는지 나누어 다룹니다. 학교에서 생긴 질문을 미리 받습니다.'],
    [/이성 교제|결혼/, '서로 존중하는 관계와 지킬 선, 결혼의 의미를 다룹니다. 질문은 이름 없이 받습니다.'],
    [/돈/, '벌기, 쓰기, 빚, 나눔에 대해 성경이 무엇을 말하는지 다룹니다. 예산 세우기처럼 바로 해 볼 것도 가르칩니다.'],
    [/사회 문제/, '정의, 이웃 사랑, 가난, 생명처럼 성경이 말하는 주제에서 시작합니다. 생각이 다른 사람과 이야기하는 법도 가르칩니다.'],
    [/나이 듦/, '은퇴 뒤의 부르심, 몸의 변화와 돌봄, 죽음과 부활의 소망을 다룹니다. 서로의 경험을 나누는 시간도 둡니다.']
  ];
  var main = document.querySelector('main'), sb = null, data = [], at = 0;

  function el(tag, a) {
    var e = document.createElement(tag); a = a || {};
    Object.keys(a).forEach(function (k) { if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), a[k]); else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]); });
    for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false && c !== '') e.append(c); });
    return e;
  }
  function icon(d) {
    var N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    d.forEach(function (x) { var p = document.createElementNS(N, 'path'); p.setAttribute('fill', x[0]); p.setAttribute('d', x[1]); s.append(p); }); return s;
  }
  function show() {
    main.replaceChildren.apply(main, [].concat.apply([], arguments).filter(Boolean)); scrollTo(0, 0);
    var h = main.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function btn(t, f, cls) { return el('button', { type: 'button', class: cls || 'btn', onclick: f }, t); }
  function err(t) { return el('p', { class: 'err', role: 'alert' }, t); }
  function key(v) { try { if (v === undefined) return sessionStorage.getItem(KEY) || ''; if (v) sessionStorage.setItem(KEY, v); else sessionStorage.removeItem(KEY); } catch (e) { /* 저장을 막은 브라우저 */ } return ''; }
  function ym(d) { var p = String(d || '').split('-'); return p[0] ? p[0] + '년 ' + Number(p[1]) + '월' : ''; }
  function title(r) { return r.product === 'dept' ? r.dept + ' 리포트' : NAME[r.product]; }

  // 서버 -------------------------------------------------------------------
  function call(fn, args) {
    if (DEMO) return demo(fn);
    return sb.auth.getSession().then(function (s) {
      s = s.data && s.data.session; if (!s) throw Object.assign(new Error('로그인이 끝났습니다. 다시 로그인해 주세요.'), { login: true });
      return fetch(C.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'content-type': 'application/json', apikey: C.key, authorization: 'Bearer ' + s.access_token }, body: JSON.stringify(args || {}), referrerPolicy: 'no-referrer' })
        .catch(function () { throw new Error('인터넷 연결을 확인하고 다시 눌러 주세요.'); });
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.ok) return j;
        var m = String(j.message || '');
        if (r.status === 401 || m === 'login') throw Object.assign(new Error('로그인이 끝났습니다. 다시 로그인해 주세요.'), { login: true });
        throw new Error(/^(bad|busy): /.test(m) ? m.replace(/^\w+: /, '') : '잠시 뒤에 다시 눌러 주세요.');
      });
    });
  }

  // 로그인 -----------------------------------------------------------------
  function gate(msg) {
    var e = err(msg), inapp = /KAKAOTALK|NAVER\(inapp|FBAN|Instagram|; wv\)/i.test(navigator.userAgent), box = el('div', { class: 'in' });
    LOGIN.filter(function (p) { return p.on; }).forEach(function (p) {
      box.append(el('button', { type: 'button', class: p.cls, onclick: function () {
        if (DEMO) return load();
        var all = box.querySelectorAll('button'), lock = function (v) { all.forEach(function (b) { b.disabled = v; }); }; lock(true); e.textContent = '';
        sb.auth.signInWithOAuth({ provider: p.id, options: { redirectTo: location.origin + location.pathname } })
          .then(function (r) { if (r.error) throw r.error; }).catch(function () { lock(false); e.textContent = '로그인을 시작하지 못했습니다. 다시 눌러 주세요.'; });
      } }, icon(p.d), p.name + '로 로그인'));
    });
    show(el('div', { class: 'gate' }, el('h1', {}, '리포트 보관함'), el('p', { class: 'sub' }, '받은 보고서를 모아 두고 다시 봅니다.'), e, box,
      el('p', { class: 'sub' }, key() ? '로그인하면 이 계정으로 우리 교회 보관함이 열립니다.' : '처음에는 보고서 메일의 링크로 들어와 주세요.'),
      inapp && el('p', { class: 'sub' }, '구글 로그인이 열리지 않으면 크롬이나 사파리에서 이 화면을 열어 주세요.'),
      el('a', { class: 'lk', href: '../privacy/', target: '_blank', rel: 'noopener' }, '개인정보 처리방침')));
  }
  function logout() { var go = function () { data = []; at = 0; key(''); gate(); }; if (DEMO) return go(); sb.auth.signOut({ scope: 'local' }).then(go, go); }
  function none(msg) {
    show(el('div', { class: 'gate' }, el('h1', {}, '아직 연결된 교회가 없습니다'), err(msg),
      el('p', { class: 'sub' }, '보고서 메일에 있는 보관함 링크로 들어와 주세요. 전에 쓰던 보관함이라면 그때와 같은 방법으로 로그인했는지 확인해 주세요.'),
      el('p', { class: 'note' }, '링크를 찾지 못하면 ', el('a', { class: 'lk', href: 'mailto:' + MAIL }, MAIL), '으로 알려 주세요.'),
      el('div', { class: 'acts' }, btn('다른 계정으로 로그인', logout))));
  }

  // 링크를 쓰고 보관함을 그린다
  function load() {
    var k = key(), msg = '';
    show(el('p', { class: 'sub', role: 'status' }, '보관함을 여는 중입니다.'));
    return (k ? call('report_box_join', { p_key: k }).then(function (r) { key(''); return r.church; }, function (e) { if (e.login || !/이미 쓴/.test(e.message)) throw e; key(''); msg = e.message; }) : Promise.resolve())
      .then(function (church) { return call('report_box_get').then(function (d) { data = d; at = Math.max(0, d.findIndex(function (c) { return c.id === church; })); }); })
      .then(function () { if (data.length) draw(); else none(msg); })
      .catch(function (e) { if (e.login) return gate(e.message); show(el('div', { class: 'gate' }, el('h1', {}, '보관함을 열지 못했습니다'), err(e.message), el('div', { class: 'acts' }, btn('다시 열기', load), btn('로그아웃', logout, 'btn o')))); });
  }

  // 보고서 -----------------------------------------------------------------
  function pdf(r) {
    return r.blob ? Promise.resolve(r.blob) : call('report_box_pdf', { p_id: r.id }).then(function (d) {
      var s = atob(d.pdf), a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
      return (r.blob = new Blob([a], { type: 'application/pdf' }));
    });
  }
  // 누른 때에 새 탭을 먼저 열어 둔다. 보고서를 받은 뒤에 열면 브라우저가 막는다
  function open(r, e, b) {
    if (DEMO) { e.textContent = '예시라서 보고서가 없습니다.'; return; }
    var w = window.open('', '_blank'); if (w) { w.document.title = title(r); w.document.body.textContent = '보고서를 여는 중입니다.'; }
    b.disabled = true; e.textContent = '';
    pdf(r).then(function (x) { var u = URL.createObjectURL(x); if (w && !w.closed) w.location.replace(u); else location.href = u; })
      .catch(function (x) { if (w) w.close(); if (x.login) return gate(x.message); e.textContent = x.message; }).then(function () { b.disabled = false; });
  }
  function save(r, church, e, b) {
    if (DEMO) { e.textContent = '예시라서 보고서가 없습니다.'; return; }
    b.disabled = true; e.textContent = '';
    pdf(r).then(function (x) { var u = URL.createObjectURL(x), a = el('a', { href: u, download: church + ' ' + title(r) + ' (' + ym(r.closed) + ').pdf' }); document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 6e4); })
      .catch(function (x) { if (x.login) return gate(x.message); e.textContent = x.message; }).then(function () { b.disabled = false; });
  }
  function cover(r, church) { return el('div', { class: 'cv', 'aria-hidden': 'true' }, el('i', {}, church), el('strong', {}, title(r).replace(/ ?리포트.*/, ''), el('br'), '설문 보고서'), el('span', {}, ym(r.closed))); }
  function two(r, church, e, cls) {
    var o = btn('보고서 열기', function () { open(r, e, o); }, cls || 'btn'), s = btn('내려받기', function () { save(r, church, e, s); }, cls || 'btn o');
    if (cls) { o.textContent = '열기'; [o, s].forEach(function (b) { b.setAttribute('aria-label', ym(r.closed) + ' ' + title(r) + ' ' + b.textContent); }); } return [o, s];
  }

  // 같은 설문의 바로 앞 보고서와 비교한다. 물음의 글이 같고 두 번 모두 30명 이상 답한 숫자만 놓는다.
  // 무엇을 놓을지는 koinobia-report의 report/box.py가 정한다. 항목별 만족도(low)는 지난번에 가장 낮았던 둘만 놓는다
  function compare(r, L) {
    var p = L.find(function (x) { return x !== r && x.closed < r.closed && x.product === r.product && x.audience === r.audience && x.dept === r.dept; }), nums = function (x) { return (x.box && x.box.nums) || []; };
    if (!p) return null;
    var rows = nums(r).map(function (n) { var o = nums(p).find(function (m) { return m.id === n.id && m.q === n.q; }); return o && o.big && n.big ? { o: o, n: n } : null; }).filter(Boolean);
    var low = rows.filter(function (x) { return x.n.low; }).sort(function (a, b) { return a.o.k / a.o.n - b.o.k / b.o.n; }).slice(0, 2);
    rows = rows.filter(function (x) { return !x.n.low || low.indexOf(x) >= 0; }); if (!rows.length) return null;
    var same = p.closed.slice(0, 4) === r.closed.slice(0, 4), when = function (x) { return same ? Number(x.closed.slice(5, 7)) + '월' : x.closed.slice(0, 4) + '년'; };
    function bar(x, n) { var v = Math.floor(100 * n.k / n.n + .5), u = el('u'); u.style.width = v + '%'; return el('i', {}, when(x), el('span', {}, u), v + '%'); }
    var groups = []; rows.forEach(function (x) { if (groups.indexOf(x.n.g) < 0) groups.push(x.n.g); });
    return [el('h2', {}, '지난 설문과 비교')].concat(groups.map(function (g) {
      return el('section', { class: 'cg' }, el('h3', {}, g), el('ul', { class: 'cmp' }, rows.filter(function (x) { return x.n.g === g; }).map(function (x) {
        return el('li', {}, el('span', {}, x.n.name, x.n.low && el('small', {}, '지난번에 낮았던 항목')), el('div', {}, bar(p, x.o), bar(r, x.n)));
      })));
    }), el('p', { class: 'note' }, '답한 사람이 매번 달라서 작은 차이는 우연일 수 있습니다.'));
  }
  function learn(r) {
    var w = (r.box && r.box.want) || [], use = [], line = ['만약 어렵게 느껴지신다면 ']; if (!w.length) return null;
    var cards = w.map(function (t, i) {
      var g = LEARN.find(function (x) { return x[0].test(t); }); if (g && g[2] && use.indexOf(g[2]) < 0) use.push(g[2]);
      return el('div', {}, el('small', {}, i ? '그다음' : '가장 배우고 싶어 한 것'), el('b', {}, t), el('p', { class: 'sub' }, g ? g[1] : '보고서의 사역 제안에서 함께 다룹니다.'));
    });
    use.forEach(function (k, i) { var a = APP[k]; line.push(i ? '와, ' : '', a[0], el('a', { href: a[2], target: '_blank', rel: 'noopener' }, a[1])); });
    return [el('h2', {}, '먼저 가르칠 것'), el('div', { class: 'nx' }, cards), use.length && el('p', { class: 'note help' }, line, '를 써 보셔도 좋습니다.')];
  }
  function draw() {
    var c = data[at], L = c.reports, r = L[0], e = err();
    show(data.length > 1 && el('div', { class: 'who', role: 'group', 'aria-label': '교회 고르기' }, data.map(function (x, i) { return el('button', { type: 'button', 'aria-pressed': String(i === at), onclick: function () { at = i; draw(); } }, x.name); })),
      el('h1', {}, c.name),
      r ? el('section', { class: 'now' }, cover(r, c.name), el('div', {}, el('h2', {}, title(r)), el('p', { class: 'sub' }, ym(r.sent) + '에 받았습니다.'), el('div', { class: 'acts' }, two(r, c.name, e)), e)) : el('p', { class: 'sub' }, '아직 받은 보고서가 없습니다.'),
      r && learn(r), r && compare(r, L),
      // 섬기는 사람에게 물은 보고서에만 교사 교육을 한 줄로 권한다(2027-01-01). 글은 리포트 쪽 맨 아래와 같게 둔다
      r && (r.product === 'all' || r.product === 'B') && el('p', { class: 'note help' }, '교사 교육이 필요하시면 ', el('a', { href: '/teacher-seminar/' }, '교사 세미나'), '도 있습니다.'),
      L.length > 1 && [el('h2', {}, '지난 리포트'), el('ul', { class: 'old' }, L.slice(1).map(function (x) { var e2 = err(); return el('li', {}, cover(x, c.name), el('b', {}, title(x)), el('p', { class: 'sub' }, ym(x.closed)), two(x, c.name, e2, 'lk'), e2); }))],
      el('div', { class: 'end' }, el('a', { class: 'lk', href: '../#s-ask' }, '다음 설문 의뢰하기'), btn('다른 담당자 초대', function () { invite(c); }, 'lk'), btn('보관함에서 나가기', function () { leave(c); }, 'lk'), btn('로그아웃', logout, 'lk')),
      r && el('p', { class: 'note' }, '보고서는 설문을 마감한 날부터 3년 동안 보관합니다.'),
      DEMO && el('p', { class: 'note' }, '교회와 숫자는 모두 지어낸 예시입니다.'));
  }

  // 창 ---------------------------------------------------------------------
  function pop(t) {
    var d = el('dialog', { 'aria-label': t }, el('h2', {}, t), [].slice.call(arguments, 1)); d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); return d;
  }
  function invite(c) {
    var e = err(), b = btn('초대 링크 만들기', function () {
      b.disabled = true; e.textContent = '';
      call('report_box_invite', { p_church: c.id }).then(function (r) {
        var u = location.origin + location.pathname + '#' + r.key, s = el('p', { class: 'note', role: 'status' });
        var share = btn(navigator.share ? '보내기' : '링크 복사', function () {
          if (navigator.share) return navigator.share({ text: c.name + ' 리포트 보관함\n' + u }).catch(function () { /* 그만둠 */ });
          navigator.clipboard.writeText(u).then(function () { s.textContent = '복사했습니다.'; }, function () { s.textContent = '위 주소를 길게 눌러 복사해 주세요.'; });
        });
        b.parentNode.replaceWith(el('div', {}, el('code', { class: 'url' }, u), el('div', { class: 'acts' }, share, btn('닫기', function () { d.close(); }, 'btn o')), s));
      }).catch(function (x) { b.disabled = false; e.textContent = x.message; });
    });
    var d = pop('다른 담당자 초대', el('p', { class: 'sub' }, '링크는 7일 안에 한 사람이 쓸 수 있습니다. 초대받은 분은 ' + c.name + '의 모든 보고서를 봅니다.'), e, el('div', { class: 'acts' }, b, btn('닫기', function () { d.close(); }, 'btn o')));
  }
  function leave(c) {
    var e = err(), b = btn('나가기', function () {
      b.disabled = true; call('report_box_leave', { p_church: c.id }).then(function () { d.close(); at = 0; return load(); }).catch(function (x) { b.disabled = false; e.textContent = x.message; });
    });
    var d = pop('보관함에서 나갈까요?', el('p', { class: 'sub' }, (c.people > 1 ? '' : '지금 이 보관함을 보는 사람은 한 명입니다. 담당자가 바뀌었다면 먼저 새 담당자를 초대해 주세요. ') + '나간 뒤에 다시 보려면 새 초대 링크가 필요합니다.'), e, el('div', { class: 'acts' }, b, btn('취소', function () { d.close(); }, 'btn o')));
  }

  // 둘러보기 ---------------------------------------------------------------
  function demo(fn) {
    var A = '교인 전체', B = '섬기는 사람', N = '새가족', put = function (m, L) { return L.map(function (x, i) { return { id: String(i), g: x[0], name: x[1], k: x[2], n: m[x[0]], big: true, q: 'x', low: !!x[3] }; }); };
    var one = { id: '1', product: 'all', audience: '', dept: '', closed: '2026-12-14', sent: '2026-12-18', pages: 27, box: { want: ['성경 전체의 줄거리 알기', '성경을 혼자 읽고 묵상하기'], nums: put({ '교인 전체': 120, '섬기는 사람': 40, '새가족': 32 }, [
      [A, '교회에 만족한 교인', 71], [A, '소통에 만족한 교인', 58, 1], [A, '교육 과정에 만족한 교인', 55, 1], [A, '고민을 이야기할 사람이 있는 교인', 74], [A, '한 주에 3일 이상 성경을 읽은 교인', 41], [A, '구원을 확신하는 교인', 86],
      [B, '계속 섬기고 싶은 사람', 20], [B, '맡은 일이 부담스러운 사람', 17], [B, '필요한 도움을 받는 사람', 22], [B, '맡은 일의 방법을 배운 사람', 19],
      [N, '소그룹에 들어간 새가족', 18], [N, '3명 이상과 인사하는 새가족', 21], [N, '교회가 편한 새가족', 20], [N, '아는 사람이 없어서 어려웠던 새가족', 11]]) } };
    var two_ = { id: '2', product: 'all', audience: '', dept: '', closed: '2025-12-12', sent: '2025-12-17', pages: 27, box: { want: [], nums: put({ '교인 전체': 109, '섬기는 사람': 38, '새가족': 31 }, [
      [A, '', 58], [A, '', 37, 1], [A, '', 43, 1], [A, '', 60], [A, '', 35], [A, '', 77], [B, '', 21], [B, '', 20], [B, '', 16], [B, '', 13], [N, '', 13], [N, '', 16], [N, '', 18], [N, '', 14]]) } };
    var three = { id: '3', product: 'dept', audience: 'youth', dept: '고등부', closed: '2025-06-08', sent: '2025-06-11', pages: 20, box: { want: [], nums: [] } };
    return Promise.resolve(fn === 'report_box_get' ? [{ id: 'd', name: '견본교회', people: 1, reports: [one, two_, three] }] : fn === 'report_box_invite' ? { key: '0123456789abcdef0123456789abcdef' } : {});
  }

  // 시작 -------------------------------------------------------------------
  function start() {
    var q = new URLSearchParams(location.search), h = location.hash.slice(1), code = q.get('code'), bad = q.get('error');
    if (/^[0-9a-f]{32}$/.test(h)) key(h);
    if (h || code || bad) history.replaceState(null, '', location.pathname + (DEMO ? '?demo' : ''));   // 링크의 글자와 로그인 표시를 주소에 남기지 않는다
    if (DEMO) return gate();
    sb = window.supabase.createClient(C.url, C.key, { auth: { flowType: 'pkce', detectSessionInUrl: false, persistSession: true, autoRefreshToken: true, storageKey: 'rp-box' } });
    if (bad) return gate(bad === 'access_denied' ? '로그인을 취소했습니다.' : '로그인을 마치지 못했습니다. 다시 눌러 주세요.');
    (code ? sb.auth.exchangeCodeForSession(code) : sb.auth.getSession()).then(function (r) { if (code && r.error) throw r.error; return r.data && r.data.session ? load() : gate(); })
      .catch(function () { gate('로그인을 마치지 못했습니다. 다시 눌러 주세요.'); });
  }
  addEventListener('hashchange', function () { if (/^#[0-9a-f]{32}$/.test(location.hash)) location.reload(); });
  start();
})();

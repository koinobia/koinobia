// 소식 목록(/news/)에 새로 올린 글을 바로 더해요. 목록 HTML은 하루에 한 번 만들어지기 때문에(tools/make-seo.js),
// 그사이에 운영자 사이트에서 올린 글은 여기서 서버를 읽어 맨 위에 붙이고, 내린 글은 감춰요. 글 모양 규칙은 blog.js에 있어요.
(function () {
  var D = document, box = D.querySelector('.list'), B = window.KoinobiaBlog;
  // 예전 주소(/news/#글이름)로 들어오면 그 글의 쪽으로 보내요
  function go() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (/^[\w-]+$/.test(id)) location.replace(D.querySelector('[data-id="' + id + '"]') ? '/news/' + id + '/' : '/news/read/#' + id);
  }
  if (location.hash.length > 1) go();
  window.addEventListener('hashchange', go);

  // 더 보기: 처음에 감춰 둔 글을 모두 보여요
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.more');
    if (!b) return;
    [].forEach.call(box.querySelectorAll('.nw[hidden]'), function (n) { n.hidden = false; });
    b.hidden = true;
  });

  function first(s) { var m = /^.{12,}?[.?!](?=\s|$)/.exec(s); return m ? m[0] : s; }
  function row(n) {
    var a = D.createElement('a'), c = B.cat(n), ps = B.pics(n).slice(0, 2);
    a.className = 'nw'; a.href = '/news/read/#' + n.id;
    a.setAttribute('data-id', n.id); a.setAttribute('data-c', c);
    [['small', c], ['b', n.title], ['span', first(String(n.summary || B.lead(n.body)).replace(/\*\*|[*_`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'))]].forEach(function (x) {
      var e = D.createElement(x[0]); e.textContent = x[1]; a.appendChild(e);
    });
    if (ps.length) {
      var t = D.createElement('i'); t.className = 'np'; a.appendChild(t);
      ps.forEach(function (p) {
        var i = D.createElement('img'); i.alt = '';
        // 두 장이 모두 세로로 길 때만 나란히 둬요(tools/make-small.py와 같은 규칙)
        i.onload = function () { if (i.naturalHeight <= i.naturalWidth * 1.15 && t.children[1]) t.children[1].remove(); };
        i.src = p; t.appendChild(i);
      });
    }
    return a;
  }
  if (box && B) B.watch(function (posts) {
    if (!posts.length) return;
    var on = {};
    posts.forEach(function (n) { on[n.id] = 1; });
    [].forEach.call(D.querySelectorAll('.feat[data-id], .nw[data-id]'), function (a) { if (!on[a.getAttribute('data-id')]) a.remove(); });
    // 날짜 있는 글은 최근 글이 위로 오게 거꾸로 하나씩 맨 앞에 붙여요
    posts.filter(function (n) { return !D.querySelector('[data-id="' + n.id + '"]'); })
      .sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')); })
      .forEach(function (n) { box.insertBefore(row(n), box.firstChild); });
  });
})();

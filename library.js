// 라이브러리 쪽의 움직임이에요: 목록에서 주제 고르기, 성경 통독 계산(글 bible-year)
(function () {
  var D = document, tp = D.getElementById('tp');
  if (tp) {
    var cards = [].slice.call(D.querySelectorAll('#gd .cd'));
    tp.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var c = b.textContent, all = c === '전체';
      [].forEach.call(tp.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      cards.forEach(function (a) { a.hidden = !all && a.getAttribute('data-c') !== c; });
      D.getElementById('gd').classList.toggle('pick', !all);
    });
  }

  var n = D.getElementById('n');
  if (n) {
    var su = D.getElementById('su'), y0 = new Date().getFullYear() + 1; // 다가오는 새해 첫날에 시작하는 것으로 계산해요
    var calc = function () {
      var per = +n.value, need = Math.ceil(1189 / per), d = new Date(y0, 0, 1), read = 0, days = 0;
      for (;;) {
        days++;
        if (!(su.checked && d.getDay() === 0)) read++;
        if (read >= need) break;
        d.setDate(d.getDate() + 1);
      }
      var h = '', year = new Date(y0, 1, 29).getMonth() === 1 ? 366 : 365;
      for (var i = 0; i < year; i++) h += '<rect x="' + i % 53 * 12 + '" y="' + Math.floor(i / 53) * 12 + '" width="9" height="9" rx="2" fill="' + (i < days ? '#fff' : '#3A4583') + '"/>';
      D.getElementById('o').textContent = per + '장';
      D.getElementById('yr').innerHTML = h;
      D.getElementById('res').textContent = y0 + '년 1월 1일에 시작하면 ' + (d.getFullYear() > y0 ? d.getFullYear() + '년 ' : '') + (d.getMonth() + 1) + '월 ' + d.getDate() + '일에 끝납니다.';
    };
    n.addEventListener('input', calc);
    su.addEventListener('change', calc);
    calc();
  }
})();

// 리포트 영상 틀기. 클라우드플레어가 파일을 조금씩 나눠 주지 않아서 아이폰 사파리는 주소를 바로 넣으면 영상을 틀지 못해요.
// 그래서 재생 단추를 누르면 파일을 모두 받은 뒤에 틀어요(2~3MB). 자바스크립트가 꺼져 있으면 브라우저의 재생 막대가 나와요
document.querySelectorAll('.flm video').forEach(function (v) {
  var box = v.parentNode, src = v.querySelector('source').getAttribute('src'), b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-label', v.getAttribute('aria-label') + ' 재생'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.200v13.600L19 12z" fill="currentColor"/></svg>';
  v.controls = false; box.appendChild(b);
  b.onclick = function () {
    b.disabled = true; b.className = 'on';
    fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (f) { v.src = URL.createObjectURL(f.type === 'video/mp4' ? f : new Blob([f], { type: 'video/mp4' })); }, function () { v.src = src; }).then(function () {
      b.remove(); v.controls = true; var p = v.play(); if (p) p.catch(function () {});      // 저절로 틀지 못하게 막힌 기기에서는 재생 막대를 누르면 돼요
    });
  };
});

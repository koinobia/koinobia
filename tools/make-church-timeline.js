#!/usr/bin/env node
// 「한 교회의 길」 다섯 권의 연표를 지도와 함께 보여 주는 쪽(/books/church-path/timeline/)과 엑셀 표를 만들어요(2026-12-08).
//   node tools/make-church-timeline.js           쪽·스크립트·지도·CSV를 만들어요
//   node tools/make-church-timeline.js --check   저장소의 결과가 낡았는지만 봐요
// 자료: tools/church-timeline/events.psv (사건 224건. 연대와 사건은 교재 원고의 "기준표 ①"을 따라요. 곳과 좌표는 사건마다 대표하는 한 곳)
// 지도: tools/church-timeline/maps.json (make-maps.js가 만든 땅 모양. Natural Earth, 퍼블릭 도메인)
// 새 사건을 더하려면 events.psv에 한 줄을 더하고 이 도구를 다시 돌린 뒤 make-seo.js도 돌려요.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIR = path.join(__dirname, 'church-timeline');
const ORIGIN = 'https://koinobia.com';
const MARK = '<!-- 이 파일은 tools/make-church-timeline.js가 만들어요. 손으로 고치지 말고 도구를 다시 돌려요. -->';

const CATS = [
  { id: 'council', name: '공의회와 회의' }, { id: 'conflict', name: '박해와 전쟁' }, { id: 'mission', name: '선교와 확산' },
  { id: 'politics', name: '정치와 제도' }, { id: 'writing', name: '글과 고백' }, { id: 'renewal', name: '갱신과 사람' }
];
const CATNAME = {}; CATS.forEach(c => { CATNAME[c.id] = c.name; });
// 권마다: 짧은 이름, 연대 띠가 덮는 해(dom), 눈금 간격, 쓰는 지도. dom 뒤의 사건(1965년, 2001년)은 띠 오른쪽 "훨씬 뒤" 자리에 놓여요
const VOLS = {
  1: { short: '첫 천 년', title: '첫 천 년, 한 교회', range: '30–1054', dom: [30, 1054], tick: 100, map: 'west' },
  2: { short: '중세', title: '두 갈래 길, 중세 교회 이야기', range: '1054–1517', dom: [860, 1517], tick: 100, map: 'west' },
  3: { short: '종교개혁', title: '여러 갈래의 길, 종교개혁의 시대', range: '1517–1750', dom: [1510, 1750], tick: 50, map: 'atlantic' },
  4: { short: '오늘의 교회', title: '다양한 스펙트럼, 오늘날의 교회', range: '325–2010', dom: [300, 2010], tick: 200, map: 'world' },
  5: { short: '한국 교회', title: '이 땅에서 걸어온 길, 한국 교회 이야기', range: '1784–1984', dom: [1780, 1984], tick: 20, map: 'east' }
};

// ── 자료 읽기 ──
const maps = JSON.parse(fs.readFileSync(path.join(DIR, 'maps.json'), 'utf8'));
function project(m, lon, lat) {
  const [x0, x1] = m.lon, [y0, y1] = m.lat, merc = m.kind === 'merc';
  const fy = merc ? (v => Math.log(Math.tan(Math.PI / 4 + (v * Math.PI / 180) / 2))) : (v => v * Math.PI / 180);
  const sx = m.w / ((x1 - x0) * Math.PI / 180);
  const x = (lon - x0) * Math.PI / 180 * sx, y = (fy(y1) - fy(lat)) * sx;
  return (x < 0 || x > m.w || y < 0 || y > m.h) ? null : [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
}
const EV = fs.readFileSync(path.join(DIR, 'events.psv'), 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => {
  const p = l.split('|');
  const e = { vol: +p[0], t: p[1], id: p[0] + p[1], y0: +p[2], y1: +p[3], title: p[4], cat: p[5], place: p[6], lat: p[7], lon: p[8], when: p[9], les: p[10] };
  if (!CATNAME[e.cat]) throw new Error('갈래를 몰라요: ' + l);
  if (e.lat !== '' && e.lat != null) { const m = maps[VOLS[e.vol].map]; e.xy = project(m, +e.lon, +e.lat); if (!e.xy) throw new Error('지도 밖이에요: ' + l); }
  return e;
});
const ids = new Set(); EV.forEach(e => { if (ids.has(e.id)) throw new Error('번호가 겹쳐요: ' + e.id); ids.add(e.id); });
const lessonText = e => e.les === '모두' ? '4권 전체' : e.vol + '권 ' + e.les.split(',').join('·') + '과';

// ── 도우미 ──
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ldJson = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const csvCell = v => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const csv = '﻿' + [['권', '번호', '연대', '사건', '갈래', '대표 곳', '위도', '경도', '교재']]
  .concat(EV.map(e => [e.vol, e.t, e.when, e.title, CATNAME[e.cat], e.place, e.lat, e.lon, lessonText(e)]))
  .map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';

// ── 웹 쪽 ──
const idx = fs.readFileSync(path.join(ROOT, 'books/index.html'), 'utf8');
const pick = re => { const m = re.exec(idx); if (!m) throw new Error('books/index.html에서 못 찾았어요: ' + re); return m[0]; };
const HEAD_LINKS = [
  /<link rel="icon" href="\/icons\/favicon\.svg"[^>]*>/, /<link rel="icon" href="\/icons\/favicon-32\.png"[^>]*>/,
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">/, /<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/,
  /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, /<link rel="stylesheet" href="\/page\.css[^>]*>/,
  /<link rel="stylesheet" href="\/tabs\.css[^>]*>/, /<link rel="stylesheet" href="\/books\.css[^>]*>/
].map(pick).join('\n');
const SCRIPTS = [/<script src="\/site\.js[^>]*><\/script>/, /<script src="\/tabs\.js[^>]*><\/script>/].map(pick).join('\n');

const clientJs = fs.readFileSync(path.join(DIR, 'client.js'), 'utf8');
const clientCss = fs.readFileSync(path.join(DIR, 'client.css'), 'utf8');
// 쪽 옆 파일이 바뀌면 주소 뒤 번호가 바뀌어 휴대폰에 옛 파일이 남지 않아요
const ver = s => require('crypto').createHash('md5').update(s).digest('hex').slice(0, 8);

const url = ORIGIN + '/books/church-path/timeline/';
const title = '교회사 연표와 지도: 한 교회의 길 · 코이노비아';
const desc = '오순절부터 오늘의 한국 교회까지, 「한 교회의 길」 다섯 권에 나오는 사건 ' + EV.length + '건을 갈래별 연대 띠와 지도에 놓았습니다. 연도를 끌면 사건이 쌓이는 모습을 볼 수 있고, 엑셀 표를 내려받을 수 있습니다.';

const data = {
  cats: CATS,
  vols: Object.fromEntries(Object.entries(VOLS).map(([k, v]) => [k, { short: v.short, dom: v.dom, tick: v.tick, map: v.map, mw: maps[v.map].w }])),
  ev: EV.map(e => [e.id, e.vol, e.y0, e.y1, e.title, e.cat, e.place, e.xy ? e.xy[0] : null, e.xy ? e.xy[1] : null, e.when, e.les])
};

function volTable(v) {
  const rows = EV.filter(e => e.vol === v).sort((a, b) => a.y0 - b.y0 || a.t.localeCompare(b.t));
  return '<section class="ct-sec' + (v === 1 ? ' on' : '') + '" data-vol="' + v + '" id="v' + v + '">\n' +
    '        <h2>' + v + '권 · ' + esc(VOLS[v].title) + ' <span class="ct-n">(' + rows.length + '건)</span></h2>\n' +
    '        <div class="cc-wrap"><table class="cc"><thead><tr><th scope="col">연대</th><th scope="col">사건</th><th scope="col">대표 곳</th><th scope="col">갈래</th><th scope="col">교재</th></tr></thead><tbody>' +
    rows.map(e => '<tr><th scope="row">' + esc(e.when) + '</th><td>' + esc(e.title) + '</td><td>' + (e.place ? esc(e.place) : '<span class="cc-none">—</span>') + '</td><td>' + esc(CATNAME[e.cat]) + '</td><td>' + esc(e.vol === 4 && e.les === '모두' ? '전체' : e.les.split(',').join('·') + '과') + '</td></tr>').join('') +
    '</tbody></table></div>\n' +
    '        <p class="ct-src"><a href="/books/church-path-' + v + '/">「' + esc(VOLS[v].title) + '」 소개로 가기</a></p>\n      </section>';
}

const ld = [{
  '@context': 'https://schema.org', '@type': 'Article', headline: '교회사 연표와 지도', description: desc, inLanguage: 'ko', url: url, mainEntityOfPage: url,
  publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' },
  hasPart: Object.keys(VOLS).map(k => ({ '@type': 'Book', name: VOLS[k].title, url: ORIGIN + '/books/church-path-' + k + '/' })),
  associatedMedia: [{ '@type': 'MediaObject', name: '교회사 연표(CSV)', contentUrl: ORIGIN + '/books/files/church-timeline.csv', encodingFormat: 'text/csv' }]
}, {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: '공방', item: ORIGIN + '/books/' },
    { '@type': 'ListItem', position: 3, name: '교회사 연표와 지도', item: url }
  ]
}];

const html = '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>' + esc(title) + '</title>\n' +
  '<meta name="description" content="' + esc(desc) + '">\n<meta name="theme-color" content="#F4EFE4">\n<meta property="og:type" content="article">\n' +
  '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:image" content="' + ORIGIN + '/books/covers/share/church-path-1.jpg">\n' +
  '<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' + HEAD_LINKS + '\n' +
  '<link rel="stylesheet" href="timeline.css?v=' + ver(clientCss) + '">\n' + ld.map(ldJson).join('\n') + '\n</head>\n' +
  '<body data-tab="books">\n<header class="nav gut">\n  <div class="nav-in box">\n    <a class="brand" href="/" id="brand" aria-label="코이노비아 홈"></a>\n' +
  '    <nav class="toplinks" id="toplinks" aria-label="메뉴"></nav>\n  </div>\n</header>\n<main class="gut">\n  <div class="box bk-detail">\n' +
  '    <a class="bk-back" href="/books/church-path-1/">← 「한 교회의 길」 1권 소개</a>\n' +
  '    <article class="card prose pv fc cc-page ct-page">\n      <p class="eyebrow">한 교회의 길</p>\n      <h1 class="pv-title">교회사 연표와 지도</h1>\n' +
  '      <p class="pv-intro">다섯 권에 나오는 사건 ' + EV.length + '건을 때와 곳에 놓았어요.</p>\n' +
  '      <p class="fc-dl"><a class="btn" href="/books/files/church-timeline.csv" download>엑셀로 받기</a></p>\n' +
  '      <div class="ct-app" id="ct-app"><p class="ct-hint">연표는 아래 표에서 볼 수 있어요.</p></div>\n' +
  '      ' + Object.keys(VOLS).map(k => volTable(+k)).join('\n      ') + '\n' +
  '      <script type="application/json" id="ct-data">' + JSON.stringify(data).replace(/</g, '\\u003c') + '</script>\n' +
  '    </article>\n    <p class="fc-back"><a class="btn btn-ghost" href="/books/church-path-1/">책 소개로 가기</a></p>\n  </div>\n</main>\n' +
  '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
  SCRIPTS + '\n<script src="timeline.js?v=' + ver(clientJs) + '" defer></script>\n</body>\n</html>\n';

const OUT = path.join(ROOT, 'books/church-path/timeline');
const targets = [
  [path.join(OUT, 'index.html'), html], [path.join(OUT, 'timeline.js'), clientJs], [path.join(OUT, 'timeline.css'), clientCss],
  [path.join(ROOT, 'books/files/church-timeline.csv'), csv]
].concat(Object.keys(maps).map(k => [path.join(OUT, 'map-' + k + '.json'), JSON.stringify({ w: maps[k].w, h: maps[k].h, d: maps[k].d })]));

if (process.argv.includes('--check')) {
  const bad = targets.filter(([p, s]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s);
  if (bad.length) { console.error('낡았어요(node tools/make-church-timeline.js 를 다시 돌려요):', bad.map(b => path.relative(ROOT, b[0])).join(', ')); process.exit(1); }
  console.log('모두 최신이에요.');
} else {
  targets.forEach(([p, s]) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); });
  console.log('사건 ' + EV.length + '건. 만든 것:', targets.map(([p]) => path.relative(ROOT, p)).join(', '));
}

#!/usr/bin/env node
// 『자본』 용어집(웹 쪽, 움직이는 그림 여섯 장, 엑셀 표)을 만들어요(2026-12-08).
//   node tools/make-capital-glossary.js          웹 쪽·CSS·JS·CSV를 만들어요
//   node tools/make-capital-glossary.js --check  저장소의 결과가 낡았는지만 봐요
// 낱말과 풀이는 tools/capital-glossary/terms.psv(권|편|용어|독일어|영어|풀이|그림|강의)에 있어요. 권과 편은 『자본』의 권과 편(독일어판), 강의는 「그리스도인을 위한 『자본』 강의」에서 다루는 권과 장이에요.
// 낱말과 번역어는 강의 원고의 찾아보기 표시([낱말]{.idx term="낱말(독일어)"})를 따라요. 책 표기가 바뀌면 이 파일부터 고쳐요.
// 그림 A~F의 글은 아래 FIGS에 있어요. 그림 C·D·E의 움직임은 tools/capital-glossary/client.js가 맡아요.
// 쪽은 『자본』 강의 1·2권이 함께 써요: /books/capital-1/glossary/
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIR = path.join(__dirname, 'capital-glossary');
const OUT = path.join(ROOT, 'books/capital-1/glossary');
const ORIGIN = 'https://koinobia.com';
const URL_PATH = '/books/capital-1/glossary/';
const MARK = '<!-- 이 파일은 tools/make-capital-glossary.js가 만들어요. 손으로 고치지 말고 도구를 다시 돌려요. -->';
const CSS = fs.readFileSync(path.join(DIR, 'client.css'), 'utf8');
const JS = fs.readFileSync(path.join(DIR, 'client.js'), 'utf8');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ldJson = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const csvCell = v => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const toCsv = rows => '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
const ver = s => require('crypto').createHash('md5').update(s).digest('hex').slice(0, 8);

const lines = fs.readFileSync(path.join(DIR, 'terms.psv'), 'utf8').split('\n').filter(Boolean).slice(1);
const T = lines.map(l => { const c = l.split('|'); if (c.length !== 8) throw new Error('칸 수가 달라요: ' + l); return { v: c[0], bu: c[1], name: c[2], de: c[3], en: c[4], def: c[5], fig: c[6], lec: c[7] }; });

const VOL = { 1: ['1권', '상품에서 시초 축적까지'], 2: ['2권', '자본의 순환과 회전, 사회 전체의 재생산'], 3: ['3권', '이윤과 이자, 지대, 삼위일체 정식'] };
const FIGS = {
  A: ['상품은 두 얼굴을 가진다', '쓸모(사용가치)와 바뀌는 비율(가치)은 노동의 두 얼굴에서 나온다고 마르크스는 봅니다.'],
  B: ['돈이 도는 두 가지 길', '쓰려고 팔고 사는 길과, 불어나려고 사고파는 길은 끝나는 곳이 다릅니다.'],
  C: ['노동일을 막대로 보기', '잉여노동을 늘리는 길은 두 가지입니다. 막대를 움직여 보세요.'],
  D: ['기계가 늘면 이윤율은 어떻게 될까', '잉여가치율이 그대로여도 불변자본의 몫이 커지면 이윤율은 내려갑니다. 이 경향이 맞는지는 지금도 논쟁합니다.'],
  E: ['자본의 순환과 회전', '돈이 생산을 거쳐 더 큰 돈으로 돌아오는 한 바퀴, 그리고 그 바퀴를 얼마나 빨리 도는가.'],
  F: ['잉여가치가 나뉘어 가는 길', '3권에서 하나의 잉여가치는 기업가 수익, 이자, 지대로 갈라집니다. 숫자는 이해를 돕는 예시입니다.']
};

const node = (b, s, cls) => '<div class="gl-node' + (cls ? ' ' + cls : '') + '"><b>' + b + '</b>' + (s || '') + '</div>';
const arrow = '<span class="gl-arrow" aria-hidden="true">→</span>';
const lbl = (cls, name, val) => '<li><i class="gl-sw ' + cls + '"></i>' + name + (val == null ? '' : '<b>' + val + '</b>') + '</li>';
const slider = (label, name, min, max, step, val, vcls, unit) =>
  '<label>' + label + '<b class="' + vcls + '">' + val + (unit || '') + '</b><input type="range" name="' + name + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></label>';

function figA() {
  return '<div class="gl-a"><div class="gl-a-top">상품<b>저고리 한 벌 = 아마포 20엘레</b></div>' +
    '<div class="gl-a-cols"><div class="gl-a-col"><h4>사용가치</h4><p>몸을 가려 준다. 쓸모는 쓰는 사람에게 있다.</p></div>' +
    '<div class="gl-a-col"><h4>가치</h4><p>아마포 20엘레와 바뀐다. 이 비율이 교환가치다.</p></div></div>' +
    '<div class="gl-a-cols gl-a-up"><div><b>구체노동</b>재단과 바느질처럼 쓸모를 만드는 노동</div><div><b>추상노동</b>사회적으로 필요한 노동시간으로 재는 노동</div></div></div>';
}
function figB() {
  return '<div class="gl-b"><div class="gl-b-row"><h4>W-G-W<span>쓸모를 얻으려고 팔고 삼</span></h4><div class="gl-flow">' +
    node('상품 W', '내가 만든 아마포') + arrow + node('돈 G', '100') + arrow + node('상품 W', '필요한 저고리') + '</div></div>' +
    '<div class="gl-b-row"><h4>G-W-G′<span>불어나려고 사고팖</span></h4><div class="gl-flow">' +
    node('돈 G', '100') + arrow + node('상품 W', '원료와 노동력') + arrow + node('돈 G′', '120<br><span class="gl-plus">+20 잉여가치</span>', 'hot') + '</div></div></div>';
}
function figC() {
  return '<div id="gl-day"><div class="gl-presets"><button type="button" data-d="12" data-n="6" aria-pressed="true">처음 상태</button>' +
    '<button type="button" data-d="15" data-n="6" aria-pressed="false">노동일을 늘리면</button><button type="button" data-d="12" data-n="4" aria-pressed="false">생산력을 높이면</button></div>' +
    '<div class="gl-bar" role="img" aria-label="노동일 12시간: 필요노동 6시간, 잉여노동 6시간" style="width:75%"><span class="gl-seg v" style="flex-grow:6"></span><span class="gl-seg s" style="flex-grow:6"></span></div>' +
    '<div class="gl-axis" aria-hidden="true"></div>' +
    '<ul class="gl-lbls">' + lbl('v', '필요노동', '<span class="lv">6시간</span>').replace('<b><span', '<b><span') + lbl('s', '잉여노동', '<span class="ls">6시간</span>') + '</ul>' +
    '<div class="gl-ctl">' + slider('노동일', 'd', 6, 16, 1, 12, 'dv') + slider('필요노동', 'n', 2, 8, 1, 6, 'nv') + '</div>' +
    '<p class="gl-out" aria-live="polite">잉여가치율 s/v = 잉여노동 6 ÷ 필요노동 6 = <b>100%</b></p><p class="gl-note" aria-live="polite"></p></div>';
}
function figD() {
  return '<div id="gl-prof"><div class="gl-bar" style="margin-bottom:2px"><span class="gl-seg c" style="flex-grow:80"></span><span class="gl-seg v" style="flex-grow:20"></span></div>' +
    '<ul class="gl-lbls">' + lbl('c', '불변자본 c', '<span class="lc">80</span>') + lbl('v', '가변자본 v', '<span class="lvv">20</span>') + '<li>투자한 자본 합계<b>100</b></li></ul>' +
    '<div class="gl-bar" style="margin-top:12px"><span class="gl-seg s" style="width:20%"></span></div>' +
    '<ul class="gl-lbls">' + lbl('s', '잉여가치 s', '<span class="lss">20</span>') + '</ul>' +
    '<div class="gl-ctl">' + slider('유기적 구성 c/v', 'q', 0.5, 9, 0.5, 4, 'qv') + slider('잉여가치율 s/v', 'e', 50, 150, 10, 100, 'ev', '%') + '</div>' +
    '<p class="gl-out" aria-live="polite">이윤율 s/(c+v) = 20 ÷ 100 = <b>20%</b></p>' +
    '<svg class="gl-chart" viewBox="0 0 340 190" role="img" aria-label="유기적 구성과 이윤율의 관계를 보여 주는 곡선"></svg></div>';
}
function figE() {
  return '<div class="gl-e-flow">' + node('화폐자본 G', '<small>돈으로 생산수단과 노동력을 산다</small>') + arrow + node('생산자본 P', '<small>생산이 이루어지고 가치가 불어난다</small>') + arrow + node('상품자본 W′', '<small>불어난 상품을 판다</small>') + arrow + node('화폐자본 G′', '<small>처음보다 큰 돈으로 돌아온다</small>', 'hot') + '</div>' +
    '<p class="gl-back" aria-hidden="true">G′에서 다시 시작해 한 바퀴를 되풀이한다</p>' +
    '<h4 class="gl-sub">세 가지 순환 형태</h4><div class="cc-wrap gl-e-forms"><table class="cc"><thead><tr><th scope="col">형태</th><th scope="col">출발점</th><th scope="col">눈여겨보는 것</th></tr></thead><tbody>' +
    '<tr><th scope="row">화폐자본의 순환</th><td>G … G′</td><td>돈이 불어나는 것이 목적인 모습</td></tr>' +
    '<tr><th scope="row">생산자본의 순환</th><td>P … P</td><td>생산이 끊기지 않고 되풀이되는 모습</td></tr>' +
    '<tr><th scope="row">상품자본의 순환</th><td>W′ … W′</td><td>이미 불어난 상품에서 출발해 사회 전체의 흐름으로 이어지는 모습</td></tr></tbody></table></div>' +
    '<h4 class="gl-sub">얼마나 빨리 도는가</h4><div id="gl-turn"><div class="gl-bar" role="img" aria-label="한 바퀴 3개월이면 연간 잉여가치율 400%" style="width:33%"><span class="gl-seg s" style="flex:1"></span></div>' +
    '<ul class="gl-lbls"><li><i class="gl-sw s"></i>연간 잉여가치율<b class="tl">400%</b></li></ul>' +
    '<div class="gl-ctl">' + slider('한 바퀴에 걸리는 시간', 'm', 1, 12, 1, 3, 'mv', '개월') + '</div>' +
    '<p class="gl-out" aria-live="polite">1년에 12 ÷ 3 = 4바퀴 → 연간 잉여가치율 100% × 4 = <b>400%</b></p>' +
    '<p class="gl-note">한 바퀴의 잉여가치율을 100%로 놓았습니다.</p></div>';
}
function figF() {
  return '<ul class="gl-lbls" style="margin:0 0 .4em">' + lbl('c', '불변자본', 400) + lbl('v', '가변자본', 100) + lbl('s', '잉여가치', 100) + '</ul>' +
    '<div class="gl-bar" role="img" aria-label="상품 가치 600: 불변자본 400, 가변자본 100, 잉여가치 100"><span class="gl-seg c" style="flex-grow:400"></span><span class="gl-seg v" style="flex-grow:100"></span><span class="gl-seg s" style="flex-grow:100"></span></div>' +
    '<p class="gl-back" style="text-align:left;margin-top:.6em">비용가격 500 = c + v, 상품 가치 600 = 비용가격 + 잉여가치 100</p>' +
    '<p class="gl-sub" style="margin-top:1em">잉여가치 100이 이렇게 나뉘어 간다(예시)</p>' +
    '<div class="gl-bar" role="img" aria-label="잉여가치 100이 이자 30, 기업가 수익과 상업이윤 50, 지대 20으로 나뉨"><span class="gl-seg i" style="flex-grow:30"></span><span class="gl-seg p" style="flex-grow:50"></span><span class="gl-seg r" style="flex-grow:20"></span></div>' +
    '<ul class="gl-lbls">' + lbl('i', '이자', 30) + lbl('p', '기업가 수익과 상업이윤', 50) + lbl('r', '지대', 20) + '</ul>';
}
const FIG_BODY = { A: figA, B: figB, C: figC, D: figD, E: figE, F: figF };

function figures() {
  return '<div class="gl-figs">' + Object.keys(FIGS).map(k =>
    '<section class="gl-fig" id="fig-' + k.toLowerCase() + '"><h3><span class="gl-fn">' + k + '</span>' + esc(FIGS[k][0]) + '</h3><p class="gl-cap">' + esc(FIGS[k][1]) + '</p><div class="gl-body">' + FIG_BODY[k]() + '</div></section>').join('\n      ') + '</div>';
}
function terms() {
  const parts = [];
  [1, 2, 3].forEach(v => {
    const rows = T.filter(t => +t.v === v);
    parts.push('<div class="gl-grp"><h3 class="gl-sub" style="font-size:1.05rem">' + VOL[v][0] + ' <span style="font-weight:400;color:var(--ink-2)">' + esc(VOL[v][1]) + '</span></h3><div class="cc-wrap"><table class="cc gl-t"><thead><tr><th scope="col">낱말</th><th scope="col">풀이</th><th scope="col">어디서</th><th scope="col">그림</th></tr></thead><tbody>' +
      rows.map(t => '<tr data-v="' + v + '"><th scope="row">' + esc(t.name) + '<small>' + esc(t.de) + ' · ' + esc(t.en) + '</small></th><td>' + esc(t.def) + '</td><td class="pt">『자본』 ' + v + '권 ' + esc(t.bu) + (t.lec ? '<small>강의 ' + esc(t.lec) + '</small>' : '') + '</td><td class="fg">' +
        (t.fig ? '<a class="gl-ref" href="#fig-' + t.fig.toLowerCase() + '">' + t.fig + '</a>' : '') + '</td></tr>').join('') + '</tbody></table></div></div>');
  });
  return parts.join('\n      ');
}
function csv() {
  const rows = [['낱말', '독일어', '영어', '풀이', '『자본』 권', '『자본』 편', '관련 그림', '강의에서 다루는 곳']];
  T.forEach(t => rows.push([t.name, t.de, t.en, t.def, t.v + '권', t.bu, t.fig, t.lec]));
  return toCsv(rows);
}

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

const TITLE = '『자본』 용어집';
const DESC = '마르크스의 『자본』에 나오는 낱말 ' + T.length + '개를 한 줄씩 풀고, 사용가치와 가치, 노동일, 이윤율, 자본의 순환과 회전, 잉여가치가 나뉘는 길을 움직이는 그림으로 보여 주는 용어집입니다. 엑셀 표로도 받을 수 있습니다.';

function pageHtml() {
  const url = ORIGIN + URL_PATH;
  const title = TITLE + ' · 코이노비아';
  const ld = [{
    '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: TITLE, description: DESC, inLanguage: 'ko', url: url,
    publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' },
    hasPart: [{ '@type': 'Book', name: '그리스도인을 위한 『자본』 강의 1', url: ORIGIN + '/books/capital-1/' }, { '@type': 'Book', name: '그리스도인을 위한 『자본』 강의 2', url: ORIGIN + '/books/capital-2/' }],
    hasDefinedTerm: T.map(t => ({ '@type': 'DefinedTerm', name: t.name, alternateName: [t.de, t.en], description: t.def, inDefinedTermSet: url }))
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: '공방', item: ORIGIN + '/books/' },
      { '@type': 'ListItem', position: 3, name: '『자본』 강의', item: ORIGIN + '/books/capital-1/' }, { '@type': 'ListItem', position: 4, name: TITLE, item: url }
    ]
  }];
  return '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(DESC) + '">\n<meta name="theme-color" content="#F4EFE4">\n<meta property="og:type" content="article">\n' +
    '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(DESC) + '">\n<meta property="og:image" content="' + ORIGIN + '/books/covers/share/capital-1.jpg">\n' +
    '<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' + HEAD_LINKS + '\n' +
    '<link rel="stylesheet" href="/books/capital-1/glossary/glossary.css?v=' + ver(CSS) + '">\n' + ld.map(ldJson).join('\n') + '\n</head>\n' +
    '<body data-tab="books">\n<header class="nav gut">\n  <div class="nav-in box">\n    <a class="brand" href="/" id="brand" aria-label="코이노비아 홈"></a>\n' +
    '    <nav class="toplinks" id="toplinks" aria-label="메뉴"></nav>\n  </div>\n</header>\n<main class="gut">\n  <div class="box bk-detail">\n' +
    '    <a class="bk-back" href="/books/capital-1/">← 『자본』 강의 1 소개</a>\n' +
    '    <article class="card prose pv fc cc-page gl-page">\n      <p class="eyebrow">그리스도인을 위한 『자본』 강의</p>\n      <h1 class="pv-title">' + esc(TITLE) + '</h1>\n' +
    '      <p class="pv-intro">낱말 ' + T.length + '개를 한 줄씩 풀고, 핵심 개념은 그림으로 보여 줍니다.</p>\n' +
    '      <p class="fc-dl"><a class="btn" href="#gl-find">낱말 찾기</a><a class="btn btn-ghost" href="/books/files/capital-glossary.csv" download>엑셀로 받기</a></p>\n' +
    '      <h2 class="cc-h">그림으로 보기</h2>\n      ' + figures() + '\n' +
    '      <h2 class="cc-h" id="gl-find-h">낱말 찾기</h2>\n' +
    '      <div class="gl-find" id="gl-find"><input type="search" placeholder="낱말이나 풀이에서 찾기" aria-label="낱말 찾기" autocomplete="off">' +
    '<button type="button" data-v="0" aria-pressed="true">전체</button><button type="button" data-v="1" aria-pressed="false">1권</button><button type="button" data-v="2" aria-pressed="false">2권</button><button type="button" data-v="3" aria-pressed="false">3권</button></div>\n' +
    '      <p class="gl-count" id="gl-count" aria-live="polite">' + T.length + '개 낱말</p>\n      <p class="gl-empty" id="gl-empty" hidden>찾는 낱말이 없습니다.</p>\n' +
    '      ' + terms() + '\n' +
    '    </article>\n    <p class="fc-back"><a class="btn btn-ghost" href="/books/capital-1/">강의 1 소개</a> <a class="btn btn-ghost" href="/books/capital-2/">강의 2 소개</a></p>\n  </div>\n</main>\n' +
    '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
    SCRIPTS + '\n<script src="/books/capital-1/glossary/glossary.js?v=' + ver(JS) + '" defer></script>\n</body>\n</html>\n';
}

const targets = [
  [path.join(OUT, 'index.html'), pageHtml()], [path.join(OUT, 'glossary.css'), CSS], [path.join(OUT, 'glossary.js'), JS],
  [path.join(ROOT, 'books/files/capital-glossary.csv'), csv()]
];
const args = process.argv.slice(2);
if (args.includes('--check')) {
  const bad = targets.filter(([p, s]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s);
  if (bad.length) { console.error('낡았어요(node tools/make-capital-glossary.js 를 다시 돌려요):', bad.map(b => path.relative(ROOT, b[0])).join(', ')); process.exit(1); }
  console.log('모두 최신이에요.');
} else {
  targets.forEach(([p, s]) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); });
  console.log('만든 것:', targets.map(([p]) => path.relative(ROOT, p)).join(', '));
}

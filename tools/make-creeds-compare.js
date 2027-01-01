#!/usr/bin/env node
// 「4대 신경」 비교표를 만드는 도구예요(2026-12-08).
// 네 글(사도신경, 니케아-콘스탄티노플 신경, 칼케돈 신앙정의, 아타나시우스 신경)을 나란히 놓은 표를 만들어요.
//   books/creeds/compare/index.html  웹 비교표(검색 로봇과 AI도 읽어요)
//   books/files/creeds-compare.csv   엑셀·구글 시트에서 여는 표
//   books/files/creeds-compare.pdf   A4 가로 인쇄본(--pdf를 줄 때만 만들어요, Playwright가 필요해요)
//
// 쓰는 법(저장소 맨 위에서):
//   node tools/make-creeds-compare.js          웹 쪽과 CSV를 만들어요
//   node tools/make-creeds-compare.js --pdf    인쇄본 PDF도 다시 만들어요(NODE_PATH에 playwright가 있어야 해요)
//   node tools/make-creeds-compare.js --check  파일이 지금 내용과 같은지만 확인해요(PDF는 보지 않아요)
// 표의 글을 고치려면 아래 DATA를 고치고 다시 돌려요. 돌린 뒤 `node tools/make-seo.js`도 돌려요.
//
// 글의 기준: gbs 저장소 `docs/basic-books/creeds.md`의 「네 신경 기준표」와 5·6과의 표, 3과의 표예요.
// 신경 문장은 싣지 않아요. 한국 교회에서 쓰는 번역 문장도, 영어 번역 문장도 옮기지 않고 요지만 우리 말로 적어요
// (책의 규칙이고 번역본 저작권 때문이에요). 예배에서 함께 고백하는 문장은 교회가 쓰는 것을 쓰면 돼요.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://koinobia.com';
const MARK = '<!-- creeds-compare:generated -->';
const NAMES = ['사도신경', '니케아-콘스탄티노플 신경', '칼케돈 신앙정의', '아타나시우스 신경'];

// ── 글 ──
// 한눈에: 네 글의 생긴 때와 곳, 계기, 핵심 고백, 개혁교회 문서 속 자리
const GLANCE = [
  ['생긴 때와 곳',
    '뿌리는 2세기 로마 교회의 세례 신경이고, 지금 모양은 8세기 서방 교회에서 이루어졌다',
    '325년 니케아 공의회에서 처음 나오고, 381년 콘스탄티노플 공의회와 이어진 본이 지금 교회가 읽는 글이다',
    '451년 칼케돈 공의회',
    '5~6세기 서방 교회(갈리아). 지은이는 아타나시우스가 아니다'],
  ['계기',
    '세례받는 사람이 세 물음에 대답하던 일',
    '아들은 피조물인가(325), 성령도 하나님이신가(381)',
    '그리스도의 위격을 둘러싼 논쟁(아폴리나리우스, 네스토리우스, 에우티케스)',
    '삼위일체와 성육신 교육의 요약'],
  ['핵심 고백',
    '아버지와 아들과 성령, 그리고 교회와 마지막 소망',
    '아들은 아버지와 같은 본질이시고, 성령은 주님이시며 아버지·아들과 함께 경배받으신다',
    '한 분 그리스도께서 온전한 하나님이시며 온전한 사람이시고, 두 본성은 섞이지도 나뉘지도 않는다',
    '삼위일체와 그리스도 한 분'],
  ['개혁교회 문서 속 자리',
    '하이델베르크 요리문답 23~58문이 이 신경을 풀이하고, 벨직 신앙고백 9조가 받는다',
    '웨스트민스터 신앙고백 2장 3절, 8장, 소요리문답 6문, 벨직 신앙고백 9조',
    '웨스트민스터 신앙고백 8장 2절, 소요리문답 21문',
    '벨직 신앙고백 9조가 받는다'],
  ['성격', '신경(고백의 글)', '신경(고백의 글)', '신앙정의(공의회의 결정문). 신경은 아니다', '신경(고백의 글)'],
  ['책에서 읽는 과', '2~3과', '4~5과', '6과', '7과']
];

// 무엇을 말하나: 항목마다 네 글이 하는 말의 요지. 빈 칸은 그 글이 그 항목을 직접 말하지 않는다는 뜻이에요('—').
const MATRIX = [
  ['아버지와 창조',
    '전능하신 아버지를 먼저 고백한다',
    '아버지를 한 분 하나님이시며 보이는 것과 보이지 않는 모든 것의 창조자로 고백한다',
    '앞선 두 신경을 그대로 받는다고 밝힌다',
    '아버지·아들·성령이 모두 지음 받지 않으셨고 영원하시며 전능하시다고 하면서도, 하나님은 한 분이시라고 말한다'],
  ['아들의 신성',
    '하나님의 외아들이시며 우리 주님이시다',
    '아버지와 같은 본질이시고, 지음 받지 않고 아버지에게서 나셨다',
    '온전한 하나님이시며 아버지와 같은 본질이시다',
    '아버지와 같은 하나님이시며 영원하시다'],
  ['아들의 인성',
    '성령으로 잉태되어 마리아에게서 나셨다',
    '성령으로 마리아에게서 몸을 입고 사람이 되셨다',
    '온전한 사람이시며 영혼과 몸을 가지셨고, 죄만 빼면 우리와 같은 본질이시다',
    '영혼과 몸을 가진 온전한 사람이시다'],
  ['두 본성의 관계',
    '',
    '',
    '혼합 없이, 변화 없이, 나뉨 없이, 분리 없이 한 분 안에 있다',
    '신성이 몸으로 바뀐 것이 아니라 하나님이 인성을 취하셔서 한 분이시다'],
  ['고난과 부활과 다시 오심',
    '빌라도 때 고난받고 십자가에서 죽어 묻히셨으며, 사흘째 살아나 하늘에 오르시고, 다시 오셔서 심판하신다(\'음부에 내려가심\' 구절은 교회마다 넣기도 빼기도 한다)',
    '위 내용과 같은 흐름이고, 그분의 나라는 끝이 없다고 덧붙인다',
    '',
    '고난과 죽은 이들의 처소에 내려가심, 부활, 오르심, 다시 오심과 심판을 차례로 말한다'],
  ['성령',
    '성령을 믿는다고만 말한다',
    '주님이시며 생명을 주시고, 아버지에게서 나오시며, 아버지·아들과 함께 경배받으시고, 예언자들을 통해 말씀하신 분이다',
    '',
    '아버지와 아들에게서 나오시는, 지음 받지 않은 하나님이시다(서방 교회의 읽기)'],
  ['교회와 마지막 소망',
    '거룩한 공교회, 성도의 교제, 죄 용서, 몸의 부활, 영원한 생명',
    '하나이며 거룩하고 모두를 품고 사도들에게 터를 둔 교회, 죄 용서를 위한 한 세례, 죽은 이의 일어남, 앞으로 올 생명',
    '',
    '오실 때 모든 사람이 몸으로 일어나 자기 행한 일을 아뢴다고 말한다'],
  ['끝의 경고',
    '없다',
    '없다(325년 본에는 아리우스 쪽 주장을 물리치는 경고 문장이 붙어 있었다)',
    '다른 믿음을 내놓지 못하게 하는 조치가 붙는다',
    '이 믿음을 굳게 지키지 않으면 구원받을 수 없다는 말이 처음과 끝에 있다']
];

// 325년 본과 381년 본(책 5과의 표와 같은 요지)
const NICENE = [
  ['아버지', '아버지를 만물의 창조자로 짧게 말한다', '창조자이심을 하늘과 땅까지 넓혀 말한다'],
  ['아들', '아버지에게서 나셨고 같은 본질이심을 힘주어 말한다', '같은 본질 고백은 이어지고, 오심부터 다시 오심까지의 이야기를 더 길게 풀어 쓴다. 325년 본의 \'아버지의 본질에서\'라는 풀이 말은 이 본에 없다'],
  ['성령', '믿는다는 말뿐이다', '주님이시고 생명을 일으키시며, 아버지에게서 나오시고, 아버지와 아들과 같이 경배와 영광을 받으시며, 예언자들을 통해 말씀하셨다고 풀어 말한다'],
  ['교회와 마지막 소망', '없다', '교회가 하나이며 거룩하고 모두를 품고 사도들에게 터를 둔다고 하고, 죄 용서를 위한 한 세례, 죽은 이의 일어남, 앞으로 올 생명을 말한다'],
  ['끝의 경고 문장', '아리우스 쪽 주장을 물리치는 경고 문장이 붙어 있다', '이 경고 문장은 없다']
];
const NOTE_FILIOQUE = '서방 교회는 6세기부터 성령이 아버지와 아들에게서 나오신다는 말을 신경에 더했고, 동방 교회는 이를 받지 않는다. 381년 본에는 이 말이 없다.';

// 칼케돈의 네 부정어(책 6과의 표와 같은 요지)
const CHALCEDON = [
  ['혼합 없이', '신성과 인성이 섞여 제삼의 것이 되지 않는다', '한 본성으로 합쳐진다는 쪽(에우티케스에게 돌려진 비판)'],
  ['변화 없이', '신성이 인성으로, 인성이 신성으로 바뀌지 않는다', '같은 쪽'],
  ['나뉨 없이', '한 분 그리스도가 두 분으로 쪼개지지 않는다', '한 분이 둘로 갈라진다는 쪽(네스토리우스에게 돌려진 비판)'],
  ['분리 없이', '두 본성은 한 분 안에서 떨어진 적이 없다', '같은 쪽']
];
const NOTE = '신경 문장은 싣지 않고 요지만 우리 말로 적었어요. 예배에서 함께 고백하는 문장은 교회가 쓰는 것을 따르세요.';

// ── 도우미 ──
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function ldJson(o) { return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>'; }
const dash = v => v ? esc(v) : '<span class="cc-none">—</span>';

// 세로로 접히는 표(휴대폰에서는 줄마다 카드가 돼요). heads: 첫 칸 포함 머리글 목록
function table(cls, heads, rows) {
  return '<div class="cc-wrap"><table class="cc ' + cls + '"><thead><tr>' + heads.map(h => '<th scope="col">' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th>' + r.slice(1).map((c, i) => '<td data-label="' + esc(heads[i + 1]) + '">' + dash(c) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>';
}

// CSV
const csvCell = v => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const csv = '﻿' + [['항목'].concat(NAMES)].concat(GLANCE, MATRIX).map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';

// 웹 쪽
const idx = fs.readFileSync(path.join(ROOT, 'books/gospel/index.html'), 'utf8');
const pick = re => { const m = re.exec(idx); if (!m) throw new Error('books/gospel/index.html에서 못 찾았어요: ' + re); return m[0]; };
const frame = require('./frame.js'); // 위 막대·맨 아래·글꼴은 tools/frame.js 한 곳에서 와요
const HEAD_LINKS = [
  /<link rel="icon" href="\/icons\/favicon\.svg"[^>]*>/, /<link rel="icon" href="\/icons\/favicon-32\.png"[^>]*>/, /<link rel="stylesheet" href="\/page\.css[^>]*>/,
  /<link rel="stylesheet" href="\/tabs\.css[^>]*>/, /<link rel="stylesheet" href="\/books\.css[^>]*>/
].map(pick).join('\n');
const SCRIPTS = [/<script src="\/site\.js[^>]*><\/script>/, /<script src="\/tabs\.js[^>]*><\/script>/].map(pick).join('\n');
const FONT_LINK = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Hahmlet:wght@500&family=IBM+Plex+Sans+KR:wght@300;400;500;600&display=swap">'; // 인쇄용 PDF만 써요

const url = ORIGIN + '/books/creeds/compare/', bookUrl = ORIGIN + '/books/creeds/';
const title = '4대 신경 비교표 · 코이노비아';
const desc = '사도신경, 니케아-콘스탄티노플 신경, 칼케돈 신앙정의, 아타나시우스 신경이 아버지와 창조, 아들, 성령, 교회에 대해 무엇을 말하는지 나란히 놓은 비교표입니다. 인쇄용 PDF와 엑셀 표를 내려받을 수 있습니다.';
const ld = [{
  '@context': 'https://schema.org', '@type': 'Article', headline: '4대 신경 비교표', description: desc, inLanguage: 'ko', url: url, mainEntityOfPage: url,
  isPartOf: { '@type': 'Book', '@id': bookUrl + '#book', name: '4대 신경', url: bookUrl }, publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' },
  associatedMedia: [
    { '@type': 'MediaObject', name: '4대 신경 비교표 인쇄본(PDF)', contentUrl: ORIGIN + '/books/files/creeds-compare.pdf', encodingFormat: 'application/pdf' },
    { '@type': 'MediaObject', name: '4대 신경 비교표(CSV)', contentUrl: ORIGIN + '/books/files/creeds-compare.csv', encodingFormat: 'text/csv' }
  ]
}, {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: '교육과 책', item: ORIGIN + '/books/' },
    { '@type': 'ListItem', position: 3, name: '4대 신경', item: bookUrl }, { '@type': 'ListItem', position: 4, name: '비교표', item: url }
  ]
}];

const html = '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>' + esc(title) + '</title>\n' +
  '<meta name="description" content="' + esc(desc) + '">\n<meta name="theme-color" content="#F4EFE4">\n<meta property="og:type" content="article">\n' +
  '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:image" content="' + ORIGIN + '/books/covers/share/creeds.jpg">\n' +
  '<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' + HEAD_LINKS + '\n' + ld.map(ldJson).join('\n') + '\n</head>\n' +
  '<body data-tab="books">\n<header class="nav gut">\n  <div class="nav-in box">\n    <a class="brand" href="/" id="brand" aria-label="코이노비아 홈"></a>\n' +
  '    <nav class="toplinks" id="toplinks" aria-label="메뉴"></nav>\n  </div>\n</header>\n<main class="gut">\n  <div class="box bk-detail">\n' +
  '    <a class="bk-back" href="/books/creeds/">← 4대 신경 소개</a>\n' +
  '    <article class="card prose pv fc cc-page">\n      <p class="eyebrow">4대 신경</p>\n      <h1 class="pv-title">신경 비교표</h1>\n' +
  '      <p class="pv-intro">사도신경, 니케아-콘스탄티노플 신경, 칼케돈 신앙정의, 아타나시우스 신경을 나란히 놓았어요.</p>\n' +
  '      <p class="fc-dl"><a class="btn" href="/books/files/creeds-compare.pdf" download>인쇄용 PDF 받기</a><a class="btn btn-ghost" href="/books/files/creeds-compare.csv" download>엑셀로 받기</a></p>\n' +
  '      <figure class="fc-ring"><img src="/books/creeds/preview/cr01-timeline.jpg" width="1672" height="941" loading="lazy" decoding="async" ' +
  'alt="네 신경이 생긴 때를 100년부터 800년까지 가로선에 놓은 그림. 2세기에 사도신경의 뿌리, 325년 니케아, 381년 콘스탄티노플, 431년 에베소, 451년 칼케돈, 5~6세기 아타나시우스 신경, 8세기 사도신경의 지금 모양."></figure>\n' +
  '      <h2 class="cc-h">한눈에</h2>\n      <p class="cc-hint">표는 옆으로 밀어 볼 수 있어요.</p>\n' + table('cc-glance', ['항목', NAMES[0], NAMES[1], NAMES[2], NAMES[3]], GLANCE) + '\n' +
  '      <h2 class="cc-h">무엇을 말하나</h2>\n      <p class="cc-hint">표는 옆으로 밀어 볼 수 있어요.</p>\n' + table('cc-matrix', ['항목', NAMES[0], NAMES[1], NAMES[2], NAMES[3]], MATRIX) + '\n' +
  '      <h2 class="cc-h">325년과 381년의 니케아 신경</h2>\n' + table('cc-three', ['항목', '325년 니케아 신경', '381년 본'], NICENE) +
  '\n      <p class="cc-sub">' + esc(NOTE_FILIOQUE) + '</p>\n' +
  '      <h2 class="cc-h">칼케돈의 네 부정어</h2>\n' + table('cc-three', ['항목', '뜻', '주로 막으려던 쪽'], CHALCEDON) + '\n' +
  '      <p class="cc-sub">' + esc(NOTE) + '</p>\n' +
  '    </article>\n' +
  '    <p class="fc-back"><a class="btn btn-ghost" href="/books/creeds/">책 소개로 가기</a></p>\n  </div>\n</main>\n' +
  '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
  SCRIPTS + '\n</body>\n</html>\n';

// 인쇄용 쪽(PDF의 바탕). 사이트 CSS 없이 스스로 완결되는 한 장짜리 HTML이에요
const P = h => h.replace('<div class="cc-wrap">', '<div>').replace(/cc-none/g, 'none'); // 인쇄용: 사이트 표 꾸밈을 빼요
const printHtml = '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>4대 신경 비교표</title>' + FONT_LINK + '<style>' +
  '@page{size:A4 landscape;margin:11mm 12mm}*{box-sizing:border-box}body{margin:0;font:8.1pt/1.42 "IBM Plex Sans KR","Noto Sans KR",sans-serif;color:#1d1d1b;word-break:keep-all}' +
  'h1{font:700 17pt "Gowun Batang","Noto Serif KR",serif;margin:0}h2{font:700 10.5pt "Gowun Batang","Noto Serif KR",serif;margin:11px 0 4px;color:#1d1d1b}.sub{margin:2px 0 0;color:#5b5b55;font-size:8.6pt}' +
  'table{width:100%;border-collapse:collapse;table-layout:fixed;break-inside:auto}tr{break-inside:avoid}th,td{border:.6pt solid #cfc8b8;padding:2.2px 5px;text-align:left;vertical-align:top}' +
  'thead th{background:#efe7d6;font-weight:600}tbody th{width:12%;background:#f7f2e7;font-weight:600}.t3 tbody th{width:16%}.none{color:#9a9588}' +
  '.note{margin:6px 0 0;color:#5b5b55;font-size:7.8pt}.pg2{font-size:9.4pt}.pg2 h2{margin-top:0}.pg2 th,.pg2 td{padding:4px 7px}.foot{margin-top:8px;color:#8a8577;font-size:7.5pt}.pb{break-before:page}' +
  '</style></head><body><h1>4대 신경 비교표</h1><p class="sub">사도신경, 니케아-콘스탄티노플 신경, 칼케돈 신앙정의, 아타나시우스 신경을 나란히 놓았어요.</p>' +
  '<h2>한눈에</h2>' + P(table('', ['항목', NAMES[0], NAMES[1], NAMES[2], NAMES[3]], GLANCE)) +
  '<h2>325년과 381년의 니케아 신경</h2>' + P(table('t3', ['항목', '325년 니케아 신경', '381년 본'], NICENE)) +
  '<p class="note">' + esc(NOTE_FILIOQUE) + '</p>' +
  '<h2>칼케돈의 네 부정어</h2>' + P(table('t3', ['항목', '뜻', '주로 막으려던 쪽'], CHALCEDON)) +
  '<div class="pb pg2"><h2>무엇을 말하나</h2>' + P(table('', ['항목', NAMES[0], NAMES[1], NAMES[2], NAMES[3]], MATRIX)) +
  '<p class="note">' + esc(NOTE) + '</p>' +
  '<p class="foot">코이노비아 koinobia.com/books/creeds/compare/ · 「4대 신경」에서 읽은 내용을 정리한 표예요.</p></div></body></html>';

const targets = [
  [path.join(ROOT, 'books/creeds/compare/index.html'), html],
  [path.join(ROOT, 'books/files/creeds-compare.csv'), csv]
];
targets.forEach(t => { if (/\.html$/.test(t[0])) t[1] = frame.apply(t[1]); });
const args = process.argv.slice(2);
if (args.includes('--check')) {
  const bad = targets.filter(([p, s]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s);
  if (bad.length) { console.error('낡았어요(node tools/make-creeds-compare.js 를 다시 돌려요):', bad.map(b => path.relative(ROOT, b[0])).join(', ')); process.exit(1); }
  console.log('모두 최신이에요.');
} else {
  targets.forEach(([p, s]) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); });
  console.log('만든 것:', targets.map(([p]) => path.relative(ROOT, p)).join(', '));
  if (args.includes('--pdf')) {
    const { chromium } = require('playwright');
    (async () => {
      const tmp = path.join(require('os').tmpdir(), 'creeds-compare-print.html');
      fs.writeFileSync(tmp, printHtml);
      const b = await chromium.launch(); const pg = await b.newPage();
      await pg.goto('file://' + tmp, { waitUntil: 'networkidle' });
      await pg.pdf({ path: path.join(ROOT, 'books/files/creeds-compare.pdf'), format: 'A4', landscape: true, printBackground: true, preferCSSPageSize: true });
      await b.close();
      console.log('만든 것: books/files/creeds-compare.pdf');
    })();
  }
}

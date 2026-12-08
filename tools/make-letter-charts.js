#!/usr/bin/env node
// 「히브리어 기초」「헬라어 기초」의 글자표(웹 쪽, 인쇄용 PDF, 엑셀 표)를 만들어요(2026-12-08).
//   node tools/make-letter-charts.js          웹 쪽·CSV·꾸밈 파일을 만들어요
//   node tools/make-letter-charts.js --pdf    PDF도 만들어요(Playwright가 필요해요)
//   node tools/make-letter-charts.js --check  저장소의 결과가 낡았는지만 봐요
// 글자 이름·한글 소리·그림·외우는 요령은 교재 원고(gbs 저장소 docs/basic-books/hebrew-basics.md, greek-basics.md)의 표를 그대로 옮긴 tools/letter-charts/data.json에 있어요.
// 교재 표기가 바뀌면 data.json을 먼저 고치고 이 도구를 다시 돌린 뒤 make-seo.js도 돌려요.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const DIR = path.join(__dirname, 'letter-charts');
const ORIGIN = 'https://koinobia.com';
const MARK = '<!-- 이 파일은 tools/make-letter-charts.js가 만들어요. 손으로 고치지 말고 도구를 다시 돌려요. -->';
const D = JSON.parse(fs.readFileSync(path.join(DIR, 'data.json'), 'utf8'));
const CSS = fs.readFileSync(path.join(DIR, 'letters.css'), 'utf8');

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 한국어 글 사이에 낀 히브리어·헬라어 글자는 글자 글꼴로 따로 감싸요
const wrapScript = (t, cls) => esc(t).replace(/([\u0590-\u05FF]+(?: [\u0590-\u05FF]+)*|[\u0370-\u03FF\u1F00-\u1FFF]+)/g, m => '<span class="' + cls + '" dir="ltr">' + m + '</span>');
const ldJson = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const csvCell = v => { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
const toCsv = rows => '﻿' + rows.map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
const ver = s => require('crypto').createHash('md5').update(s).digest('hex').slice(0, 8);

// 히브리어: 끝 모양 글자를 이름으로 짝지어요
const FINAL = {}; D.he.finals.forEach(r => { FINAL[r[2]] = r[1]; });

// ── 두 책의 설정 ──
const BOOKS = {
  he: {
    id: 'hebrew-basics', title: '히브리어 기초', page: '히브리어 글자표', lang: 'he', dir: 'rtl', eyebrow: '히브리어 기초',
    intro: '스물두 글자를 알레프부터 오른쪽에서 왼쪽으로 놓았어요.',
    gridTitle: '글자 스물두 개', gridNote: '그림은 글자를 외우기 위한 손잡이예요. 낱말의 뜻을 푸는 열쇠는 아니에요. 한글 소리는 한국 신학교에서 읽는 방식을 따랐어요.',
    desc: '히브리어 알파벳 스물두 글자의 이름, 한글 소리, 외우는 그림과 요령, 낱말 끝에서 모양이 바뀌는 다섯 글자, 닮은 글자 구별, 모음 점을 한 장에 정리한 글자표입니다. 인쇄용 PDF와 엑셀 표를 내려받을 수 있습니다.',
    ogImg: '/books/covers/share/hebrew-basics.jpg', file: 'hebrew-letters', practice: 'hebrew-practice', font: "'Noto Serif Hebrew', 'Times New Roman', serif"
  },
  gr: {
    id: 'greek-basics', title: '헬라어 기초', page: '헬라어 글자표', lang: 'el', dir: 'ltr', eyebrow: '헬라어 기초',
    intro: '스물네 글자를 알파부터 오메가까지 대문자와 소문자로 놓았어요.',
    gridTitle: '글자 스물네 개', gridNote: '그림은 글자를 외우기 위한 손잡이예요. 낱말의 뜻을 푸는 열쇠는 아니에요. 한글 소리는 한국 신학교에서 읽는 방식(에라스무스식)을 따랐어요.',
    desc: '헬라어(신약 그리스어) 알파벳 스물네 글자의 대문자와 소문자, 이름, 한글 소리, 외우는 그림과 요령, 겹모음과 겹자음, 숨표와 악센트, 영어와 헷갈리는 글자를 한 장에 정리한 글자표입니다. 인쇄용 PDF와 엑셀 표를 내려받을 수 있습니다.',
    ogImg: '/books/covers/share/greek-basics.jpg', file: 'greek-letters', practice: 'greek-practice', font: "'Noto Serif', 'Times New Roman', serif"
  }
};

// ── 웹 쪽 조각 ──
// "ㅎ(낱말 끝에서는 …)"처럼 괄호 안 덧말은 작은 글씨로 따로 보여요
function sound(t) { const m = /^(.+?)\((.+)\)$/.exec(t); return m ? esc(m[1]) + '<small>' + esc(m[2]) + '</small>' : esc(t); }
function cards(k) {
  const b = BOOKS[k];
  return '<ol class="lc-grid" dir="' + b.dir + '">' + D[k].letters.map((l, i) => {
    let g = l.g;
    if (k === 'he') { const f = FINAL[l.name]; if (f) g = l.g + ' ' + f; }
    return '<li class="lc-card"><span class="lc-no">' + (i + 1) + '</span><span class="lc-les">' + l.les + '과</span>' +
      '<span class="lc-g" lang="' + b.lang + '" dir="ltr">' + esc(g) + '</span><b class="lc-name">' + esc(l.name) + '</b>' +
      '<span class="lc-snd">' + sound(l.sound) + '</span><span class="lc-pic">' + esc(l.pic) + '</span><span class="lc-tip">' + esc(l.tip) + '</span></li>';
  }).join('') + '</ol>';
}
function table(cls, heads, rows, glyphCols, lang) {
  return '<div class="cc-wrap"><table class="cc lc-t ' + cls + '"><thead><tr>' + heads.map(h => '<th scope="col">' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + r.map((c, i) => {
      const cell = glyphCols.includes(i) ? '<span class="lc-gl" lang="' + lang + '" dir="ltr">' + esc(c) + '</span>' : wrapScript(c, 'lc-ex');
      return i === 0 ? '<th scope="row">' + cell + '</th>' : '<td>' + cell + '</td>';
    }).join('') + '</tr>').join('') + '</tbody></table></div>';
}
// 예시 낱말 칸: "원문 (소리)"를 글자 글꼴로
function exTable(cls, heads, rows, lang, glyphCols, exCol) {
  return '<div class="cc-wrap"><table class="cc lc-t ' + cls + '"><thead><tr>' + heads.map(h => '<th scope="col">' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(r => '<tr>' + r.map((c, i) => {
      let cell;
      if (glyphCols.includes(i)) cell = '<span class="lc-gl" lang="' + lang + '" dir="ltr">' + esc(c) + '</span>';
      else if (i === exCol) { const m = /^(.*?) \((.*)\)$/.exec(c); cell = m ? '<span class="lc-ex" lang="' + lang + '" dir="ltr">' + esc(m[1]) + '</span> (' + esc(m[2]) + ')' : esc(c); }
      else cell = esc(c);
      return i === 0 ? '<th scope="row">' + cell + '</th>' : '<td>' + cell + '</td>';
    }).join('') + '</tr>').join('') + '</tbody></table></div>';
}
const H = t => '<h2 class="cc-h">' + esc(t) + '</h2>';

function sections(k) {
  const b = BOOKS[k], o = [];
  o.push(H(b.gridTitle), cards(k), '<p class="cc-sub">' + esc(b.gridNote) + '</p>');
  if (k === 'he') {
    o.push(H('낱말 끝에서 모양이 바뀌는 글자 다섯'), table('lc-fin', ['보통 모양', '끝 모양', '이름', '그림', '외우는 요령'], D.he.finals, [0, 1], 'he'));
    o.push(H('닮은 글자 구별하기'), table('lc-look', ['닮은 글자', '구별 요령'], D.he.look, [], 'he'));
    o.push(H('모음 점'), exTable('lc-vow', ['점', '이름', '한글 소리', '예'], D.he.vowels, 'he', [0], 3));
  } else {
    o.push(H('겹모음과 겹자음'), exTable('lc-dip', ['글자', '한글 소리', '예'], D.gr.diph, 'el', [0], 2));
    o.push(H('숨표와 악센트'), table('lc-mark', ['표시', '이름', '읽는 법'], D.gr.marks, [0], 'el'));
    o.push(H('영어와 헷갈리는 글자'), table('lc-conf', ['글자', '다르게 읽는 점'], D.gr.confuse, [0], 'el'));
    o.push(H('닮은 글자 구별하기'), table('lc-look', ['닮은 글자', '구별 요령'], D.gr.look, [0], 'el'));
  }
  return o.join('\n      ');
}

// ── CSV ──
function csvFor(k) {
  const rows = [['순서', '글자', '이름', '한글 소리', '그림', '외우는 요령', '교재']];
  D[k].letters.forEach((l, i) => rows.push([i + 1, k === 'he' && FINAL[l.name] ? l.g + ' ' + FINAL[l.name] : l.g, l.name, l.sound, l.pic, l.tip, BOOKS[k].title + ' ' + l.les + '과']));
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
const ORIG_FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Serif+Hebrew:wght@400;700&family=Noto+Serif:wght@400;700&display=swap';

function pageHtml(k) {
  const b = BOOKS[k], url = ORIGIN + '/books/' + b.id + '/letters/', bookUrl = ORIGIN + '/books/' + b.id + '/';
  const title = b.page + ' · 코이노비아';
  const ld = [{
    '@context': 'https://schema.org', '@type': 'Article', headline: b.page, description: b.desc, inLanguage: 'ko', url: url, mainEntityOfPage: url,
    isPartOf: { '@type': 'Book', '@id': bookUrl + '#book', name: b.title, url: bookUrl }, publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' },
    associatedMedia: [
      { '@type': 'MediaObject', name: b.page + ' 인쇄본(PDF)', contentUrl: ORIGIN + '/books/files/' + b.file + '.pdf', encodingFormat: 'application/pdf' },
      { '@type': 'MediaObject', name: b.page + '(CSV)', contentUrl: ORIGIN + '/books/files/' + b.file + '.csv', encodingFormat: 'text/csv' }
    ]
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: '공방', item: ORIGIN + '/books/' },
      { '@type': 'ListItem', position: 3, name: b.title, item: bookUrl }, { '@type': 'ListItem', position: 4, name: b.page, item: url }
    ]
  }];
  return '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(b.desc) + '">\n<meta name="theme-color" content="#F4EFE4">\n<meta property="og:type" content="article">\n' +
    '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(b.desc) + '">\n<meta property="og:image" content="' + ORIGIN + b.ogImg + '">\n' +
    '<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' + HEAD_LINKS + '\n' +
    '<link rel="stylesheet" href="' + ORIG_FONTS + '">\n<link rel="stylesheet" href="/books/letters.css?v=' + ver(CSS) + '">\n' + ld.map(ldJson).join('\n') + '\n</head>\n' +
    '<body data-tab="books">\n<header class="nav gut">\n  <div class="nav-in box">\n    <a class="brand" href="/" id="brand" aria-label="코이노비아 홈"></a>\n' +
    '    <nav class="toplinks" id="toplinks" aria-label="메뉴"></nav>\n  </div>\n</header>\n<main class="gut">\n  <div class="box bk-detail">\n' +
    '    <a class="bk-back" href="/books/' + b.id + '/">← ' + esc(b.title) + ' 소개</a>\n' +
    '    <article class="card prose pv fc cc-page lc-page lc-' + k + '">\n      <p class="eyebrow">' + esc(b.eyebrow) + '</p>\n      <h1 class="pv-title">' + esc(b.page) + '</h1>\n' +
    '      <p class="pv-intro">' + esc(b.intro) + '</p>\n' +
    '      <p class="fc-dl"><a class="btn" href="/books/files/' + b.file + '.pdf" download>인쇄용 PDF 받기</a><a class="btn btn-ghost" href="/books/files/' + b.practice + '.pdf" download>연습지 받기</a><a class="btn btn-ghost" href="/books/files/' + b.file + '.csv" download>엑셀로 받기</a></p>\n' +
    '      ' + sections(k) + '\n' +
    '    </article>\n    <p class="fc-back"><a class="btn btn-ghost" href="/books/' + b.id + '/">책 소개로 가기</a></p>\n  </div>\n</main>\n' +
    '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
    SCRIPTS + '\n</body>\n</html>\n';
}

// ── 인쇄용 ──
const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=IBM+Plex+Sans+KR:wght@400;600&family=Noto+Serif+Hebrew:wght@400;700&family=Noto+Serif:wght@400;700&display=swap">';
const printBase = b => '@page{size:A4;margin:13mm 13mm}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.45 "IBM Plex Sans KR","Apple SD Gothic Neo",sans-serif;color:#1d1d1b}' +
  'h1{font:700 19pt "Gowun Batang",serif;margin:0 0 1.5mm}.sub{margin:0 0 4mm;color:#5a574f;font-size:10pt}h2{font:700 13pt "Gowun Batang",serif;margin:5mm 0 2mm}' +
  'table{width:100%;border-collapse:collapse}th,td{border:.4mm solid #cfc8b8;padding:1.2mm 2mm;text-align:left;vertical-align:middle}thead th{background:#efe9dd;font-weight:600}' +
  'tr{break-inside:avoid}.pb{break-before:page}.foot{margin-top:5mm;color:#5a574f;font-size:8.5pt}.G{font-family:' + b.font + '}';
// 글자 카드(한 쪽에 12장, 3열). 히브리어는 오른쪽 위에서 시작해요
function printCards(k, from, to) {
  const b = BOOKS[k];
  return '<div class="grid" dir="' + b.dir + '">' + D[k].letters.slice(from, to).map((l, i) => {
    let g = l.g; if (k === 'he' && FINAL[l.name]) g = l.g + ' ' + FINAL[l.name];
    return '<div class="card"><span class="no">' + (from + i + 1) + '</span><span class="ls">' + l.les + '과</span><div class="g G" lang="' + b.lang + '" dir="ltr">' + esc(g) + '</div><div class="nm">' + esc(l.name) + '</div>' +
      '<div class="sn">' + sound(l.sound) + '</div><div class="pc">' + esc(l.pic) + '</div><div class="tp">' + esc(l.tip) + '</div></div>';
  }).join('') + '</div>';
}
function printHtml(k) {
  const b = BOOKS[k];
  const t = (heads, rs, gl, ex) => '<table><thead><tr>' + heads.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + rs.map(r => '<tr>' + r.map((c, i) => {
    if (gl.includes(i)) return '<td class="g2 G" lang="' + b.lang + '">' + esc(c) + '</td>';
    if (i === ex) { const m = /^(.*?) \((.*)\)$/.exec(c); if (m) return '<td><span class="g3 G" lang="' + b.lang + '">' + esc(m[1]) + '</span> (' + esc(m[2]) + ')</td>'; }
    return '<td>' + wrapScript(c, 'g3 G') + '</td>';
  }).join('') + '</tr>').join('') + '</tbody></table>';
  let p3;
  if (k === 'he') p3 = '<h2>낱말 끝에서 모양이 바뀌는 글자 다섯</h2>' + t(['보통 모양', '끝 모양', '이름', '그림', '외우는 요령'], D.he.finals, [0, 1]) +
    '<h2>닮은 글자 구별하기</h2>' + t(['닮은 글자', '구별 요령'], D.he.look, []) + '<h2>모음 점</h2>' + t(['점', '이름', '한글 소리', '예'], D.he.vowels, [0], 3);
  else p3 = '<h2>겹모음과 겹자음</h2>' + t(['글자', '한글 소리', '예'], D.gr.diph, [0], 2) + '<h2>숨표와 악센트</h2>' + t(['표시', '이름', '읽는 법'], D.gr.marks, [0]) +
    '<h2>영어와 헷갈리는 글자</h2>' + t(['글자', '다르게 읽는 점'], D.gr.confuse, [0]) + '<h2>닮은 글자 구별하기</h2>' + t(['닮은 글자', '구별 요령'], D.gr.look, [0]);
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>' + esc(b.page) + '</title>' + FONTS + '<style>' + printBase(b) +
    '.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}.card{position:relative;direction:ltr;height:58mm;border:.4mm solid #cfc8b8;border-radius:3mm;padding:2mm 2mm 1.5mm;text-align:center;overflow:hidden}' +
    '.no{position:absolute;left:2.4mm;top:1.6mm;font-size:8.5pt;color:#5a574f}.ls{position:absolute;right:2.2mm;top:1.5mm;font-size:8.5pt;color:#5a574f;background:#efe9dd;border-radius:3mm;padding:0 2mm}' +
    '.g{font-size:' + (k === 'he' ? '36pt' : '32pt') + ';line-height:1.25;margin-top:3.2mm;white-space:nowrap}.nm{font-weight:700;font-size:12pt;margin-top:.4mm}.sn{font-weight:600;font-size:11pt;line-height:1.3}.sn small{display:block;font-weight:400;font-size:8.5pt;color:#5a574f}' +
    '.pc{margin-top:1.2mm;font-size:10.5pt;color:#9a4a2c}.tp{font-size:9.2pt;color:#4a473f;line-height:1.4}' +
    'td.g2{font-size:16pt;line-height:1.15;text-align:center;width:28mm}.g3{font-size:12pt}.p3 table{font-size:9.5pt}.p3 th,.p3 td{padding:.6mm 1.8mm}.p3 h2{margin:3.5mm 0 1.5mm;font-size:12pt}tbody th{font-weight:600;white-space:nowrap}</style></head><body>' +
    '<h1>' + esc(b.page) + '</h1><p class="sub">' + esc(b.intro) + ' ' + esc(b.gridNote) + '</p>' + printCards(k, 0, 12) +
    '<div class="pb">' + printCards(k, 12, D[k].letters.length) + '</div>' +
    '<div class="pb p3">' + p3 + '<p class="foot">코이노비아 koinobia.com/books/' + b.id + '/letters/ · 「' + esc(b.title) + '」에서 읽은 내용을 정리한 표예요.</p></div></body></html>';
}

// ── 연습지(A4 4쪽: 따라 쓰기, 글자 읽기, 낱말 읽기, 정답) ──
function shuffled(arr, seed) { const a = arr.slice(); let x = seed; for (let i = a.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function practiceHtml(k) {
  const b = BOOKS[k], L = D[k].letters, W = D[k].words, rtl = k === 'he';
  const gl = l => (k === 'he' && FINAL[l.name] ? l.g + ' ' + FINAL[l.name] : l.g);
  const plain = l => sound(l.sound).replace(/<small>.*?<\/small>/, '');
  const soundText = l => l.sound.replace(/\s*\(.+\)$/, '');
  const soundFull = l => l.sound.replace(/\((.+)\)$/, ' ($1)');
  // 쪽 1: 따라 쓰기
  const trace = l => {
    const one = k === 'he' ? l.g.split(' ')[0] : l.g.split(' ')[0] + ' ' + l.g.split(' ')[1];
    const model = k === 'he' && FINAL[l.name] ? one + ' ' + FINAL[l.name] : l.g;
    const faint = (n, cls) => Array.from({ length: n }, () => '<span class="tr ' + cls + '">' + esc(one) + '</span>').join('');
    return '<tr><td class="n">' + (L.indexOf(l) + 1) + '</td><th>' + esc(l.name) + '<small>' + esc(soundText(l)) + '</small></th><td class="mo G" lang="' + b.lang + '" dir="ltr">' + esc(model) + '</td>' +
      '<td class="wr G" lang="' + b.lang + '" dir="ltr">' + faint(3, 'f') + '<span class="bx"></span><span class="bx"></span><span class="bx"></span></td></tr>';
  };
  const p1 = '<h1>' + esc(b.title) + ' 글자 쓰기 연습</h1><p class="sub">' + (rtl ? '연한 글자를 따라 쓰고, 빈 칸에는 혼자 써 보세요.' : '연한 글자를 따라 쓰고, 빈 칸에는 혼자 써 보세요. 대문자와 소문자를 함께 써요.') + '</p>' +
    '<table class="tt"><thead><tr><th class="nw">순서</th><th>이름</th><th>글자</th><th>따라 쓰기 다음 혼자 쓰기</th></tr></thead><tbody>' + L.map(trace).join('') + '</tbody></table>';
  // 쪽 2: 글자 읽기(섞은 차례)
  const order = shuffled(L, 20261208);
  const cell = l => '<div class="rc"><span class="rg G" lang="' + b.lang + '" dir="ltr">' + esc(l.g.split(' ').slice(0, k === 'he' ? 1 : 2).join(' ')) + '</span><span class="rl">이름 <i></i></span><span class="rl">소리 <i></i></span></div>';
  const p2 = '<div class="pb"><h1>' + esc(b.title) + ' 글자 읽기 연습</h1><p class="sub">글자를 보고 이름과 한글 소리를 써 보세요. 차례를 섞어 놓았어요. 정답은 마지막 쪽에 있어요.</p><div class="rg3">' + order.map(cell).join('') + '</div></div>';
  // 쪽 3: 낱말 읽기
  const p3 = '<div class="pb"><h1>' + esc(b.title) + ' 낱말 읽기 연습</h1><p class="sub">' + (rtl ? '낱말의 글자를 오른쪽부터 한 글자씩 이름으로 써 보세요.' : '낱말을 소리 내어 읽고, 한글로 소리를 써 보세요.') + ' 정답은 마지막 쪽에 있어요.</p>' +
    '<table class="tt"><thead><tr><th>번호</th><th>낱말</th><th>' + (rtl ? '글자 이름(오른쪽부터)' : '한글 소리') + '</th></tr></thead><tbody>' +
    W.map((w, i) => '<tr><td class="n">' + (i + 1) + '</td><td class="wd G" lang="' + b.lang + '" dir="ltr">' + esc(w.w) + '</td><td class="bl"></td></tr>').join('') + '</tbody></table></div>';
  // 쪽 4: 정답
  const ans = '<div class="pb ans"><h1>정답</h1><h2>글자 읽기</h2><div class="an">' + order.map((l, i) => '<div><span class="G" lang="' + b.lang + '" dir="ltr">' + esc(l.g.split(' ').slice(0, k === 'he' ? 1 : 2).join(' ')) + '</span> ' + '<b>' + esc(l.name) + '</b> ' + esc(soundFull(l)) + '</div>').join('') + '</div>' +
    '<h2>낱말 읽기</h2><table class="tt"><tbody>' + W.map((w, i) => '<tr><td class="n">' + (i + 1) + '</td><td class="wd2 G" lang="' + b.lang + '" dir="ltr">' + esc(w.w) + '</td><td>' + esc(rtl ? w.names : w.sound) + '</td><td>' + esc(w.mean) + '</td></tr>').join('') + '</tbody></table>' +
    '<p class="foot">코이노비아 koinobia.com/books/' + b.id + '/letters/ 낱말은 「' + esc(b.title) + '」 ' + (rtl ? '2~4과' : '2~3과') + '에서 만나는 것들이에요.</p></div>';
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>' + esc(b.title) + ' 연습지</title>' + FONTS + '<style>' + printBase(b) +
    '.tt th,.tt td{text-align:center}.tt th.nw{white-space:nowrap}.tt td.n{color:#5a574f;width:12mm}.tt th small{display:block;font-weight:400;font-size:8.5pt;color:#5a574f;white-space:nowrap}.tt th,.tt td{padding:.3mm 1.6mm}.tt tbody tr{height:' + (rtl ? '10.6mm' : '9.8mm') + '}.tt tbody th{white-space:nowrap;line-height:1.15}' +
    '.mo{font-size:19pt;text-align:center;width:24mm;line-height:1.2;white-space:nowrap}.wr{font-size:19pt;line-height:1.2;white-space:nowrap;padding:.6mm 2mm}.tr.f{color:#cfc8b8;display:inline-block;width:' + (rtl ? '15mm' : '19mm') + ';text-align:center}' +
    '.bx{display:inline-block;width:' + (rtl ? '15mm' : '19mm') + ';height:7mm;border:.35mm dashed #cfc8b8;vertical-align:middle;margin:0 .6mm}' +
    '.rg3{display:grid;grid-template-columns:repeat(3,1fr);gap:2.5mm}.rc{display:grid;grid-template-columns:20mm 1fr;grid-template-rows:1fr 1fr;align-items:center;border:.4mm solid #cfc8b8;border-radius:2.5mm;padding:1.5mm 2mm;height:27mm}' +
    '.rg{grid-row:1 / 3;font-size:26pt;text-align:center;line-height:1.2}.rl{font-size:9.5pt;color:#5a574f;display:flex;align-items:flex-end;gap:1.5mm}.rl i{flex:1;border-bottom:.35mm solid #8a867b;height:5mm}' +
    '.wd{font-size:19pt;width:42mm;text-align:center;line-height:1.2}.bl{height:9.4mm}.wd2{font-size:13pt;width:30mm;text-align:center}.ans .tt tbody tr{height:7.2mm}.ans{font-size:9.5pt}.an{columns:3;font-size:9.5pt;line-height:1.6}.an span{font-size:13pt;display:inline-block;min-width:11mm;text-align:center}' +
    '</style></head><body>' + p1 + p2 + p3 + ans + '</body></html>';
}

const targets = [[path.join(ROOT, 'books/letters.css'), CSS]];
['he', 'gr'].forEach(k => {
  targets.push([path.join(ROOT, 'books', BOOKS[k].id, 'letters/index.html'), pageHtml(k)]);
  targets.push([path.join(ROOT, 'books/files', BOOKS[k].file + '.csv'), csvFor(k)]);
});
const args = process.argv.slice(2);
if (args.includes('--check')) {
  const bad = targets.filter(([p, s]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s);
  if (bad.length) { console.error('낡았어요(node tools/make-letter-charts.js 를 다시 돌려요):', bad.map(b => path.relative(ROOT, b[0])).join(', ')); process.exit(1); }
  console.log('모두 최신이에요.');
} else {
  targets.forEach(([p, s]) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); });
  console.log('만든 것:', targets.map(([p]) => path.relative(ROOT, p)).join(', '));
  if (args.includes('--pdf')) {
    const { chromium } = require('playwright');
    (async () => {
      const b = await chromium.launch();
      for (const k of ['he', 'gr']) {
        for (const [name, html] of [[BOOKS[k].file, printHtml(k)], [BOOKS[k].practice, practiceHtml(k)]]) {
          const tmp = path.join(require('os').tmpdir(), name + '-print.html');
          fs.writeFileSync(tmp, html);
          const pg = await b.newPage();
          await pg.goto('file://' + tmp, { waitUntil: 'networkidle' });
          await pg.evaluate(() => document.fonts.ready);
          await pg.pdf({ path: path.join(ROOT, 'books/files', name + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
          console.log('만든 것: books/files/' + name + '.pdf');
        }
      }
      await b.close();
    })();
  }
}

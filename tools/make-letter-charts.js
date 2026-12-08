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
    ogImg: '/books/covers/share/hebrew-basics.jpg', file: 'hebrew-letters', font: "'Noto Serif Hebrew', 'Times New Roman', serif"
  },
  gr: {
    id: 'greek-basics', title: '헬라어 기초', page: '헬라어 글자표', lang: 'el', dir: 'ltr', eyebrow: '헬라어 기초',
    intro: '스물네 글자를 알파부터 오메가까지 대문자와 소문자로 놓았어요.',
    gridTitle: '글자 스물네 개', gridNote: '그림은 글자를 외우기 위한 손잡이예요. 낱말의 뜻을 푸는 열쇠는 아니에요. 한글 소리는 한국 신학교에서 읽는 방식(에라스무스식)을 따랐어요.',
    desc: '헬라어(신약 그리스어) 알파벳 스물네 글자의 대문자와 소문자, 이름, 한글 소리, 외우는 그림과 요령, 겹모음과 겹자음, 숨표와 악센트, 영어와 헷갈리는 글자를 한 장에 정리한 글자표입니다. 인쇄용 PDF와 엑셀 표를 내려받을 수 있습니다.',
    ogImg: '/books/covers/share/greek-basics.jpg', file: 'greek-letters', font: "'Noto Serif', 'Times New Roman', serif"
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
    '      <p class="fc-dl"><a class="btn" href="/books/files/' + b.file + '.pdf" download>인쇄용 PDF 받기</a><a class="btn btn-ghost" href="/books/files/' + b.file + '.csv" download>엑셀로 받기</a></p>\n' +
    '      ' + sections(k) + '\n' +
    '    </article>\n    <p class="fc-back"><a class="btn btn-ghost" href="/books/' + b.id + '/">책 소개로 가기</a></p>\n  </div>\n</main>\n' +
    '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
    SCRIPTS + '\n</body>\n</html>\n';
}

// ── 인쇄용(A4 세로, 두 쪽) ──
function printHtml(k) {
  const b = BOOKS[k];
  const rows = D[k].letters.map((l, i) => {
    let g = l.g; if (k === 'he' && FINAL[l.name]) g = l.g + ' ' + FINAL[l.name];
    return '<tr><td class="n">' + (i + 1) + '</td><td class="g" lang="' + b.lang + '">' + esc(g) + '</td><th>' + esc(l.name) + '</th><td>' + esc(l.sound) + '</td><td>' + esc(l.pic) + '</td><td>' + esc(l.tip) + '</td><td class="n">' + l.les + '과</td></tr>';
  }).join('');
  const t = (heads, rs, gl, ex) => '<table><thead><tr>' + heads.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + rs.map(r => '<tr>' + r.map((c, i) => {
    if (gl.includes(i)) return '<td class="g2" lang="' + b.lang + '">' + esc(c) + '</td>';
    if (i === ex) { const m = /^(.*?) \((.*)\)$/.exec(c); if (m) return '<td><span class="g3" lang="' + b.lang + '">' + esc(m[1]) + '</span> (' + esc(m[2]) + ')</td>'; }
    return '<td>' + wrapScript(c, 'g3') + '</td>';
  }).join('') + '</tr>').join('') + '</tbody></table>';
  let p2;
  if (k === 'he') p2 = '<h2>낱말 끝에서 모양이 바뀌는 글자 다섯</h2>' + t(['보통 모양', '끝 모양', '이름', '그림', '외우는 요령'], D.he.finals, [0, 1]) +
    '<h2>닮은 글자 구별하기</h2>' + t(['닮은 글자', '구별 요령'], D.he.look, []) + '<h2>모음 점</h2>' + t(['점', '이름', '한글 소리', '예'], D.he.vowels, [0], 3);
  else p2 = '<h2>겹모음과 겹자음</h2>' + t(['글자', '한글 소리', '예'], D.gr.diph, [0], 2) + '<h2>숨표와 악센트</h2>' + t(['표시', '이름', '읽는 법'], D.gr.marks, [0]) +
    '<h2>영어와 헷갈리는 글자</h2>' + t(['글자', '다르게 읽는 점'], D.gr.confuse, [0]) + '<h2>닮은 글자 구별하기</h2>' + t(['닮은 글자', '구별 요령'], D.gr.look, [0]);
  return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>' + esc(b.page) + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=IBM+Plex+Sans+KR:wght@400;600&family=Noto+Serif+Hebrew:wght@400;700&family=Noto+Serif:wght@400;700&display=swap"><style>' +
    '@page{size:A4;margin:14mm 13mm}*{box-sizing:border-box}body{margin:0;font:9pt/1.4 "IBM Plex Sans KR","Apple SD Gothic Neo",sans-serif;color:#1d1d1b}' +
    'h1{font:700 17pt "Gowun Batang",serif;margin:0 0 1mm}.sub{margin:0 0 4mm;color:#5a574f;font-size:9pt}h2{font:700 11pt "Gowun Batang",serif;margin:4mm 0 1.4mm}' +
    'table{width:100%;border-collapse:collapse}th,td{border:.4mm solid #cfc8b8;padding:.55mm 1.6mm;text-align:left;vertical-align:middle}thead th{background:#efe9dd;font-weight:600}' +
    'td.n{text-align:center;color:#5a574f;width:9mm}tr{break-inside:avoid}.g{font:400 15pt ' + b.font + ';line-height:1.25;text-align:center;width:20mm;white-space:nowrap}.g2{font:400 17pt ' + b.font + ';text-align:center;width:24mm}.g3{font:400 12pt ' + b.font + '}' +
    'tbody th{font-weight:600;white-space:nowrap}.pb{break-before:page}.foot{margin-top:5mm;color:#5a574f;font-size:8pt}</style></head><body>' +
    '<h1>' + esc(b.page) + '</h1><p class="sub">' + esc(b.intro) + ' ' + esc(b.gridNote) + '</p>' +
    '<table><thead><tr><th>순서</th><th>글자</th><th>이름</th><th>한글 소리</th><th>그림</th><th>외우는 요령</th><th>과</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="pb">' + p2 + '<p class="foot">코이노비아 koinobia.com/books/' + b.id + '/letters/ · 「' + esc(b.title) + '」에서 읽은 내용을 정리한 표예요.</p></div></body></html>';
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
        const tmp = path.join(require('os').tmpdir(), BOOKS[k].file + '-print.html');
        fs.writeFileSync(tmp, printHtml(k));
        const pg = await b.newPage();
        await pg.goto('file://' + tmp, { waitUntil: 'networkidle' });
        await pg.evaluate(() => document.fonts.ready);
        await pg.pdf({ path: path.join(ROOT, 'books/files', BOOKS[k].file + '.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
        console.log('만든 것: books/files/' + BOOKS[k].file + '.pdf');
      }
      await b.close();
    })();
  }
}

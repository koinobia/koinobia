#!/usr/bin/env node
// 디다코 교재의 '첫 과 미리보기' 읽기 쪽을 만드는 도구예요(2026-12-08).
// 책의 1과 전체(읽을 글, 질문, 그림, 각주)를 /books/<id>/preview/ 에 웹 쪽(HTML)으로 만들어요.
// 웹 쪽이라서 휴대폰에서 바로 읽히고, 검색 로봇과 AI 로봇도 글을 읽을 수 있어요.
//
// 쓰는 법(저장소 맨 위에서, Node만 있으면 돼요):
//   node tools/make-preview.js <책 파일.json> <그림 폴더>
//   예) node tools/make-preview.js /mnt/project-files/didako-books/server-books/feasts.book.json /path/to/gbs/community/img/books
//   책 파일은 관리자 사이트 [교재]에서 받은 `<id>.book.json`(gbs `make-book-file.js`가 만든 것)이에요.
// 만든 뒤 site.js의 그 책에 preview: '/books/<id>/preview/'를 적고 `node tools/make-seo.js`를 돌려요.
//
// 공개하는 것: 읽을 글, 질문(과 본문 장절), 그림, 각주, 마무리. 모임 리더용 안내(guide, lead)는 공개하지 않아요.
// 성경 원문은 책에도 없고(장절만) 여기에도 넣지 않아요.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://koinobia.com';
const MARK = '<!-- preview:generated -->';

const [bookFile, imgDir] = process.argv.slice(2);
if (!bookFile || !imgDir) { console.error('쓰는 법: node tools/make-preview.js <책 파일.json> <그림 폴더>'); process.exit(1); }
const src = JSON.parse(fs.readFileSync(bookFile, 'utf8'));
const id = src.book;
if (!/^[a-z0-9-]+$/.test(id)) throw new Error('책 id가 이상해요: ' + id);

const sb = { window: {} };
vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'site.js'), 'utf8'), sb);
const siteBook = sb.window.KOINOBIA.books.find(b => b.id === id);
if (!siteBook) throw new Error('site.js에 이 책이 없어요: ' + id);

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function ldJson(o) { return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>'; }
function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }

// 글 → HTML 조각들. 빈 줄로 나뉜 덩어리마다 표(|), 번호 목록, 문단 가운데 하나예요
function blocks(text) {
  return String(text || '').replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
    const lines = b.split('\n').map(l => l.trim());
    if (lines.every(l => l.startsWith('|'))) {
      const rows = lines.filter(l => !/^\|\s*:?-{2,}/.test(l)).map(l => l.replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
      const head = rows.shift();
      return '<div class="pv-tablewrap"><table class="pv-table"><thead><tr>' + head.map(c => '<th>' + inline(c) + '</th>').join('') +
        '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    }
    if (lines.every(l => /^\d+[.)]\s/.test(l))) return '<ol>' + lines.map(l => '<li>' + inline(l.replace(/^\d+[.)]\s*/, '')) + '</li>').join('') + '</ol>';
    return '<p>' + lines.map(inline).join('<br>') + '</p>';
  });
}

const lesson = src.data.lessons[0];
const g = src.guides['1'];
if (!g || !lesson) throw new Error('1과가 없어요');

const outDir = path.join(ROOT, 'books', id, 'preview');
fs.mkdirSync(outDir, { recursive: true });
const copied = [];
function copyImg(name) {
  if (!/^[\w.-]+\.jpg$/.test(name)) throw new Error('그림 이름이 이상해요: ' + name);
  const from = path.join(imgDir, name);
  if (!fs.existsSync(from)) throw new Error('그림이 없어요: ' + from);
  fs.copyFileSync(from, path.join(outDir, name));
  copied.push(name);
}

// 단계별 본문
const body = [];
g.stages.forEach(st => {
  body.push('<h2 class="pv-stage">' + esc(st.name) + '</h2>');
  st.qs.forEach(q => {
    if (/-notes$/.test(q.id)) return; // 각주는 맨 아래에 따로
    const verses = Array.isArray(q.vs) && q.vs.length ? '<p class="pv-ref">본문: ' + q.vs.map(esc).join(', ') + '</p>' : '';
    if (q.kind === 'read') {
      const parts = blocks(q.t);
      (q.imgs || []).forEach(im => {
        copyImg(im.src);
        const fig = '<figure class="pv-fig"><img src="' + esc(im.src) + '" alt="' + esc(im.alt || '') + '" width="' + (+im.w || 0) + '" height="' + (+im.h || 0) +
          '" loading="lazy" decoding="async">' + (im.cap ? '<figcaption>' + esc(im.cap) + '</figcaption>' : '') + '</figure>';
        const at = Math.min(+im.after || parts.length, parts.length);
        parts.splice(at, 0, fig);
      });
      body.push('<section class="pv-read"><h3>' + esc(q.h) + '</h3>' + verses + parts.join('') + '</section>');
    } else {
      body.push('<section class="pv-q"><p class="pv-qlabel">질문</p><p class="pv-qt">' + inline(q.t) + '</p>' +
        (q.sub ? '<p class="pv-hint">' + inline(q.sub) + '</p>' : '') + verses + '</section>');
    }
  });
});
if (Array.isArray(g.triple) && g.triple.length) {
  body.push('<section class="pv-q"><p class="pv-qlabel">세 가지로 정리해 보기</p><ul class="pv-triple">' +
    g.triple.map(t => '<li><b>' + esc(t.who) + '</b> ' + esc(t.t) + '</li>').join('') + '</ul></section>');
}
if (lesson.wrap) body.push('<section class="pv-wrap"><h3>마무리</h3><p>' + esc(lesson.wrap) + '</p></section>');
const notes = g.stages.flatMap(s => s.qs).find(q => /-notes$/.test(q.id));
if (notes) {
  const items = String(notes.t).split('\n').map(l => l.trim()).filter(Boolean);
  body.push('<section class="pv-notes"><h3>각주</h3><ol class="pv-notelist">' +
    items.map(l => '<li>' + inline(l.replace(/^\d+\.\s*/, '')) + '</li>').join('') + '</ol></section>');
}

// 머리와 꼬리는 지금 공방 목록 쪽에서 가져와요(스타일 파일 버전 번호가 바뀌어도 따라가요)
const idx = fs.readFileSync(path.join(ROOT, 'books/index.html'), 'utf8');
const pick = re => { const m = re.exec(idx); if (!m) throw new Error('books/index.html에서 못 찾았어요: ' + re); return m[0]; };
const HEAD_LINKS = [
  /<link rel="icon" href="\/icons\/favicon\.svg"[^>]*>/, /<link rel="icon" href="\/icons\/favicon-32\.png"[^>]*>/,
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">/, /<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/,
  /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, /<link rel="stylesheet" href="\/page\.css[^>]*>/,
  /<link rel="stylesheet" href="\/tabs\.css[^>]*>/, /<link rel="stylesheet" href="\/books\.css[^>]*>/
].map(pick).join('\n');
const SCRIPTS = [/<script src="\/site\.js[^>]*><\/script>/, /<script src="\/tabs\.js[^>]*><\/script>/].map(pick).join('\n');

const VER = (/books\.css\?v=([0-9a-z]+)/.exec(idx) || [])[1] || '1'; // preview.js 파일 버전은 books.css 번호를 따라가요
// 책 모양 그대로 보기: tools/make-preview-pages.py가 만든 쪽 그림(books/<id>/preview/pages/NN.webp)이 있으면 단추를 더해요. 맨 앞에 표지를 붙여요.
const pagesDir = path.join(outDir, 'pages');
const pageFiles = fs.existsSync(pagesDir) ? fs.readdirSync(pagesDir).filter(f => /^\d+\.webp$/.test(f)).sort() : [];
const bookPages = pageFiles.length ? [siteBook.cover].concat(pageFiles.map(f => '/books/' + id + '/preview/pages/' + f)) : [];
const url = ORIGIN + '/books/' + id + '/preview/';
const bookUrl = ORIGIN + '/books/' + id + '/';
const title = siteBook.title + ' 1과 미리보기 · 코이노비아';
const desc = '「' + siteBook.title + '」 1과 「' + lesson.name + '」 전체를 미리 읽으실 수 있습니다. ' + (lesson.intro || '');
const ld = [{
  '@context': 'https://schema.org', '@type': 'Article', headline: siteBook.title + ' 1과: ' + lesson.name, description: lesson.intro || desc, inLanguage: 'ko',
  url: url, mainEntityOfPage: url, isPartOf: { '@type': 'Book', '@id': bookUrl + '#book', name: siteBook.title, url: bookUrl },
  publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' }
}, {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: '공방', item: ORIGIN + '/books/' },
    { '@type': 'ListItem', position: 3, name: siteBook.title, item: bookUrl }, { '@type': 'ListItem', position: 4, name: '1과 미리보기', item: url }
  ]
}];
const toc = (siteBook.toc || []).map((t, i) => '<li' + (i === 0 ? ' aria-current="true"' : '') + '>' + esc(t) + '</li>').join('');
const ogImage = siteBook.cover ? ORIGIN + '/books/covers/share/' + id + '.jpg' : ORIGIN + '/og.png';

const html = '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>' + esc(title) + '</title>\n' +
  '<meta name="description" content="' + esc(desc) + '">\n<meta name="theme-color" content="#F4EFE4">\n<meta property="og:type" content="article">\n' +
  '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:image" content="' + ogImage + '">\n' +
  '<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' + HEAD_LINKS + '\n' + ld.map(ldJson).join('\n') + '\n</head>\n' +
  '<body data-tab="books" data-preview="' + id + '">\n<header class="nav gut">\n  <div class="nav-in box">\n    <a class="brand" href="/" id="brand" aria-label="코이노비아 홈"></a>\n' +
  '    <nav class="toplinks" id="toplinks" aria-label="메뉴"></nav>\n  </div>\n</header>\n<main class="gut">\n  <div class="box bk-detail">\n' +
  '    <a class="bk-back" href="/books/' + id + '/">← ' + esc(siteBook.title) + ' 소개</a>\n' +
  '    <article class="card prose pv">\n      <p class="eyebrow">무료 미리보기 · 1과 전체</p>\n      <h1 class="pv-title">' + esc(siteBook.title) + '</h1>\n' +
  '      <p class="pv-lesson">1과. ' + esc(lesson.name) + '</p>\n      <p class="pv-ref">본문: ' + esc(lesson.ref) + '</p>\n' +
  (lesson.intro ? '      <p class="pv-intro">' + esc(lesson.intro) + '</p>\n' : '') +
  '      <p class="pv-open">' +
  (bookPages.length ? '<button type="button" class="btn" id="pvBook" hidden data-pages="' + esc(JSON.stringify(bookPages)) + '">책 모양 그대로 보기</button> ' : '') +
  '<button type="button" class="btn btn-ghost" id="pvOpen" hidden>글자 크기 바꿔 읽기</button></p>\n' + body.join('\n') + '\n    </article>\n' +
  '    <section class="bk-sec"><p class="eyebrow">이 책의 차례</p><ol class="bk-toc">' + toc + '</ol>\n' +
  '      <div class="row bk-act"><a class="btn" href="/books/' + id + '/">책 소개로 가기</a></div></section>\n  </div>\n</main>\n' +
  '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
  SCRIPTS + '\n<script src="/preview.js?v=' + VER + '"></script>\n</body>\n</html>\n';
fs.writeFileSync(path.join(outDir, 'index.html'), html);
console.log('만든 쪽:', path.relative(ROOT, path.join(outDir, 'index.html')), '| 그림', copied.join(', ') || '없음', '| 글자 수', html.length);

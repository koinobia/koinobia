#!/usr/bin/env node
// 검색엔진과 AI 답변이 사이트를 잘 읽게 하는 파일을 한 번에 만드는 도구예요(2026-12-08).
//
// 왜 필요한가요?
//   책의 책 소개·차례는 site.js에 있고, 화면은 books.js가 접속할 때 자바스크립트로 그려요.
//   검색 로봇과 AI 수집 로봇 가운데에는 자바스크립트를 실행하지 않는 것이 많아서, 그대로 두면 책 페이지가 빈 껍데기로 읽혀요.
//   이 도구가 site.js의 책 정보를 읽어 같은 내용을 HTML 안에 미리 써 넣어요(books.js는 접속하면 그 자리를 다시 그려요).
//
// 하는 일
//   1) books/<id>/index.html : 책 소개·차례·자료 목록을 HTML에 넣고, 대표 주소(canonical)와 구조화 데이터(Book)를 head에 넣어요.
//   2) books/index.html, news/index.html, 홈과 디다코 쪽 : 책장, 자료실, 흐르는 책 줄, 소식 목록을 HTML에 넣어요(모양은 tools/books-page.js).
//   3) 모든 쪽의 head에 대표 주소(canonical)를 넣고, 홈에는 단체 정보(Organization·WebSite)를 넣어요.
//   4) sitemap.xml, robots.txt, llms.txt, 그리고 돋보기(찾기)가 읽는 search.json 을 만들어요.
//
// 쓰는 법(저장소 맨 위에서, Node만 있으면 돼요):
//   node tools/make-seo.js          만들어서 파일을 고쳐요
//   node tools/make-seo.js --check  파일이 최신인지만 봐요(어긋나면 종료 코드 1)
// 새 책 표지는 먼저 python3 tools/make-small.py로 줄인 표지를 만들어 주세요(워크플로가 저절로 해요).
// 책을 더하거나 site.js의 책 글을 고쳤을 때, 그리고 쪽을 새로 만들었을 때 한 번 돌려 주세요.
// 소식 글은 서버에서 오기 때문에 이 도구가 아니라 tools/make-news-seo.js가 맡아요.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://koinobia.com';
const CHECK = process.argv.includes('--check');

// ── site.js 읽기 ──
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'site.js'), 'utf8'), sandbox);
const C = sandbox.window.KOINOBIA;
const books = C.books;
const shelves = C.bookShelves;
const BP = require('./books-page.js')(C, b => shelfName(b));
const LIB = require('./library/list.js').POSTS; // 라이브러리 글(쪽은 tools/make-library.js가 만들어요)

// ── 쪽 목록: sitemap과 canonical이 쓰는 목록이에요. 쪽을 더하면 여기에 줄을 더해요 ──
const PAGES = [
  ['/', 'index.html'],
  ['/books/', 'books/index.html'],
  ['/apps/', 'apps/index.html'],
  ['/koide/', 'koide/index.html'],
  ['/didako/', 'didako/index.html'],
  ['/telio/', 'telio/index.html'],
  ['/apps/sseudot/', 'apps/sseudot/index.html'],
  ['/games/', 'games/index.html'],
  ['/games/neomgyeo/', 'games/neomgyeo/index.html'],
  ['/church/', 'church/index.html'],
  ['/report/', 'report/index.html'],
  ['/education/', 'education/index.html'],
  ['/report/guide/', 'report/guide/index.html'],
  ['/report/privacy/', 'report/privacy/index.html'],
  ['/news/', 'news/index.html'],
  ['/about/', 'about/index.html'],
  ['/about/maker/', 'about/maker/index.html'],
  ['/about/brand/', 'about/brand/index.html'],
  ['/support/', 'support/index.html'],
  ['/privacy/', 'privacy/index.html'],
  ['/privacy/history/', 'privacy/history/index.html'],
  ['/terms/', 'terms/index.html'],
  ['/credits/', 'credits/index.html'],
  ['/weekly-report/', 'weekly-report/index.html']
];

let changed = [];
function write(rel, text) {
  const f = path.join(ROOT, rel);
  const old = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  if (old === text) return;
  changed.push(rel);
  if (!CHECK) fs.writeFileSync(f, text);
}
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
function ldJson(obj) { return '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>'; }

// 표시 구간(<!-- seo:이름:start --> ... <!-- seo:이름:end -->)을 새로 채워요. 없으면 anchor 앞이나 안에 만들어요.
function fillBlock(html, name, inner, where) {
  const s = '<!-- seo:' + name + ':start -->', e = '<!-- seo:' + name + ':end -->';
  const block = s + inner + e;
  const i = html.indexOf(s), j = html.indexOf(e);
  if (i >= 0 && j > i) return html.slice(0, i) + block + html.slice(j + e.length);
  return where(html, block);
}
const beforeHeadEnd = (html, block) => html.replace('</head>', block + '\n</head>');

// ── 책 하나의 HTML(books.js drawDetail과 같은 클래스 이름이에요) ──
function bookStatic(b) {
  const soon = b.status === 'soon';
  const o = [];
  o.push('<article class="card bk' + (b.app === 'didako' ? ' bk-didako' : '') + '">');
  if (b.cover) o.push('<div class="bk-cover book"><img src="' + esc(b.cover) + '" alt="' + esc(b.title) + ' 표지" decoding="sync" fetchpriority="high"></div>');
  o.push('<div class="bk-main">');
  if (soon) o.push('<span class="soon">준비 중</span>');
  if (b.kind) o.push('<p class="bk-kind">' + esc(b.kind) + '</p>');
  o.push('<h1 class="bk-title">' + esc(b.title) + '</h1>');
  if (b.sub) o.push('<p class="bk-sub">' + esc(b.sub) + '</p>');
  if (typeof b.pages === 'number' && b.pages > 0) {
    const n = Array.isArray(b.toc) && b.toc.length ? ' · ' + b.toc.length + '과' : '';
    o.push('<p class="bk-spec">크라운판 · 약 ' + b.pages + '쪽' + n + '</p>');
  }
  const nFiles = Array.isArray(b.files) ? b.files.filter(f => Array.isArray(f) && f[0] && f[1]).length : 0;
  if (nFiles) o.push('<p class="bk-spec"><a href="#bk-library">함께 받는 자료 ' + nFiles + '개 ↓</a></p>');
  if (b.desc) o.push('<p class="bk-desc">' + esc(b.desc) + '</p>');
  if (Array.isArray(b.points) && b.points.length) o.push('<ul class="bk-points">' + b.points.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>');
  if (!soon && b.print) {
    const price = typeof b.print.price === 'number' ? won(b.print.price) : (/^https:\/\//.test(b.buy || '') ? '교보문고에서 주문하실 수 있습니다' : '주문 방법과 가격은 곧 알려 드립니다');
    o.push('<div class="bk-forms-row"><p class="bk-form"><b>종이책</b> <span>' + esc(price) + '</span></p></div>');
  }
  if (soon) o.push('<p class="bk-soon-note">교역자 감수를 마치는 대로 판매를 시작합니다. 소식은 문의로 먼저 받으실 수 있습니다.</p>');
  const act = [];
  if (b.preview) act.push('<a class="btn btn-ghost" href="' + esc(b.preview) + '" target="_blank" rel="noopener">무료 미리보기</a>');
  if (!soon && /^https:\/\//.test(b.buy || '')) act.push('<a class="btn" href="' + esc(b.buy) + '" target="_blank" rel="noopener">종이책 주문하기</a>');
  if (act.length) o.push('<div class="row bk-act">' + act.join('') + '</div>');
  if (b.app === 'didako') o.push('<p class="bk-spec bk-app">디다코 교재입니다. 모임에서 함께 읽고, 생긴 질문은 디다코 앱에 적어 둡니다. <a data-app="didako" href="https://dokima.koinobia.com/">디다코 열기 →</a></p>');
  o.push('</div></article>');
  if (typeof b.cards === 'number' && b.cards >= 1 && b.cards <= 40 && b.cards % 1 === 0) {
    const imgs = [];
    for (let n = 1; n <= b.cards; n++) imgs.push('<img src="/books/cards/' + b.id + '/' + (n < 10 ? '0' : '') + n + '.webp" width="700" height="700" loading="lazy" decoding="async" alt="' + esc(b.title + ' 북카드 ' + n + '/' + b.cards) + '">');
    o.push('<section class="bk-sec"><p class="eyebrow">북카드</p><div class="bk-cards" tabindex="0" role="group" aria-label="' + esc(b.title + ' 북카드') + '">' + imgs.join('') + '</div></section>');
  }
  if (Array.isArray(b.toc) && b.toc.length) {
    o.push('<section class="bk-sec"><p class="eyebrow">차례</p><ol class="bk-toc">' + b.toc.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol></section>');
  }
  if (Array.isArray(b.files) && b.files.length) {
    const lis = b.files.map(f => {
      const page = /(\.html|\/)$/.test(f[1]);
      const kind = page ? '웹' : ((/\.([a-z0-9]+)$/i.exec(f[1]) || [])[1] || '파일').toUpperCase().slice(0, 4);
      return '<li><a class="bk-file' + (page ? ' is-page' : '') + '" href="' + esc(f[1]) + '"' + (page ? '' : ' download') + '>' +
        '<span class="bk-file-ic">' + esc(kind) + '</span><span class="bk-file-b"><strong class="bk-file-t">' + esc(f[0]) + '</strong>' +
        (f[2] ? '<span class="bk-file-d">' + esc(f[2]) + '</span>' : '') + (f[3] ? '<span class="bk-file-m">' + esc(f[3]) + '</span>' : '') +
        '</span><span class="bk-file-go">' + (page ? '열기 →' : '내려받기 ↓') + '</span></a></li>';
    });
    o.push('<section class="bk-sec" id="bk-library"><p class="eyebrow">자료실</p><ul class="bk-files">' + lis.join('') + '</ul></section>');
  }
  const parts = detailParts(b);
  if (parts.length) {
    o.push('<section class="bk-sec"><p class="eyebrow">상세 소개</p><div class="bk-detail-img">' + parts.map((pt, k) =>
      '<img src="' + pt.src + '" width="' + pt.w + '" height="' + pt.h + '"' + (k ? ' loading="lazy"' : '') + ' decoding="async" alt="' + (k ? '' : esc(b.title + ' 상세 소개 이미지')) + '">').join('') + '</div></section>');
  }
  return o.join('\n');
}

// 상세 이미지 조각 목록(books.js의 detailParts와 같은 규칙)
function detailParts(b) {
  const d = b.detail;
  const ok = n => typeof n === 'number' && n > 0 && n % 1 === 0;
  if (!Array.isArray(d) || !ok(d[0]) || !ok(d[1])) return [];
  if (d.length === 2) return [{ src: '/books/detail/' + b.id + '.webp', w: d[0], h: d[1] }];
  if (d.length !== 3 || !ok(d[2])) return [];
  const out = [];
  for (let y = 0, i = 1; y < d[1] && i <= 40; y += d[2], i++) {
    out.push({ src: '/books/detail/' + b.id + '-' + String(i).padStart(2, '0') + '.webp', w: d[0], h: Math.min(d[2], d[1] - y) });
  }
  return out;
}

// ── 책 하나의 구조화 데이터 ──
function shelfName(b) {
  const byName = shelves.find(s => s.name === b.shelf);
  if (byName) return byName.name;
  const byApp = shelves.find(s => s.app && s.app === b.app);
  return (byApp || shelves.find(s => !s.app)).name;
}
function bookLd(b) {
  const url = ORIGIN + '/books/' + b.id + '/';
  const book = {
    '@context': 'https://schema.org', '@type': 'Book', '@id': url + '#book', url: url,
    name: b.title, inLanguage: 'ko',
    publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' },
    isPartOf: { '@type': 'BookSeries', name: shelfName(b) }
  };
  if (b.sub) book.alternativeName = b.sub;
  if (b.desc) book.description = b.desc;
  if (b.cover) book.image = ORIGIN + '/books/covers/share/' + b.id + '.jpg';
  if (b.kind) book.genre = b.kind;
  if (typeof b.pages === 'number' && b.pages > 0) book.numberOfPages = b.pages;
  if (Array.isArray(b.toc) && b.toc.length) book.abstract = '차례: ' + b.toc.join(' / ');
  // 함께 받는 자료(실습 코드, 양식 등). 로봇이 '이 책에는 받을 자료가 있다'를 알 수 있게 적어요
  if (Array.isArray(b.files) && b.files.length) {
    book.associatedMedia = b.files.filter(f => Array.isArray(f) && f[0] && f[1]).map(f => {
      const m = { '@type': 'MediaObject', name: f[0], contentUrl: /^https?:/.test(f[1]) ? f[1] : ORIGIN + f[1] };
      if (f[2]) m.description = f[2];
      return m;
    });
  }
  // 종이책 판. 가격이 정해졌을 때만 offers를 적어요(가격을 지어내지 않아요)
  if (b.status !== 'soon' && b.print) {
    const ex = { '@type': 'Book', bookFormat: 'https://schema.org/Paperback', inLanguage: 'ko', name: b.title };
    if (typeof b.print.price === 'number') {
      ex.offers = { '@type': 'Offer', price: b.print.price, priceCurrency: 'KRW', availability: 'https://schema.org/InStock', url: /^https:\/\//.test(b.buy || '') ? b.buy : url };
    }
    book.workExample = ex;
  }
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: '책', item: ORIGIN + '/books/' },
      { '@type': 'ListItem', position: 3, name: b.title, item: url }
    ]
  };
  return [book, crumbs];
}

// ── 1) 책 상세 쪽 ──
books.forEach(b => {
  const rel = 'books/' + b.id + '/index.html';
  if (!fs.existsSync(path.join(ROOT, rel))) { console.warn('쪽이 없어요(만들어 주세요):', rel); return; }
  let html = read(rel);
  const url = ORIGIN + '/books/' + b.id + '/';
  html = fillBlock(html, 'head', '\n<link rel="canonical" href="' + url + '">\n' + bookLd(b).map(ldJson).join('\n') + '\n', beforeHeadEnd);
  html = fillBlock(html, 'static', '\n' + bookStatic(b) + '\n', (h, block) => {
    if (!/<div id="bookDetail"><\/div>/.test(h)) throw new Error(rel + ': <div id="bookDetail"></div>를 찾지 못했어요');
    return h.replace('<div id="bookDetail"></div>', '<div id="bookDetail">' + block + '</div>');
  });
  write(rel, html);
});

// ── 2) 책장과 자료실, 흐르는 책 줄, 소식 목록 ──
function fill(rel, blocks) {
  let html = read(rel);
  Object.keys(blocks).forEach(k => { html = fillBlock(html, k, blocks[k], () => { throw new Error(rel + ': <!-- seo:' + k + ' --> 자리를 찾지 못했어요'); }); });
  write(rel, html);
}
const posts = fs.existsSync(path.join(ROOT, 'news/list.json')) ? JSON.parse(read('news/list.json')) : [];
fill('index.html', BP.flows);
fill('didako/index.html', { 'flow-didako': BP.flows['flow-didako'] });
fill('books/index.html', { static: BP.shelves() });
if (posts.length) { const n = BP.news(posts); fill('news/index.html', { feature: n.feature, static: n.list }); }

// ── 3) 모든 쪽에 canonical, 홈에는 단체 정보 ──
const orgLd = [
  {
    '@context': 'https://schema.org', '@type': 'Organization', '@id': ORIGIN + '/#org', name: '코이노비아', url: ORIGIN + '/',
    logo: ORIGIN + '/icons/favicon-32.png', email: C.contactEmail || undefined,
    description: '기도 노트 코이데와 성경을 배우는 디다코, 하루를 맡기는 텔리오를 만들고, 함께 읽는 책을 씁니다.'
  },
  { '@context': 'https://schema.org', '@type': 'WebSite', '@id': ORIGIN + '/#site', name: '코이노비아', url: ORIGIN + '/', inLanguage: 'ko', publisher: { '@id': ORIGIN + '/#org' } }
];
PAGES.forEach(([url, rel]) => {
  if (!fs.existsSync(path.join(ROOT, rel))) { console.warn('쪽이 없어요:', rel); return; }
  let html = read(rel);
  const feed = url === '/news/' && fs.existsSync(path.join(ROOT, 'news/feed.xml'))
    ? '\n<link rel="alternate" type="application/rss+xml" title="코이노비아, 만드는 이야기" href="/news/feed.xml">' : '';
  const inner = '\n<link rel="canonical" href="' + ORIGIN + url + '">' + feed + (url === '/' ? '\n' + orgLd.map(ldJson).join('\n') : '') + '\n';
  // 이미 손으로 적은 canonical이 있으면 건드리지 않아요
  const s = '<!-- seo:head:start -->';
  if (!html.includes(s) && /<link rel="canonical"/.test(html)) return;
  html = fillBlock(html, 'head', inner, beforeHeadEnd);
  write(rel, html);
});

// ── 4) sitemap.xml, robots.txt, llms.txt ──
const urls = PAGES.map(p => p[0]).concat(['/library/'], LIB.map(p => '/library/' + p.id + '/'), books.map(b => '/books/' + b.id + '/'));
// 첫 과 미리보기 쪽(tools/make-preview.js가 만들어요)
books.forEach(b => { if (fs.existsSync(path.join(ROOT, 'books', b.id, 'preview', 'index.html'))) urls.push('/books/' + b.id + '/preview/'); });
// 절기 날짜표(calendar)와 4대 신경 비교표(compare)·글자표(letters) 같은 책 곁 자료 쪽(tools/make-feasts-calendar.js, make-creeds-compare.js, make-letter-charts.js)
books.forEach(b => ['calendar', 'compare', 'letters'].forEach(d => { if (fs.existsSync(path.join(ROOT, 'books', b.id, d, 'index.html'))) urls.push('/books/' + b.id + '/' + d + '/'); }));
// 「한 교회의 길」 다섯 권이 함께 쓰는 연표와 지도 쪽(tools/make-church-timeline.js)
if (fs.existsSync(path.join(ROOT, 'books/church-path/timeline/index.html'))) urls.push('/books/church-path/timeline/');
// 『자본』 강의 1·2권이 함께 쓰는 용어집 쪽(tools/make-capital-glossary.js)
if (fs.existsSync(path.join(ROOT, 'books/capital-1/glossary/index.html'))) urls.push('/books/capital-1/glossary/');
// 소식 글 쪽(tools/make-news-seo.js가 만들어요)이 있으면 같이 넣어요
const newsDir = path.join(ROOT, 'news');
if (fs.existsSync(newsDir)) {
  fs.readdirSync(newsDir, { withFileTypes: true }).forEach(d => {
    if (d.isDirectory() && d.name !== 'read' && fs.existsSync(path.join(newsDir, d.name, 'index.html'))) urls.push('/news/' + d.name + '/');
  });
}
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(u => '  <url><loc>' + ORIGIN + u + '</loc></url>').join('\n') + '\n</urlset>\n');

write('robots.txt', '# 모든 검색 로봇과 AI 수집 로봇에게 열려 있어요. 책 소개가 검색과 AI 답변에 인용되는 것을 바랍니다.\nUser-agent: *\nAllow: /\n\nSitemap: ' + ORIGIN + '/sitemap.xml\n');

(function () {
  const l = ['# 코이노비아', '',
    '> 코이노비아는 기도 노트 코이데와 성경을 배우는 디다코, 하루를 맡기는 텔리오를 만들고, 함께 읽는 책을 씁니다. 이 파일은 사이트의 주요 쪽을 글로 모은 안내입니다.', '',
    '## 주요 쪽', '',
    '- [홈](' + ORIGIN + '/): 코이노비아 소개',
    '- [책](' + ORIGIN + '/books/): 책 목록과 자료실',
    '- [앱](' + ORIGIN + '/apps/): 신앙생활에 쓰는 코이데와 디다코, 준비 중인 텔리오.',
    '- [코이데](' + ORIGIN + '/koide/): 내 기도와 부탁받은 기도를 적고 날마다 꺼내 기도하는 노트',
    '- [디다코](' + ORIGIN + '/didako/): 묻고 답하며 배우는 성경. 이야기를 읽고 문항을 풀고, 묵상과 질문을 적는 앱',
    '- [텔리오](' + ORIGIN + '/telio/): 맡은 만큼 하고 나머지는 맡기는 하루. 목표와 할 일을 돌보는 앱(준비 중)',
    '- [쓰닷.](' + ORIGIN + '/apps/sseudot/): 사람의 글이 그리운 이들을 위한 글쓰기 쉼터, 쓸수록 물결이 쌓이는 글쓰기 노트(웹에서 사용, 아이폰 앱 준비 중)',
    '- [7리터](https://7liter.com/): 광고, 뉴스, 숫자, 긴 글을 읽고 하루 7문항을 푸는 어른을 위한 문해력 앱(웹에서 사용)',
    '- [Deskmate Games](' + ORIGIN + '/games/): 코이노비아가 만드는 게임 스튜디오. 넘겨넘겨, 허그 파이트, Heroes at the Gate(모두 준비 중)',
    '- [넘겨넘겨](' + ORIGIN + '/games/neomgyeo/): 폰 한 대를 돌려 가며 하는 놀이, 20개는 무료(준비 중)',
    '- [교회](' + ORIGIN + '/church/): 교회 단위로 앱을 쓰는 방법과 약속',
    '- [코이노비아 리포트](' + ORIGIN + '/report/): 우리 교회 건강 검진. 교인들에게 이름 없이 묻고 결과를 보고서로 정리해 드리는 일, 상품과 가격, 견본',
    '- [코이노비아 교육](' + ORIGIN + '/education/): 강사를 부르지 않고 하는 교회 교육. 주일학교 교사와 소그룹 리더, 부모, 성도, 부부의 답에 맞추어 세미나의 발표 자료와 대본, 활동지를 만들어 드리는 일, 주제와 가격, 견본(교사, 리더, 부모, 재정, 결혼)',
    '- [시작한 까닭](' + ORIGIN + '/about/): 왜 시작했는지, 누구를 위해 앱과 책을 만드는지',
    '- [만드는 사람](' + ORIGIN + '/about/maker/): 대표와 부대표 소개, 지키는 가치',
    '- [이름과 로고](' + ORIGIN + '/about/brand/): 이름의 뜻, 워드마크와 로고, 색',
    '- [라이브러리](' + ORIGIN + '/library/): 교사, 소그룹 리더, 대표기도를 맡은 분, 부서 담당자의 물음에 짧게 답하는 글',
    '- [만드는 이야기](' + ORIGIN + '/news/): 앱과 책을 만든 까닭, 새 책과 안내',
    '- [개인정보 처리방침](' + ORIGIN + '/privacy/)', '',
    '## 라이브러리', '', ...LIB.map(p => '- [' + p.title + '](' + ORIGIN + '/library/' + p.id + '/): ' + p.sum), ''];
  shelves.forEach(s => {
    const list = books.filter(b => shelfName(b) === s.name);
    if (!list.length) return;
    l.push('## ' + s.name, '');
    if (s.desc) l.push(s.desc, '');
    list.forEach(b => {
      l.push('- [' + b.title + '](' + ORIGIN + '/books/' + b.id + '/)' + (b.sub ? ': ' + b.sub : ''));
      if (fs.existsSync(path.join(ROOT, 'books', b.id, 'preview', 'index.html'))) l.push('  - 미리보기: [1과 전체 읽기](' + ORIGIN + '/books/' + b.id + '/preview/)');
      (b.files || []).filter(f => Array.isArray(f) && f[0] && f[1]).forEach(f =>
        l.push('  - 자료: [' + f[0] + '](' + (/^https?:/.test(f[1]) ? f[1] : ORIGIN + f[1]) + ')' + (f[2] ? ': ' + f[2] : '')));
    });
    (s.soon || []).filter(Boolean).forEach(x => l.push('- ' + x + ' (준비 중)'));
    l.push('');
  });
  write('llms.txt', l.join('\n'));
})();

// ── 5) 찾기 목록(search.json): [종류, 제목, 설명, 주소]. 위 막대의 돋보기가 이 파일에서 찾아요(tabs.js) ──
(function () {
  const l = [
    ['앱', '코이데', '기도제목을 적고 날마다 꺼내 기도하는 노트', '/koide/'],
    ['앱', '디다코', '묻고 답하며 배우는 성경', '/didako/'],
    ['앱', '텔리오', '맡은 만큼 하고 나머지는 맡기는 하루(준비 중)', '/telio/'],
    ['앱', '쓰닷.', '사람의 글이 그리운 이들을 위한 글쓰기 쉼터', '/apps/sseudot/'],
    ['앱', '7리터', '하루 7분, 속지 않고 읽어내는 힘 기르기', 'https://7liter.com/'],
    ['게임', '넘겨넘겨', '폰 한 대를 돌려 가며 하는 놀이', '/games/neomgyeo/'],
    ['게임', 'Deskmate Games', '넘겨넘겨, 허그 파이트, Heroes at the Gate', '/games/'],
    ['책', '책', '디다코 교재, 칼로스 총서, 파레시아 총서, 자료실', '/books/'],
    ['교회', '모임과 교회에서 쓰기', '공동체와 교회, 분석과 설문, 교회 신청, 이용료', '/church/'],
    ['교육', '교사 세미나', '교사 교육, 강사 없이 하는 세미나, 발표 자료와 대본, 활동지, 주일학교 교사', '/education/?f=teacher'],
    ['교육', '리더 세미나', '리더 교육, 강사 없이 하는 소그룹 세미나, 발표 자료와 대본, 활동지, 구역장, 목자, 셀 리더', '/education/?f=leader'],
    ['교육', '부모 세미나', '부모 교육, 강사 없이 하는 세미나, 아이와 대화, 화 다스리기, 휴대폰 약속, 가정예배', '/education/?f=parent'],
    ['교육', '재정 세미나', '재정 교육, 살림, 가계부, 강사 없이 하는 세미나, 부부 돈 대화, 헌금 계획, 비상금', '/education/?f=money'],
    ['교육', '결혼 세미나', '결혼 교육, 결혼예비학교, 예비부부, 신혼부부, 부부 대화, 부부 싸움, 양가, 네 주 세미나', '/education/?f=marriage'],
    ['리포트', '코이노비아 리포트', '우리 교회 건강 검진, 교회 설문과 결과 분석, 가격, 보고서 견본', '/report/'],
    ['안내', '시작한 까닭', '코이노비아를 왜, 누구를 위해 만드는지', '/about/'],
    ['안내', '만드는 사람', '대표와 부대표 소개, 지키는 가치', '/about/maker/'],
    ['안내', '이름과 로고', '이름의 뜻, 워드마크와 로고, 색', '/about/brand/'],
    ['안내', '라이브러리', '교사, 소그룹 리더, 대표기도를 맡은 분, 부서 담당자의 물음에 짧게 답하는 글', '/library/'],
    ['안내', '만드는 이야기', '앱과 책을 만든 까닭, 새 책과 안내', '/news/'],
    ['안내', '후원 안내', '', '/support/'], ['안내', '개인정보 처리방침', '', '/privacy/'], ['안내', '이용약관', '', '/terms/'], ['안내', '출처', '', '/credits/']
  ];
  books.forEach(b => l.push(['책', b.title, b.sub || '', '/books/' + b.id + '/']));
  BP.WEB.forEach(w => l.push(['자료', w[1], w[2], w[3]]));
  const urls = new Set(BP.WEB.map(w => w[3])), names = new Set();
  books.forEach(b => (b.files || []).filter(f => Array.isArray(f) && f[0] && f[1] && !urls.has(f[1])).forEach(f => {
    const t = f[0].replace(/ (인쇄본|엑셀)$/, '');
    if (!names.has(b.id + t) && !BP.WEB.some(w => w[1] === t)) { names.add(b.id + t); l.push(['자료', t, b.title, '/books/' + b.id + '/#bk-library']); }
  }));
  LIB.forEach(p => l.push(['글', p.title, p.sum, '/library/' + p.id + '/']));
  posts.forEach(p => l.push(['이야기', p.title, p.sum, '/news/' + p.id + '/']));
  write('search.json', '[\n' + l.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
})();

if (CHECK) {
  if (changed.length) { console.error('최신이 아니에요. node tools/make-seo.js 를 돌려 주세요:\n  ' + changed.join('\n  ')); process.exit(1); }
  console.log('모두 최신이에요.');
} else {
  console.log(changed.length ? '고친 파일 ' + changed.length + '개:\n  ' + changed.join('\n  ') : '바뀐 것이 없어요.');
}

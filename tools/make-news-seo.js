#!/usr/bin/env node
// 소식 글을 검색 로봇과 AI 수집 로봇이 읽을 수 있는 HTML 쪽으로 만드는 도구예요(2026-12-08).
//
// 왜 필요한가요?
//   소식 글은 운영자 사이트(admin.koinobia.com)에서 올리면 서버(Supabase)에 저장되고, /news/ 쪽이 접속할 때 서버에서 불러와 그려요.
//   자바스크립트를 실행하지 않는 로봇에게는 글이 없는 빈 쪽으로 보여요.
//   이 도구가 서버의 공개된 글을 읽어 글마다 /news/<글 이름>/ 쪽(HTML)을 만들고, 목록과 RSS(news/feed.xml)도 만들어요.
//
// 언제 돌아가나요?
//   .github/workflows/news-seo.yml 이 하루에 한 번(그리고 [Actions] 탭에서 손으로도) 돌려서, 바뀐 것이 있으면 main에 올려요.
//   운영자 사이트에서 글을 올리면 다음 정기 실행 때(최대 하루 안에) 이 쪽이 생겨요. 바로 반영하려면 [Actions] 탭의 'news-seo' → Run workflow.
//
// 쓰는 법(저장소 맨 위에서, Node 18 이상):
//   node tools/make-news-seo.js                      서버에서 읽어 와 만들어요
//   node tools/make-news-seo.js --from-file 글.json   서버 대신 파일({"items":[...]})로 만들어요(시험용)
//   만든 뒤 `node tools/make-seo.js`를 이어서 돌려 sitemap.xml에 새 쪽을 넣어요(워크플로가 같이 해요).
// 서버에 닿지 못하거나 글이 하나도 안 오면 아무것도 지우지 않고 그대로 끝내요.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://koinobia.com';
const MARK = '<!-- news-seo:generated -->'; // 이 도구가 만든 쪽에만 있는 표시(지울 때 구분해요)

function load(file) {
  const sb = { window: {}, localStorage: { getItem() { return null; }, setItem() {} } };
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), sb);
  return sb.window;
}
const C = load('site.js').KOINOBIA;
const B = load('blog.js').KoinobiaBlog;

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function ldJson(obj) { return '<script type="application/ld+json">' + JSON.stringify(obj).replace(/</g, '\\u003c') + '</script>'; }
function day(d) { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(d || ''); return m ? m[1] + '년 ' + (+m[2]) + '월 ' + (+m[3]) + '일' : ''; }
function plain(s) { return String(s || '').replace(/\*\*|[*_`#>]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim(); }

async function getItems() {
  const i = process.argv.indexOf('--from-file');
  if (i > 0) return JSON.parse(fs.readFileSync(process.argv[i + 1], 'utf8')).items;
  const api = C.newsApi;
  const r = await fetch(api.url.replace(/\/+$/, '') + '/rest/v1/rpc/news_public_list', {
    method: 'POST', headers: { apikey: api.key, 'Content-Type': 'application/json' }, body: '{}'
  });
  if (!r.ok) throw new Error('서버가 ' + r.status + '을 돌려줬어요');
  const j = await r.json();
  if (!j || !Array.isArray(j.items)) throw new Error('글 목록 모양이 달라요');
  return j.items;
}

// 글 한 편의 본문 아래에 붙는 사진(앱 화면)과 참고 자료. /news/ 쪽과 같은 규칙으로 걸러요
function shots(images, ids) {
  if (!Array.isArray(images) || !images.length) return '';
  const f = images.map(p => {
    if (!Array.isArray(p) || p.length < 2) return '';
    const src = String(p[0] || ''), cap = String(p[1] || '');
    if (!src.startsWith('/screens/') || !src.endsWith('.jpg') || src.includes('..')) return '';
    return '<figure><img src="' + esc(src) + '" alt="' + esc(cap) + '" loading="lazy" decoding="async"><figcaption>' + esc(cap) + '</figcaption></figure>';
  }).join('');
  return f ? '<div class="note-shots" aria-label="사진">' + f + '</div>' : '';
}
function sources(v) {
  if (!v || !v.length) return '';
  return '<div class="src"><b>참고 자료</b><ul>' + [].concat(v).map(r => '<li>' + B.inline(r) + '</li>').join('') + '</ul></div>';
}
// 본문 안의 사진은 /news/ 쪽에서는 눌러서 크게 열리는 단추인데, 이 정적 쪽에는 그 스크립트가 없어서 단추를 벗기고 사진만 남겨요
function noZoom(html) { return html.replace(/<button type="button" class="shot-open"[^>]*>(<img[^>]*>)<\/button>/g, '$1'); }
// 본문 안의 [글자](#다른-글) 링크는 그 글의 쪽으로, 없는 글이면 /news/#글 로 보내요
function fixLinks(html, ids) {
  return html.replace(/href="#([\w-]+)"/g, (m, id) => 'href="' + (ids.has(id) ? '/news/' + id + '/' : '/news/#' + id) + '"');
}

// 쪽의 머리·꼬리는 지금 /news/ 쪽에서 가져와요(스타일 파일 버전 번호가 바뀌어도 따라가요)
const newsIndex = fs.readFileSync(path.join(ROOT, 'news/index.html'), 'utf8');
const assets = (re) => { const m = re.exec(newsIndex); if (!m) throw new Error('news/index.html에서 못 찾았어요: ' + re); return m[0]; };
const HEAD_LINKS = [
  /<link rel="icon" href="\/icons\/favicon\.svg"[^>]*>/, /<link rel="icon" href="\/icons\/favicon-32\.png"[^>]*>/,
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">/, /<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/,
  /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, /<link rel="stylesheet" href="\/page\.css[^>]*>/, /<link rel="stylesheet" href="\/tabs\.css[^>]*>/
].map(assets).join('\n');
const SCRIPTS = [/<script src="\/site\.js[^>]*><\/script>/, /<script src="\/tabs\.js[^>]*><\/script>/].map(assets).join('\n');

function page(n, ids) {
  const url = ORIGIN + '/news/' + n.id + '/';
  const isNote = n.type === 'note';
  const desc = plain(n.summary) || plain(B.lead(n.body)) || n.title;
  const first = (n.images || []).find(p => Array.isArray(p) && String(p[0] || '').startsWith('/screens/'));
  const image = first ? ORIGIN + first[0] : ORIGIN + '/og.png';
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: n.title, description: desc, inLanguage: 'ko', url: url,
    mainEntityOfPage: url, image: image, publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' }
  };
  if (n.date) { ld.datePublished = n.date; }
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: '소식', item: ORIGIN + '/news/' },
      { '@type': 'ListItem', position: 3, name: n.title, item: url }
    ]
  };
  const pill = isNote ? '<span class="pill">' + esc((n.app ? n.app + ' ' : '') + '개발 노트') + '</span>'
    : (n.date ? '<time datetime="' + esc(n.date) + '">' + day(n.date) + '</time>' : '') + (n.tag ? '<span class="pill">' + esc(n.tag) + '</span>' : '');
  const title = n.title + ' · 소식 · 코이노비아';
  return '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    '<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(desc) + '">\n<meta name="theme-color" content="#F4EFE4">\n' +
    '<meta property="og:type" content="article">\n<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n' +
    '<meta property="og:image" content="' + esc(image) + '">\n<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' +
    HEAD_LINKS + '\n' + ldJson(ld) + '\n' + ldJson(crumbs) + '\n</head>\n<body data-tab="news">\n' +
    '<header class="nav gut">\n  <div class="nav-in box">\n    <a class="brand" href="/" id="brand" aria-label="코이노비아 홈"></a>\n    <nav class="toplinks" id="toplinks" aria-label="메뉴"></nav>\n  </div>\n</header>\n' +
    '<main class="gut">\n  <div class="news-wrap" style="display:block;max-width:760px;padding-top:24px">\n    <div class="news-main">\n' +
    '    <article class="card prose news-item ' + (isNote ? 'note' : 'notice') + '">\n      ' + pill + '\n      <h1 class="h2">' + esc(n.title) + '</h1>\n' +
    (n.summary ? '      <p class="sum">' + B.inline(n.summary) + '</p>\n' : '') +
    fixLinks(noZoom(B.md(n.body)), ids) + '\n' + shots(n.images) + sources(n.source) + '\n<p><a href="/news/">← 소식 목록으로</a></p>\n    </article>\n    </div>\n  </div>\n</main>\n' +
    '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
    SCRIPTS + '\n</body>\n</html>\n';
}

function replaceBlock(html, name, inner, anchorRe) {
  const s = '<!-- seo:' + name + ':start -->', e = '<!-- seo:' + name + ':end -->';
  const block = s + inner + e;
  const i = html.indexOf(s), j = html.indexOf(e);
  if (i >= 0 && j > i) return html.slice(0, i) + block + html.slice(j + e.length);
  if (!anchorRe.test(html)) throw new Error('news/index.html에서 자리를 못 찾았어요: ' + anchorRe);
  return html.replace(anchorRe, m => m + block);
}

(async () => {
  let items;
  try { items = await getItems(); } catch (e) { console.error('글을 읽지 못해 그대로 둡니다:', e.message); process.exit(0); }
  const posts = B.toNews(items).filter(n => /^[A-Za-z0-9_-]+$/.test(n.id));
  if (!posts.length) { console.error('공개된 글이 하나도 없어서 그대로 둡니다.'); process.exit(0); }
  // 날짜 있는 글(공지)은 최근순으로 위에, 노트는 그 아래에 서버가 준 순서대로
  posts.sort((a, b) => (!a.date !== !b.date) ? (a.date ? -1 : 1) : String(b.date || '').localeCompare(String(a.date || '')));
  const ids = new Set(posts.map(p => p.id));

  // 글마다 쪽 만들기
  const newsDir = path.join(ROOT, 'news');
  let changed = 0;
  posts.forEach(n => {
    const dir = path.join(newsDir, n.id), f = path.join(dir, 'index.html');
    // 손으로 만든 쪽(표시 없음)은 덮어쓰지 않아요
    if (fs.existsSync(f) && !fs.readFileSync(f, 'utf8').includes(MARK)) { console.warn('건너뜀(손으로 만든 쪽):', n.id); return; }
    const html = page(n, ids);
    if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === html) return;
    fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(f, html); changed++;
  });
  // 서버에서 사라진 글의 쪽 지우기(이 도구가 만든 것만)
  fs.readdirSync(newsDir, { withFileTypes: true }).forEach(d => {
    const f = path.join(newsDir, d.name, 'index.html');
    if (d.isDirectory() && !ids.has(d.name) && fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(MARK)) {
      fs.rmSync(path.join(newsDir, d.name), { recursive: true }); changed++; console.log('지움:', d.name);
    }
  });

  // 목록 쪽의 HTML 목록(자바스크립트가 없을 때 보이고, 있으면 /news/ 쪽 코드가 새로 그려요)
  const list = '\n<div data-seo-static>\n<ul>\n' + posts.map(n =>
    '<li><a href="/news/' + n.id + '/">' + esc(n.title) + '</a>' + (n.date ? ' (' + day(n.date) + ')' : '') +
    (n.summary ? ': ' + esc(plain(n.summary)) : '') + '</li>').join('\n') + '\n</ul>\n</div>\n';
  let html = fs.readFileSync(path.join(newsDir, 'index.html'), 'utf8');
  const next = replaceBlock(html, 'static', list, /<div class="body" id="list">/);
  if (next !== html) { fs.writeFileSync(path.join(newsDir, 'index.html'), next); changed++; }

  // RSS
  const rss = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n<title>코이노비아 소식</title>\n<link>' + ORIGIN + '/news/</link>\n' +
    '<description>코이노비아의 안내, 새 책, 앱 이야기</description>\n<language>ko</language>\n' +
    posts.map(n => '<item><title>' + esc(n.title) + '</title><link>' + ORIGIN + '/news/' + n.id + '/</link><guid>' + ORIGIN + '/news/' + n.id + '/</guid>' +
      (n.date ? '<pubDate>' + new Date(n.date + 'T00:00:00+09:00').toUTCString() + '</pubDate>' : '') +
      '<description>' + esc(plain(n.summary) || plain(B.lead(n.body))) + '</description></item>').join('\n') + '\n</channel>\n</rss>\n';
  const rf = path.join(newsDir, 'feed.xml');
  if (!fs.existsSync(rf) || fs.readFileSync(rf, 'utf8') !== rss) { fs.writeFileSync(rf, rss); changed++; }

  console.log('글 ' + posts.length + '편, 바뀐 파일 ' + changed + '개');
})();

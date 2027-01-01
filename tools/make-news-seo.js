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
//   node tools/make-news-seo.js --from-pages          이미 만들어 둔 쪽의 글로 모양만 새로 입혀요(서버에 닿지 않는 곳에서 디자인을 바꿀 때)
//   만든 뒤 python3 tools/make-small.py(작은 사진)와 node tools/make-seo.js(소식 목록, 찾기 목록, sitemap.xml)를 이어서 돌려요(워크플로가 같이 해요).
// 서버에 닿지 못하거나 글이 하나도 안 오면 아무것도 지우지 않고 그대로 끝내요.
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://koinobia.com';
const frame = require('./frame.js');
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

// 목록에는 첫 문장만 보여요
function short(s) { const m = /^.{12,}?[.?!](?=\s|$)/.exec(s); return m ? m[0] : s; }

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
// 본문 안의 [글자](#다른-글) 링크는 그 글의 쪽으로, 없는 글이면 /news/read/#글 로 보내요
function fixLinks(html, ids) {
  return html.replace(/href="#([\w-]+)"/g, (m, id) => 'href="' + (ids.has(id) ? '/news/' + id + '/' : '/news/read/#' + id) + '"');
}

// 글 한 편을 쪽에 넣을 조각들로 바꿔요. 분류(공지·책·앱·이야기)와 사진 고르기는 /news/ 쪽과 같이 blog.js의 규칙을 써요
function toPost(n, ids) {
  const sum = plain(n.summary) || plain(B.lead(n.body));
  return {
    id: n.id, cat: B.cat(n), app: n.type === 'note' ? n.app || '' : '', date: n.date || '', title: n.title, sum: sum, desc: sum || n.title, pics: B.pics(n),
    lead: n.summary ? B.inline(n.summary) : '', body: fixLinks(noZoom(B.md(n.body)), ids) + '\n' + shots(n.images) + sources(n.source)
  };
}
// 만들어 둔 쪽에서 글을 되읽어요(--from-pages). 차례는 feed.xml에 적힌 대로예요
function fromPages() {
  const un = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const pick = (re, h) => (re.exec(h) || [])[1] || '';
  const feed = fs.readFileSync(path.join(ROOT, 'news/feed.xml'), 'utf8');
  return [...feed.matchAll(/<guid>[^<]*\/news\/([\w-]+)\/<\/guid>/g)].map(m => {
    const h = fs.readFileSync(path.join(ROOT, 'news', m[1], 'index.html'), 'utf8');
    const art = pick(/<article[^>]*>([\s\S]*?)<\/article>/, h), note = / 개발 노트<\/(?:span|small)>/.test(art) || /data-note/.test(h);
    const body = pick(/<!-- post -->([\s\S]*?)<!-- \/post -->/, art) || pick(/(?:<\/h1>)(?:\s*<p class="sum">[\s\S]*?<\/p>)?\n([\s\S]*?)\n<p><a href="\/news\/">/, art);
    const lead = pick(/<p class="sum">([\s\S]*?)<\/p>/, art), desc = un(pick(/<meta name="description" content="([^"]*)"/, h));
    const tag = pick(/<span class="pill">([^<]*)</, art);
    return {
      id: m[1], cat: pick(/<body[^>]*data-cat="([^"]*)"/, h) || B.cat({ type: note ? 'note' : 'notice', tag: tag }), app: note ? pick(/(코이데|디다코|텔리오) 개발 노트/, art) : '',
      date: pick(/<time datetime="([^"]*)"/, art), title: un(pick(/<h1[^>]*>([\s\S]*?)<\/h1>/, art)), sum: desc, desc: desc,
      pics: [...body.matchAll(/<img src="(\/screens\/[^"]*)"/g)].map(x => x[1]), lead: lead, body: body.trim()
    };
  });
}

// 사진 자리를 미리 잡아 두려고 jpg의 가로와 세로를 읽어 img에 적어요. 사진이 뜰 때 글이 밀리지 않아요. --r(가로÷세로)과 --w(실제 크기, 두 배로 찍어서 폭의 절반)는 page.css가 사진 크기를 정할 때 써요
function sized(html) {
  return html.replace(/(<img src="(\/screens\/[^"]*\.jpg)")(?: width="\d+" height="\d+")?(?: style="--r:[^"]*")?/g, (m, img, src) => {
    const f = path.join(ROOT, src);
    if (!fs.existsSync(f)) return m;
    const b = fs.readFileSync(f);
    for (let i = 2; i < b.length - 9; i += 2 + b.readUInt16BE(i + 2)) {
      if (b[i] !== 0xff) return m;
      if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2) {
        const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7);
        return img + ' width="' + w + '" height="' + h + '" style="--r:' + +(w / h).toFixed(3) + ';--w:' + Math.round(w / 2) + 'px"';
      }
    }
    return m;
  });
}

function page(p, prev, next) {
  const url = ORIGIN + '/news/' + p.id + '/';
  const image = ORIGIN + (p.pics[0] || '/og.png');
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.desc, inLanguage: 'ko', url: url,
    mainEntityOfPage: url, image: image, publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' }
  };
  if (p.date) { ld.datePublished = p.date; }
  const crumbs = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' },
      { '@type': 'ListItem', position: 2, name: '만드는 이야기', item: ORIGIN + '/news/' },
      { '@type': 'ListItem', position: 3, name: p.title, item: url }
    ]
  };
  const title = p.title + ' · 만드는 이야기 · 코이노비아';
  const near = [prev, next].filter(Boolean).map(n => '<a href="/news/' + n.id + '/"><small>' + n.cat + '</small><b>' + esc(n.title) + '</b></a>').join('');
  return frame.apply('<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' +
    '<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(p.desc) + '">\n<meta name="theme-color" content="#FFFFFF">\n' +
    '<meta property="og:type" content="article">\n<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(p.desc) + '">\n' +
    '<meta property="og:image" content="' + esc(image) + '">\n<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' +
    '<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="/icons/favicon-32.png" type="image/png" sizes="32x32">\n' +
    '<link rel="stylesheet" href="/page.css?v=0">\n<link rel="stylesheet" href="/tabs.css?v=0">\n' + ldJson(ld) + '\n' + ldJson(crumbs) + '\n</head>\n' +
    '<body data-tab="news" data-cat="' + p.cat + '">\n<header class="nav"></header>\n<main class="gut">\n<article class="post prose">\n' +
    '<small class="post-cat">' + esc(p.app ? p.app + ' 개발 노트' : p.cat) + '</small>\n<h1>' + esc(p.title) + '</h1>\n' +
    (p.lead ? '<p class="sum">' + p.lead + '</p>\n' : '') + (p.date ? '<time datetime="' + p.date + '">' + day(p.date) + '</time>\n' : '') +
    '<!-- post -->' + sized(p.body) + '<!-- /post -->\n</article>\n<nav class="near" aria-label="다른 글">' + near + '<a class="all" href="/news/">글 모두 보기</a></nav>\n</main>\n' +
    '<footer class="foot "></footer>\n<script src="/tabs.js?v=0"></script>\n</body>\n</html>\n');
}

(async () => {
  let posts;
  if (process.argv.includes('--from-pages')) posts = fromPages();
  else {
    let items;
    try { items = await getItems(); } catch (e) { console.error('글을 읽지 못해 그대로 둡니다:', e.message); process.exit(0); }
    const list = B.toNews(items).filter(n => /^[A-Za-z0-9_-]+$/.test(n.id));
    // 날짜 있는 글(공지)은 최근순으로 위에, 노트는 그 아래에 서버가 준 순서대로
    list.sort((a, b) => (!a.date !== !b.date) ? (a.date ? -1 : 1) : String(b.date || '').localeCompare(String(a.date || '')));
    const all = new Set(list.map(p => p.id));
    posts = list.map(n => toPost(n, all));
  }
  if (!posts.length) { console.error('공개된 글이 하나도 없어서 그대로 둡니다.'); process.exit(0); }
  const ids = new Set(posts.map(p => p.id));

  // 글마다 쪽 만들기
  const newsDir = path.join(ROOT, 'news');
  let changed = 0;
  posts.forEach((n, i) => {
    const dir = path.join(newsDir, n.id), f = path.join(dir, 'index.html');
    // 손으로 만든 쪽(표시 없음)은 덮어쓰지 않아요
    if (fs.existsSync(f) && !fs.readFileSync(f, 'utf8').includes(MARK)) { console.warn('건너뜀(손으로 만든 쪽):', n.id); return; }
    const html = page(n, posts[i - 1], posts[i + 1]);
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

  // 목록에 쓰는 글 정보. /news/ 쪽의 목록과 찾기 목록은 tools/make-seo.js가 이 파일로 만들어요
  const lf = path.join(newsDir, 'list.json');
  const lt = JSON.stringify(posts.map(p => ({ id: p.id, cat: p.cat, title: p.title, sum: short(p.sum), pics: p.pics.slice(0, 2) })), null, 1) + '\n';
  if (!fs.existsSync(lf) || fs.readFileSync(lf, 'utf8') !== lt) { fs.writeFileSync(lf, lt); changed++; }

  // RSS
  const rss = '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n<title>코이노비아, 만드는 이야기</title>\n<link>' + ORIGIN + '/news/</link>\n' +
    '<description>코이노비아의 안내, 새 책, 앱 이야기</description>\n<language>ko</language>\n' +
    posts.map(n => '<item><title>' + esc(n.title) + '</title><link>' + ORIGIN + '/news/' + n.id + '/</link><guid>' + ORIGIN + '/news/' + n.id + '/</guid>' +
      (n.date ? '<pubDate>' + new Date(n.date + 'T00:00:00+09:00').toUTCString() + '</pubDate>' : '') +
      '<description>' + esc(n.sum) + '</description></item>').join('\n') + '\n</channel>\n</rss>\n';
  const rf = path.join(newsDir, 'feed.xml');
  if (!fs.existsSync(rf) || fs.readFileSync(rf, 'utf8') !== rss) { fs.writeFileSync(rf, rss); changed++; }

  console.log('글 ' + posts.length + '편, 바뀐 파일 ' + changed + '개');
})();

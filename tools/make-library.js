#!/usr/bin/env node
// 라이브러리(/library/)의 목록 쪽과 글 쪽을 만드는 도구예요(2026-12-25).
//
//   node tools/make-library.js          library/ 안의 쪽을 새로 만들어요
//   node tools/make-library.js --check  최신인지만 봐요(어긋나면 종료 코드 1)
//
// 글을 더하는 법
//   1) tools/library/<글 이름>.html 에 본문을 써요. 첫 문단은 <p class="ans">로 바로 답하고, <!-- 그림 --> 자리에 그림이 들어가요
//   2) tools/library/list.js 에 한 줄을 더해요. 새 그림이 필요하면 tools/library/pics.js 에 그려요
//   3) node tools/make-library.js, node tools/make-library-share.js(공유 그림), node tools/make-seo.js 를 차례로 돌려요
// library/ 안의 HTML은 이 도구가 만든 것이라 손으로 고치지 않아요.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://koinobia.com';
const CHECK = process.argv.includes('--check');
const { apply, V } = require('./frame.js');
const { TOPICS, POSTS } = require('./library/list.js');
const PICS = require('./library/pics.js');

// 교회에서 무언가를 맡은 분(교사, 리더, 대표기도를 맡은 분, 부서 담당자)을 위한 쪽이에요(2027-01-02)
const HEAD = '맡은 일 앞에서 막막할 때';
const INTRO = '가르치고, 모임을 이끌고, 기도하는 분들의 물음에 짧게 답합니다.';
// 글 끝에 넣는 글쓴이 소개예요. 만드는 사람 쪽(/about/maker/)의 첫 문장은 두 사람 소개라 "돕는 사람들"로 끝나요(2027-01-02)
const ME = '배움과 가르침을 연구하고 사람이 서로 마주 앉도록 돕는 사람, <b>이준유</b>입니다.';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>';
const day = d => { const [y, m, x] = d.split('-').map(Number); return y + '년 ' + m + '월 ' + x + '일'; };
const pic = p => { if (!PICS[p.pic]) throw new Error(p.id + ': 그림 ' + p.pic + '이 없어요'); return PICS[p.pic]; };

function shell(o) {
  const url = ORIGIN + o.url, title = esc(o.title + ' · 코이노비아');
  return apply(`<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<!-- tools/make-library.js가 만들어요. 손으로 고치지 마세요 -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="theme-color" content="#FFFFFF">
<meta property="og:type" content="${o.type}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="${ORIGIN}/library/share/${o.share}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${url}">
<link rel="icon" href="/icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icons/favicon-32.png" type="image/png" sizes="32x32">
<link rel="preload" href="/fonts/pretendard-a.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/tabs.css?v=${V}">
<link rel="stylesheet" href="/look.css?v=${V}">
<link rel="stylesheet" href="/library.css?v=${V}">
${o.ld.map(ld).join('\n')}
</head>
<body data-tab="library">
<!-- frame:top --><!-- /frame:top -->
<main>
${o.main}
</main>
<!-- frame:foot --><!-- /frame:foot -->
<script src="/tabs.js?v=${V}"></script>${o.js ? `\n<script src="/library.js?v=${V}"></script>` : ''}
</body>
</html>
`);
}

const crumbs = list => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: ORIGIN + x[1] })) });

function listPage() {
  const big = POSTS[0];
  const card = p => p === big
    ? `<a class="big" href="/library/${p.id}/"><div><h3>${esc(p.title)}</h3><p>${esc(p.sum)}</p></div>${pic(p)}</a>`
    : `<a class="cd${p.wide ? ' wide' : ''}" href="/library/${p.id}/"><span class="pic${p.pic === 'dots' ? ' pd' : ''}">${pic(p)}</span><h3>${esc(p.title)}</h3><p>${esc(p.sum)}</p></a>`;
  const part = t => {
    const list = POSTS.filter(p => p.topic === t.name), top = list.filter(p => p === big), rest = list.filter(p => p !== big);
    return `<div class="w sit" data-c="${t.name}"><h2>${t.name}</h2><p class="who">${t.who}</p>
${top.map(card).join('')}<div class="gd">
${rest.map(card).join('\n')}
</div></div>`;
  };
  const main = `<section class="top"><p class="lbl">라이브러리</p><h1>${HEAD}</h1><p class="s">${INTRO}</p>
<div class="chips tp" id="tp">${['전체', ...TOPICS.map(t => t.name)].map((x, i) => `<button type="button" aria-pressed="${!i}">${x}</button>`).join('')}</div>
${TOPICS.map(part).join('\n')}
</section>`;
  return shell({
    url: '/library/', title: '라이브러리', type: 'website', desc: HEAD + ', ' + INTRO, share: big.id, main, js: true,
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: '라이브러리', description: INTRO, inLanguage: 'ko', url: ORIGIN + '/library/',
      hasPart: POSTS.map(p => ({ '@type': 'Article', headline: p.title, url: ORIGIN + '/library/' + p.id + '/' })) },
    crumbs([['코이노비아', '/'], ['라이브러리', '/library/']])]
  });
}

function postPage(p, i) {
  const body = fs.readFileSync(path.join(__dirname, 'library', p.id + '.html'), 'utf8').trim().replace('<!-- 그림 -->', () => `<div class="fig">${pic(p)}</div>`);
  // 이어서 읽을 글 두 편: 같은 상황을 먼저, 모자라면 목록의 다음 글
  const next = POSTS.slice(i + 1).concat(POSTS.slice(0, i));
  const more = next.filter(x => x.topic === p.topic).concat(next.filter(x => x.topic !== p.topic)).slice(0, 2);
  const url = '/library/' + p.id + '/';
  const main = `<article class="rd"><a class="bk0" href="/library/">라이브러리</a>
<small>${p.topic}</small><h1>${esc(p.title)}</h1>
${body}
<p class="by">${ME} <a href="/about/maker/">소개 보기</a></p>
<p class="day"><time datetime="${p.updated || p.date}">${day(p.updated || p.date)}</time>${p.updated ? '에 고쳤습니다.' : '에 썼습니다.'}</p>
<nav class="mo" aria-label="이어서 읽기">${more.map(x => `<a href="/library/${x.id}/"><small>${x.topic}</small><b>${esc(x.title)}</b></a>`).join('')}<a class="all" href="/library/">글 모두 보기</a></nav>
</article>`;
  return shell({
    url, title: p.title, type: 'article', desc: p.sum, share: p.id, main, js: /id="n"/.test(body),
    ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.sum, articleSection: p.topic, inLanguage: 'ko', url: ORIGIN + url, mainEntityOfPage: ORIGIN + url,
      image: ORIGIN + '/library/share/' + p.id + '.png', datePublished: p.date, dateModified: p.updated || p.date,
      author: { '@type': 'Person', name: '이준유', url: ORIGIN + '/about/maker/' }, publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' } },
    crumbs([['코이노비아', '/'], ['라이브러리', '/library/'], [p.title, url]])]
  });
}

module.exports = { POSTS, INTRO };

if (require.main === module) {
  const bad = [];
  const write = (rel, text) => {
    const f = path.join(ROOT, rel);
    if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') === text) return;
    bad.push(rel);
    if (!CHECK) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); }
  };
  const ids = new Set();
  POSTS.forEach(p => {
    if (!/^[a-z0-9-]+$/.test(p.id) || ids.has(p.id)) throw new Error('글 이름을 확인해 주세요: ' + p.id);
    if (!TOPICS.some(t => t.name === p.topic)) throw new Error(p.id + ': 상황을 확인해 주세요: ' + p.topic);
    ids.add(p.id);
    if (!fs.existsSync(path.join(ROOT, 'library/share', p.id + '.png'))) console.warn('공유 그림이 없어요(node tools/make-library-share.js):', p.id);
  });
  write('library/index.html', listPage());
  POSTS.forEach((p, i) => write('library/' + p.id + '/index.html', postPage(p, i)));
  if (CHECK && bad.length) { console.error('최신이 아니에요. node tools/make-library.js 를 돌려 주세요:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log(CHECK ? '라이브러리가 최신이에요.' : '글 ' + POSTS.length + '편, 바뀐 쪽 ' + bad.length + '개');
}

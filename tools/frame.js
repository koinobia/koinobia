#!/usr/bin/env node
// 모든 쪽이 같이 쓰는 틀(위 막대, 맨 아래, 글꼴, 파일 번호)을 한 곳에서 관리하는 도구예요(2026-12-24 새 디자인).
//
//   node tools/frame.js          모든 쪽의 위 막대·맨 아래·파일 번호를 이 파일대로 맞춰요
//   node tools/frame.js --check  맞춰져 있는지만 봐요(어긋나면 종료 코드 1)
//
// 메뉴 이름이나 주소를 바꾸려면 아래 MENU를, 맨 아래 링크는 FOOT을 고친 뒤 이 도구를 돌려요.
// 휴대폰의 '더 보기' 메뉴와 찾기 창은 tabs.js가 누를 때 만들어요(거기에도 메뉴 목록이 있어요).
// page.css·tabs.css·look.css·books.css·library.css·tabs.js·look.js·library.js·site.js 같은 같이 쓰는 파일을 고치면 아래 V를 바꾸고 이 도구를 돌려요.
// 책·소식 쪽을 만드는 다른 도구들은 저장하기 전에 apply()를 불러요. 그래서 따로 돌리지 않아도 새 쪽에 같은 틀이 들어가요.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const V = '20270103a';
// 디다코 앱 주소. 앱이 didako.koinobia.com으로 옮겨 가면 이 한 줄만 바꾸고 node tools/frame.js, node tools/make-seo.js를 돌려요.
// data-app="didako" 링크(뒤의 #church 등은 그대로), 화면 그림의 주소 칸, JS의 /* 디다코 주소 */ 자리가 모두 따라 바뀌어요
const DIDAKO = 'https://dokima.koinobia.com/';
const MAIL = 'koinobia.admin@gmail.com';
const MENU = [
  ['home', '홈', '/'], ['apps', '앱', '/apps/'], ['edu', '교육', '/education/'], ['report', '리포트', '/report/'], ['books', '책', '/books/'],
  ['library', '라이브러리', '/library/'], ['news', '만드는 이야기', '/news/']
];
const FOOT = [
  ['후원 안내', '/support/'], ['문의', 'mailto:' + MAIL],
  ['개인정보 처리방침', '/privacy/'], ['이용약관', '/terms/'], ['출처', '/credits/'], ['Deskmate Games', '/games/']
];

const svg = d => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">' + d + '</svg>';
function top(tab) {
  return '<!-- frame:top --><header class="nav"><a class="logo" href="/" aria-label="코이노비아 홈"></a><nav aria-label="메뉴">' +
    MENU.map(m => '<a href="' + m[2] + '"' + (m[0] === tab ? ' aria-current="page"' : '') + '>' + m[1] + '</a>').join('') +
    '</nav><div class="ibs"><button type="button" class="ib" data-d="ds" aria-label="찾기">' + svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>') +
    '</button><button type="button" class="ib mb" data-d="dm" aria-label="메뉴 더 보기">' + svg('<path d="M4 9h16M4 15h16"/>') + '</button></div></header><!-- /frame:top -->';
}
const bottom = '<!-- frame:foot --><footer class="site"><span>' + FOOT.map(f => '<a href="' + f[1] + '">' + f[0] + '</a>').join('') + '</span></footer><!-- /frame:foot -->';

// 쪽 하나에 틀을 입혀요. 틀을 쓰지 않는 쪽(studio, 설문 화면 등)은 그대로 돌려줘요
function apply(html) {
  const T = /<!-- frame:top -->[\s\S]*?<!-- \/frame:top -->|<header class="nav[ "][\s\S]*?<\/header>/;
  const F = /<!-- frame:foot -->[\s\S]*?<!-- \/frame:foot -->|<footer class="foot[ "][\s\S]*?<\/footer>/;
  if (!T.test(html)) return html;
  const tab = (/<body[^>]*data-tab="([^"]*)"/.exec(html) || [])[1] || '';
  html = html.replace(T, () => top(tab)).replace(F, () => bottom);
  // 예전 글꼴(고운바탕·함렛·IBM Plex)은 더 쓰지 않아요. 원어 글꼴(Noto)은 남겨요
  html = html.replace(/\n?<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^"]*Gowun[^"]*">/g, '');
  if (!/fonts\.googleapis\.com\/css/.test(html)) html = html.replace(/\n?<link rel="preconnect" href="https:\/\/fonts\.[^>]*>/g, '');
  html = html.replace(/(<meta name="theme-color" content=")[^"]*/, '$1#FFFFFF');
  if (!html.includes('/fonts/pretendard-a.woff2')) {
    html = html.replace(/(<link rel="stylesheet" href="\/?(?:page|tabs)\.css)/, '<link rel="preload" href="/fonts/pretendard-a.woff2" as="font" type="font/woff2" crossorigin>\n$1');
  }
  html = html.replace(/(<a\b[^>]*data-app="didako"[^>]*href=")https:\/\/[^/"]+\//g, '$1' + DIDAKO);
  html = html.replace(/(<div class="wb didako"[\s\S]*?<div class="wa">[\s\S]*?<\/svg>)[a-z.]+(<\/span>)/g, '$1' + new URL(DIDAKO).host + '$2');
  // 링크 미리보기 그림. 그림을 새로 만들면 번호를 바꿔요(카카오톡 등이 예전 그림을 기억하고 있어서)
  html = html.replace(/(<meta property="og:image" content="https:\/\/koinobia\.com\/og\.png)[^"]*/, '$1?v=20270103a');
  return html.replace(/((?:page|tabs|look|books|support|library|report\/report|apps\/apps)\.css|(?:site|tabs|look|books|blog|list|preview|support|library|report\/order)\.js)\?v=[\w-]+/g, '$1?v=' + V);
}

function pages(dir, out) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(d => {
    if (d.name === 'node_modules' || d.name[0] === '.') return;
    const f = path.join(dir, d.name);
    if (d.isDirectory()) pages(f, out); else if (d.name.endsWith('.html')) out.push(f);
  });
  return out;
}

module.exports = { apply, V, MENU, FOOT, DIDAKO };

if (require.main === module) {
  const check = process.argv.includes('--check');
  const bad = pages(ROOT, []).filter(f => {
    const a = fs.readFileSync(f, 'utf8'), b = apply(a);
    if (a !== b && !check) fs.writeFileSync(f, b);
    return a !== b;
  }).map(f => path.relative(ROOT, f));
  ['books.js', 'report/box/box.js'].forEach(n => {
    const p = path.join(ROOT, n), a = fs.readFileSync(p, 'utf8'), b = a.replace(/(\/\* 디다코 주소 \*\/ ')[^']*/g, '$1' + DIDAKO);
    if (a === b) return;
    bad.push(n); if (!check) fs.writeFileSync(p, b);
  });
  if (check && bad.length) { console.error('틀이 어긋난 쪽이 있어요. node tools/frame.js 를 돌려 주세요:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log(check ? '모든 쪽의 틀이 같아요.' : '맞춘 쪽 ' + bad.length + '개');
}

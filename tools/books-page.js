// 책과 교육의 책장, 자료실, 흐르는 책 줄, 소식 목록의 HTML을 만들어요(2026-12-24 새 디자인). tools/make-seo.js가 불러 써요.
// 책 정보는 모두 site.js의 books와 bookShelves에서 와요. 새 책을 더하면 여기를 고치지 않아도 책장과 자료실에 나와요.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 홈과 디다코 쪽에서 천천히 흐르는 책의 차례. 여기에 없는 새 책은 맨 앞에 저절로 들어가요
const FLOW_DIDAKO = ['feasts', 'second-temple', 'creeds', 'lords-prayer', 'gospel', 'trinity', 'hebrew-eyes', 'jesus-walk', 'family', 'heresy', 'hebrew-basics', 'greek-basics',
  'church-path-1', 'church-path-2', 'church-path-3', 'church-path-4', 'church-path-5'];
const FLOW_KALOS = ['edu-data-1', 'isd', 'science-of-learning', 'salim-economics', 'capital-1', 'edu-data-2', 'church-edu', 'edu-concepts', 'capital-2', 'edu-product'];
// 디다코 교재의 분류. site.js의 kind가 이 이름과 다르면 아래 KIND로 모아요
const GROUPS = [
  ['믿음의 기초', ['gospel', 'lords-prayer', 'creeds', 'trinity', 'heresy']],
  ['성경의 세계', ['feasts', 'second-temple', 'hebrew-eyes', 'hebrew-basics', 'greek-basics']],
  ['교회사', ['church-path-1', 'church-path-2', 'church-path-3', 'church-path-4', 'church-path-5']],
  ['가정예배', ['family', 'jesus-walk']]
];
// 자료실에서 한 칸으로 묶는 책들: [첫 책, 묶는 책들, 보이는 이름]
const SETS = [
  ['church-path-1', ['church-path-1', 'church-path-2', 'church-path-3', 'church-path-4', 'church-path-5'], '한 교회의 길 1~5권'],
  ['capital-1', ['capital-1', 'capital-2'], '그리스도인을 위한 『자본』 강의 1, 2권']
];
// 자료실의 차례. 받을 것이 많은 책이 먼저예요. 여기에 없는 책은 뒤에 이어져요
const LIB_ORDER = ['feasts', 'creeds', 'hebrew-basics', 'greek-basics', 'church-path-1', 'gospel', 'lords-prayer', 'trinity', 'heresy', 'second-temple', 'hebrew-eyes', 'jesus-walk', 'family',
  'edu-data-1', 'edu-data-2', 'edu-concepts', 'isd', 'science-of-learning', 'edu-product', 'church-edu', 'salim-economics', 'capital-1'];
// 웹에서 바로 보기: [사진 이름 또는 글자, 제목, 설명, 주소]
const WEB = [
  ['th-timeline', '교회사 연표와 지도', '사건 224건을 연대 띠와 지도에서 봅니다.', '/books/church-path/timeline/', '#f3f2ec'],
  ['lib-year', '절기 날짜표', '해마다 절기가 양력 며칠인지 봅니다.', '/books/feasts/calendar/', '#eaeae0'],
  ['th-letters', '히브리어 글자표', '스물두 글자의 이름과 소리, 외우는 그림', '/books/hebrew-basics/letters/', '#fbfbfa'],
  ['<em lang="el">Α α<br>Β β</em>', '헬라어 글자표', '스물네 글자와 겹모음, 숨표', '/books/greek-basics/letters/'],
  ['th-creeds', '4대 신경 비교표', '네 신경을 나란히 놓고 봅니다.', '/books/creeds/compare/', '#e8e7dc'],
  ['th-glossary', '『자본』 용어집', '낱말 73개와 움직이는 그림', '/books/capital-1/glossary/', '#f5f3ef'],
  ['<em>주간<br>보고서</em>', '주간 보고서 자료실', '경제 뉴스를 한 주에 한 번 정리하는 양식과 지시문', '/weekly-report/']
];
const KINDS = { '': '웹으로 보기', CSV: '엑셀(CSV)', XLSX: '엑셀', DOCX: '워드', PPTX: '파워포인트', ICS: '달력 파일', ZIP: 'R 코드', TXT: '텍스트' };

module.exports = function (C, shelfName) {
  const books = C.books, by = {};
  books.forEach(b => { by[b.id] = b; });
  const smallFile = path.join(ROOT, 'img/small.json');
  const SMALL = fs.existsSync(smallFile) ? JSON.parse(fs.readFileSync(smallFile, 'utf8')) : {};
  // 줄인 표지(tools/make-small.py). 아직 없으면 원래 표지를 써요
  function pic(id, alt, cls) {
    const s = SMALL[id];
    return '<img decoding="sync" loading="lazy"' + (cls ? ' class="' + cls + '"' : '') + (s ? ' style="background-color:' + s.color + '" src="/img/' + id + '.webp"' : ' src="' + esc((by[id] || {}).cover || '') + '"') + ' alt="' + esc(alt) + '">';
  }
  const hasPreview = id => fs.existsSync(path.join(ROOT, 'books', id, 'preview/index.html'));
  // 적어 둔 차례대로 놓고, 적어 두지 않은 새 책은 앞(front)이나 뒤에 붙여요
  function order(list, ids, front) {
    const known = ids.filter(i => list.includes(i)), rest = list.filter(i => !ids.includes(i));
    return front ? rest.concat(known) : known.concat(rest);
  }
  const shelf = name => books.filter(b => shelfName(b) === name).map(b => b.id);
  const didako = shelf('디다코 교재'), others = books.map(b => b.id).filter(i => !didako.includes(i));

  function flow(ids, cls) {
    const one = ids.map(i => '<a href="/books/' + i + '/">' + pic(i, by[i].title) + '</a>').join('');
    return '<div class="flow' + (cls ? ' ' + cls : '') + '"><div class="tr" style="--t:' + ids.length * 9 + 's">' + one + one.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ') + '</div></div>';
  }
  const flows = { 'flow-didako': flow(order(didako, FLOW_DIDAKO, true)), 'flow-kalos': flow(order(others, FLOW_KALOS, true), 'rev') };

  // 책장에는 짧은 설명(short)을, 없으면 긴 설명(sub)을 보여요
  const book = i => '<a class="bk" href="/books/' + i + '/"><span class="cv">' + pic(i, '', 'c') + '</span><b>' + esc(by[i].title) + '</b><span>' + (by[i].status === 'soon' ? '준비 중. ' : '') + esc(by[i].short || by[i].sub) + '</span></a>';
  const grid = (ids, attr) => '<div class="g"' + (attr || '') + '>' + ids.map(book).join('') + '</div>';
  function shelves() {
    const out = [];
    const inGroup = GROUPS.reduce((a, g) => a.concat(g[1]), []);
    const groups = GROUPS.map(([t, ids]) => [t, order(didako.filter(i => ids.includes(i) || (!inGroup.includes(i) && by[i].kind === t)), ids)]);
    const left = didako.filter(i => !groups.some(g => g[1].includes(i)));
    if (left.length) groups.push(['그 밖의 교재', left]);
    out.push('<section class="gray" id="s-didako"><h2>디다코 교재</h2><p class="s">디다코 앱과 이어지는 성경공부 교재입니다. 모임에서 펼쳐 놓고 함께 읽고, 생긴 질문은 앱에 이어서 남깁니다.</p><div class="shelf">' +
      groups.filter(g => g[1].length).map(([t, ids]) => '<h3>' + t + '</h3>' + grid(ids)).join('') + '</div></section>');
    out.push('<section class="deep" id="s-kalos"><h2>칼로스 총서</h2><p class="s">세상의 학문을 깊이 배우고, 쉽게 풀어 나눕니다.</p><div class="shelf">' + grid(order(shelf('칼로스 총서'), LIB_ORDER)) + '</div></section>');
    const par = shelf('파레시아 총서');
    out.push('<section id="s-par"><h2>파레시아 총서</h2><p class="s">어려워서 미뤄 둔 고전을 그 책이 나온 시대와 함께 차근차근 풀어 씁니다.</p><div class="shelf">' +
      grid(par, par.length < 3 ? ' style="max-width:520px;margin-left:auto;margin-right:auto;grid-template-columns:1fr 1fr"' : '') + '</div></section>');
    // site.js에 책장이 새로 생기면 그대로 이어서 보여요
    C.bookShelves.filter(s => !['디다코 교재', '칼로스 총서', '파레시아 총서'].includes(s.name) && shelf(s.name).length).forEach(s =>
      out.push('<section><h2>' + esc(s.name) + '</h2><p class="s">' + esc(s.desc) + '</p><div class="shelf">' + grid(shelf(s.name)) + '</div></section>'));
    return out;
  }

  function libCard(ids, title) {
    const rows = new Map(), add = (k, f) => { const l = rows.get(k) || []; if (!l.some(x => x[1] === f[1])) l.push(f); rows.set(k, l); };
    ids.forEach((i, n) => { if (hasPreview(i)) add('첫 과 미리보기', [ids.length === 1 ? '읽기' : n + 1 + '권', '/books/' + i + '/preview/']); });
    ids.forEach(i => (by[i].files || []).filter(f => Array.isArray(f) && f[0] && f[1]).forEach(f => {
      const web = /(\.html|\/)$/.test(f[1]), ext = web ? '' : (/\.([a-z0-9]+)$/i.exec(f[1]) || [, '파일'])[1].toUpperCase();
      // '○○ 인쇄본'(PDF)과 '○○ 엑셀'(CSV)은 같은 자료라 한 줄로 모아요
      add(ext === 'CSV' || ext === 'PDF' ? f[0].replace(/ (인쇄본|엑셀)$/, '') : f[0], [KINDS[ext] || ext, f[1]]);
    }));
    if (!rows.size) return '';
    return '<article class="b1" data-c="' + esc(shelfName(by[ids[0]])) + '"><a class="bh" href="/books/' + ids[0] + '/">' + pic(ids[0], '') + '<b>' + esc(title) + '</b></a><ul>' +
      [...rows].map(([t, l]) => '<li><span>' + esc(t) + '</span><p>' + l.map(x => '<a href="' + esc(x[1]) + '">' + esc(x[0]) + '</a>').join('') + '</p></li>').join('') + '</ul></article>';
  }
  function library() {
    const grouped = SETS.reduce((a, s) => a.concat(s[1].slice(1)), []);
    const ids = order(books.map(b => b.id).filter(i => !grouped.includes(i)), LIB_ORDER);
    const names = C.bookShelves.map(s => s.name).filter(n => shelf(n).length);
    names.sort((a, b) => (b === '디다코 교재') - (a === '디다코 교재'));
    return '<section class="gray" id="s-lib"><h2>자료실</h2><p class="s">책이 없어도 누구나 무료로 보고 받을 수 있습니다.</p><h3 class="lh">웹에서 바로 보기</h3><div class="web">' +
      WEB.map(([m, t, d, u, c]) => '<a href="' + u + '"><span class="th">' + (m[0] === '<' ? m : '<img decoding="sync" loading="lazy" style="background-color:' + c + '" src="/img/' + m + '.webp" alt="">') + '</span><b>' + t + '</b><span>' + d + '</span></a>').join('') +
      '</div><h3 class="lh">책별로 찾기</h3><div class="chips libf">' + ['전체'].concat(names).map((n, i) => '<button type="button" aria-pressed="' + !i + '">' + esc(n) + '</button>').join('') + '</div><div class="bks">' +
      ids.map(i => { const s = SETS.find(x => x[0] === i); return s ? libCard(s[1].filter(x => by[x]), s[2]) : libCard([i], by[i].title); }).join('') + '</div></section>';
  }

  // ── 소식: 맨 위 글(사진 크게)과 목록. 글 정보는 news/list.json(tools/make-news-seo.js가 만들어요) ──
  const LISTED = 12; // 처음에 보이는 글 수. 나머지는 '더 보기'를 누르면 나와요
  function newsPic(k, alt) {
    const s = SMALL['news/' + k];
    return s ? '<img decoding="sync" loading="lazy" style="background-color:' + s.color + '" src="/img/news/' + k + '.webp" width="' + s.w + '" height="' + s.h + '" alt="' + esc(alt) + '">' : '';
  }
  const thumbs = id => { const t = newsPic(id, '') + newsPic(id + '-2', ''); return t && '<i class="np">' + t + '</i>'; };
  function news(posts) {
    const [f, ...rest] = posts;
    const ph = ['a', 'b'].map(k => newsPic(f.id + '-' + k, '').replace('loading="lazy"', 'fetchpriority="high"')).join('');
    const feature = '<a class="feat" data-id="' + f.id + '" href="/news/' + f.id + '/">' + (ph ? '<div class="ph">' + ph + '</div>' : '') + '<div><small>' + f.cat + '</small><h2>' + esc(f.title) + '</h2><p class="s">' + esc(f.sum) + '</p></div></a>';
    const list = rest.map((p, i) => '<a class="nw" data-id="' + p.id + '" data-c="' + p.cat + '" href="/news/' + p.id + '/"' + (i >= LISTED ? ' hidden' : '') + '><small>' + p.cat + '</small><b>' + esc(p.title) + '</b><span>' + esc(p.sum) + '</span>' + thumbs(p.id) + '</a>').join('\n');
    return { feature, list: '\n' + list + '\n' + (rest.length > LISTED ? '<button type="button" class="more">더 보기</button>' : '') };
  }
  return { flows, shelves: () => '\n' + shelves().join('\n') + '\n' + library() + '\n', news, WEB };
};

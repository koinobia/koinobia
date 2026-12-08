#!/usr/bin/env node
// 「성경의 절기」 해마다 날짜표를 만드는 도구예요(2026-12-08).
// 유대 달력(히브리력)의 계산 규칙으로 절기의 양력 날짜를 셈해서, 아래 세 가지를 만들어요.
//   books/feasts/calendar/index.html  웹 날짜표(해마다 표 하나, 검색 로봇과 AI도 읽어요)
//   books/files/feasts-calendar.csv   엑셀에서 여는 표
//   books/files/feasts-calendar.ics   휴대폰·구글 달력에 불러오는 파일
//
// 쓰는 법(저장소 맨 위에서, Node만 있으면 돼요):
//   node tools/make-feasts-calendar.js            올해부터 6년치(올해가 2026이면 2026~2031)
//   node tools/make-feasts-calendar.js 2027 6     2027년부터 6년치
//   node tools/make-feasts-calendar.js --check    파일이 지금 계산과 같은지만 확인해요(고치지 않아요)
// 해마다 1월에 한 번 돌리면 새 해가 더해져요. 만든 뒤 `node tools/make-seo.js`도 돌려요(sitemap).
//
// 기준: 「성경의 절기」 절기 달력표(F01~F12)와 같아요. 날짜는 오늘 쓰는 유대 달력(랍비 전통의 셈)이에요.
//   - 초실절은 레위기 23:11 '안식일 이튿날'을 랍비 전통대로 첫째 달 16일로, 칠칠절은 거기서 50일째인 셋째 달 6일로 셈해요.
//     (책은 이 읽기가 갈린다고 소개하고, 이 표는 오늘 유대 달력이 쓰는 날짜를 보여 줄 뿐이에요.)
//   - 유대의 하루는 전날 해질 때 시작해요. 표의 양력 날짜는 그 달·날의 '낮'이 속한 날이에요.
// 달력 셈은 Reingold·Dershowitz 『Calendrical Calculations』의 히브리력 규칙(고정된 산술 규칙)이에요.
// tools/check-feasts-calendar.py가 외부 도구(pyluach)와 맞춰 보는 확인용 코드예요.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'https://koinobia.com';
const MARK = '<!-- feasts-calendar:generated -->';

// ── 히브리력 셈 ──
// R.D.(Rata Die): 서기 1년 1월 1일(그레고리력 기준 연장)이 1일인 날짜 번호예요.
const HEBREW_EPOCH = -1373427; // 히브리력 1년 티슈리월 1일의 R.D.
function elapsedDays(y) {
  const months = Math.floor((235 * y - 234) / 19);
  const parts = 12084 + 13753 * months;
  let day = 29 * months + Math.floor(parts / 25920);
  if ((3 * (day + 1)) % 7 < 3) day += 1;
  return day;
}
function yearDelay(y) {
  const a = elapsedDays(y - 1), b = elapsedDays(y), c = elapsedDays(y + 1);
  if (c - b === 356) return 2;
  if (b - a === 382) return 1;
  return 0;
}
function newYear(y) { return HEBREW_EPOCH + elapsedDays(y) + yearDelay(y); }
function isLeap(y) { return (7 * y + 1) % 19 < 7; }
function yearLength(y) { return newYear(y + 1) - newYear(y); }
// 티슈리월부터 센 달 번호(1~13). 윤년이면 6번이 아달 1월, 7번이 아달(2월)이에요.
function monthsOf(y) {
  const len = yearLength(y), long = len % 10 === 5, short = len % 10 === 3;
  const m = { tishri: 30, heshvan: long ? 30 : 29, kislev: short ? 29 : 30, tevet: 29, shevat: 30 };
  const list = [m.tishri, m.heshvan, m.kislev, m.tevet, m.shevat];
  if (isLeap(y)) list.push(30); // 아달 1월
  list.push(29, 30, 29, 30, 29, 30, 29); // 아달(2월), 니산, 이야르, 시완, 담무스, 아브, 엘룰 — 아래에서 이름으로 부름
  return list;
}
// 히브리력 y년의 'order번째 달'(티슈리=1)의 d일의 R.D.
function rd(y, order, d) {
  const lens = monthsOf(y);
  let days = newYear(y);
  for (let i = 0; i < order - 1; i++) days += lens[i];
  return days + d - 1;
}
// 이름으로 부르기: 윤년이면 아달 1월 때문에 뒤쪽 달이 하나씩 밀려요.
function orderOf(y, name) {
  const leap = isLeap(y) ? 1 : 0;
  const o = { tishri: 1, heshvan: 2, kislev: 3, tevet: 4, shevat: 5 };
  if (name in o) return o[name];
  const after = { adar: 6 + leap, nisan: 7 + leap, iyar: 8 + leap, sivan: 9 + leap, tammuz: 10 + leap, av: 11 + leap, elul: 12 + leap };
  return after[name];
}
const H = (y, name, d) => rd(y, orderOf(y, name), d);

// R.D. → 양력(그레고리력). Reingold의 날짜 변환이에요.
function gregorianYearOf(d) {
  const d0 = d - 1, n400 = Math.floor(d0 / 146097), d1 = d0 % 146097;
  const n100 = Math.floor(d1 / 36524), d2 = d1 % 36524;
  const n4 = Math.floor(d2 / 1461), d3 = d2 % 1461;
  const n1 = Math.floor(d3 / 365);
  const y = 400 * n400 + 100 * n100 + 4 * n4 + n1;
  return (n100 === 4 || n1 === 4) ? y : y + 1;
}
const isGregLeap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
function fixedFromGregorian(y, m, d) {
  const py = y - 1;
  let n = 365 * py + Math.floor(py / 4) - Math.floor(py / 100) + Math.floor(py / 400) + Math.floor((367 * m - 362) / 12) + d;
  if (m > 2) n += isGregLeap(y) ? -1 : -2;
  return n;
}
function gregorian(d) {
  const y = gregorianYearOf(d);
  const prior = d - fixedFromGregorian(y, 1, 1);
  const corr = d < fixedFromGregorian(y, 3, 1) ? 0 : (isGregLeap(y) ? 1 : 2);
  const m = Math.floor((12 * (prior + corr) + 373) / 367);
  return { y, m, d: d - fixedFromGregorian(y, m, 1) + 1 };
}
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
function weekday(d) { return ((d % 7) + 7) % 7; } // R.D. 1(서기 1년 1월 1일)은 월요일이라 1%7=1 → 월요일(1)이에요
function ymd(d) { const g = gregorian(d); return g.y + '-' + String(g.m).padStart(2, '0') + '-' + String(g.d).padStart(2, '0'); }
function ko(d, withYear) { const g = gregorian(d); return (withYear ? g.y + '년 ' : '') + g.m + '월 ' + g.d + '일(' + WEEK[weekday(d)] + ')'; }

// ── 절기 목록(책의 절기 달력표 F02~F08, F11, F12와 같은 이름) ──
// 한 해(양력 Y) 안에서 계산해요. 봄·여름 절기는 히브리력 Y+3760년, 가을 절기(나팔절~초막절)는 Y+3761년이에요.
// 겨울 끝의 부림절도 Y+3760년이고, 봉헌절은 Y+3761년 기슬르월이에요.
function feastsOf(Y) {
  const hs = Y + 3760, ha = hs + 1;
  const adarName = 'adar'; // 윤년이면 아달(2월)이 부림절을 지켜요(orderOf가 알아서 뒤쪽 아달을 가리켜요)
  const rows = [];
  const add = (no, name, hebrew, from, to, note) => rows.push({ no, name, hebrew, from, to: to == null ? from : to, note: note || '' });
  add('F11', '부림절', '열두째 달(아달월) 14일', H(hs, adarName, 14), null, '성곽 도시(수사 등)는 하루 뒤인 15일. 전날 저녁부터 시작해요.');
  add('F02', '유월절', '첫째 달(니산월) 14일 저녁', H(hs, 'nisan', 14), null, '이날 저녁에 유월절 식사를 해요. 유대식으로는 그 저녁부터 15일이에요.');
  add('F03', '무교절', '첫째 달 15~21일', H(hs, 'nisan', 15), H(hs, 'nisan', 21), '14일 저녁부터 이레 동안 누룩 없는 빵을 먹어요.');
  add('F04', '초실절(첫 열매 단)', '첫째 달 16일(랍비 전통의 셈)', H(hs, 'nisan', 16), null, '레위기 23:11 \'안식일 이튿날\'의 읽기가 갈려요. 이 표는 랍비 전통의 날짜예요.');
  add('F05', '칠칠절(오순절)', '셋째 달(시완월) 6일', H(hs, 'sivan', 6), null, '초실절 다음 날부터 50일째(랍비 전통). 전날 저녁부터 시작해요.');
  add('F06', '나팔절', '일곱째 달(티슈리월) 1일', H(ha, 'tishri', 1), null, '유대 달력의 새해 첫날(로쉬 하샤나)이에요. 전날 저녁부터 시작해요.');
  add('F07', '속죄일', '일곱째 달 10일', H(ha, 'tishri', 10), null, '전날 저녁부터 하루 동안 금식해요.');
  add('F08', '초막절', '일곱째 달 15~21일', H(ha, 'tishri', 15), H(ha, 'tishri', 21), '전날 저녁부터 이레 동안 초막에서 지내요.');
  add('F08', '초막절 여덟째 날', '일곱째 달 22일', H(ha, 'tishri', 22), null, '초막절 끝의 거룩한 모임이에요.');
  add('F12', '봉헌절(하누카)', '아홉째 달(기슬르월) 25일부터 여드레', H(ha, 'kislev', 25), H(ha, 'kislev', 25) + 7, '전날 저녁에 첫 불을 켜요.');
  rows.sort((a, b) => a.from - b.from);
  return rows;
}

// 안식년: 미쉬나 전통의 셈으로 히브리력 연도가 7로 나누어떨어지는 해(5782, 5789, …). 해는 티슈리월 1일에 시작해요.
function sabbaticalIn(startY, endY) {
  const out = [];
  for (let y = startY; y <= endY; y++) {
    const ha = y + 3761; // 그 해 가을에 시작하는 히브리력 연도
    if (ha % 7 === 0) out.push({ hebrewYear: ha, from: newYear(ha), to: newYear(ha + 1) - 1 });
  }
  return out;
}

// 교회력(서방교회): 부활절은 Gauss 계산(그레고리력), 성령강림주일은 부활절 + 49일
function easter(Y) {
  const a = Y % 19, b = Math.floor(Y / 100), c = Y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return fixedFromGregorian(Y, month, day);
}

// ── 만들기 ──
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const nums = args.filter(a => /^\d+$/.test(a)).map(Number);
const startY = nums[0] || new Date().getFullYear();
const count = nums[1] || 6;
const years = Array.from({ length: count }, (_, i) => startY + i);
const all = years.map(Y => ({ Y, rows: feastsOf(Y), easter: easter(Y) }));

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function ldJson(o) { return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, '\\u003c') + '</script>'; }
function span(r) { // 해가 바뀌는 범위(봉헌절)는 끝 날짜에 해를 붙여요
  if (r.to === r.from) return ko(r.from);
  return ko(r.from) + ' ~ ' + ko(r.to, gregorian(r.to).y !== gregorian(r.from).y);
}

// CSV
const csv = '\uFEFF' + ['연도,절기,히브리 달과 날,시작일,끝나는 날,시작 요일,비고'].concat(
  all.flatMap(({ Y, rows }) => rows.map(r => [Y, r.name, r.hebrew, ymd(r.from), ymd(r.to), WEEK[weekday(r.from)], r.note]
    .map(v => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v).join(',')))
).join('\r\n') + '\r\n';

// ICS (종일 일정. 끝나는 날은 '그 다음 날'을 적는 것이 ICS 규칙이에요)
function icsDate(d) { return ymd(d).replace(/-/g, ''); }
function icsText(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function fold(line) { // 75바이트 넘으면 줄을 접어요(UTF-8 글자 중간에서 자르지 않아요)
  const out = []; let cur = '', bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}
const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//koinobia.com//feasts-calendar//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
  'X-WR-CALNAME:성경의 절기', 'X-WR-CALDESC:' + icsText('코이노비아 「성경의 절기」 날짜표(' + years[0] + '~' + years[years.length - 1] + '). 유대 달력(랍비 전통의 셈) 기준이에요. koinobia.com/books/feasts/calendar/')]
  .concat(all.flatMap(({ Y, rows }) => rows.map(r => [
    'BEGIN:VEVENT',
    'UID:feasts-' + Y + '-' + r.no.toLowerCase() + '-' + icsDate(r.from) + '@koinobia.com',
    'DTSTAMP:20261208T000000Z',
    'DTSTART;VALUE=DATE:' + icsDate(r.from),
    'DTEND;VALUE=DATE:' + icsDate(r.to + 1),
    'SUMMARY:' + icsText(r.name),
    'DESCRIPTION:' + icsText(r.hebrew + '. ' + r.note + ' 자세한 설명: ' + ORIGIN + '/books/feasts/calendar/'),
    'TRANSP:TRANSPARENT',
    'END:VEVENT'
  ].join('\r\n'))))
  .concat(['END:VCALENDAR']).map(l => l.split('\r\n').map(fold).join('\r\n')).join('\r\n') + '\r\n';

// HTML
const idx = fs.readFileSync(path.join(ROOT, 'books/index.html'), 'utf8');
const pick = re => { const m = re.exec(idx); if (!m) throw new Error('books/index.html에서 못 찾았어요: ' + re); return m[0]; };
const HEAD_LINKS = [
  /<link rel="icon" href="\/icons\/favicon\.svg"[^>]*>/, /<link rel="icon" href="\/icons\/favicon-32\.png"[^>]*>/,
  /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">/, /<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>/,
  /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, /<link rel="stylesheet" href="\/page\.css[^>]*>/,
  /<link rel="stylesheet" href="\/tabs\.css[^>]*>/, /<link rel="stylesheet" href="\/books\.css[^>]*>/
].map(pick).join('\n');
const SCRIPTS = [/<script src="\/site\.js[^>]*><\/script>/, /<script src="\/tabs\.js[^>]*><\/script>/].map(pick).join('\n');

const url = ORIGIN + '/books/feasts/calendar/', bookUrl = ORIGIN + '/books/feasts/';
const rangeLabel = years[0] + '~' + years[years.length - 1] + '년';
const title = '성경의 절기 날짜표 ' + rangeLabel + ' · 코이노비아';
const desc = '유월절, 칠칠절(오순절), 나팔절, 속죄일, 초막절, 부림절, 봉헌절이 ' + rangeLabel + ' 양력 몇 월 며칠인지 정리한 날짜표입니다. 엑셀 표(CSV)와 달력 파일(ICS)을 내려받을 수 있습니다.';

const jump = years.map(Y => '<a href="#y' + Y + '">' + Y + '년</a>').join(' ');
const tables = all.map(({ Y, rows, easter: e }) =>
  '<section class="fc-year" id="y' + Y + '"><h2>' + Y + '년</h2><div class="pv-tablewrap"><table class="pv-table"><thead><tr><th>절기</th><th>성경의 달과 날</th><th>양력 날짜</th></tr></thead><tbody>' +
  rows.map(r => '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.hebrew) + '</td><td>' + esc(span(r)) + '</td></tr>').join('') +
  '</tbody></table></div>' +
  '<p class="fc-church">교회력(서방교회): 부활절 ' + esc(ko(e)) + ' · 성령강림주일(부활절 후 50일째) ' + esc(ko(e + 49)) + '</p></section>').join('\n');

const sab = sabbaticalIn(years[0], years[years.length - 1]);
const sabText = sab.length
  ? sab.map(s => '히브리력 ' + s.hebrewYear + '년(' + ko(s.from, true) + ' ~ ' + ko(s.to, true) + ')').join(', ') + '이 안식년에 해당합니다. 땅을 쉬게 하고 빚을 풀어 주는 해입니다(레위기 25:1~7; 신명기 15:1~11).'
  : '이 기간에는 안식년으로 셈하는 해가 없습니다.';

const faq = [
  ['절기 날짜가 해마다 양력으로 달라지는 까닭은 무엇인가요?', '유대 달력은 달의 모양을 따라 달을 세고 윤달로 해를 맞춥니다. 그래서 같은 절기도 양력으로는 해마다 며칠에서 한 달 가까이 옮겨 다닙니다.'],
  ['날짜 앞에 \'전날 저녁부터\'라는 말이 붙는 까닭은 무엇인가요?', '유대의 하루는 해질 때 시작해 다음 날 해질 때까지입니다(레위기 23:32). 그래서 표의 양력 날짜는 그 날의 낮이 속한 날이고, 절기는 그 전날 저녁부터 시작됩니다.'],
  ['초실절과 칠칠절 날짜는 어떻게 정했나요?', '레위기 23:11의 \'안식일 이튿날\'을 어느 안식일로 읽는지가 갈립니다. 이 표는 오늘 유대 달력이 쓰는 랍비 전통의 셈(첫째 달 16일, 그날부터 50일째인 셋째 달 6일)을 따랐습니다. 다른 읽기를 따르면 날짜가 달라집니다.']
];
const ld = [{
  '@context': 'https://schema.org', '@type': 'Article', headline: '성경의 절기 날짜표 ' + rangeLabel, description: desc, inLanguage: 'ko', url: url, mainEntityOfPage: url,
  isPartOf: { '@type': 'Book', '@id': bookUrl + '#book', name: '성경의 절기', url: bookUrl }, publisher: { '@type': 'Organization', name: '코이노비아', url: ORIGIN + '/' },
  associatedMedia: [
    { '@type': 'MediaObject', name: '성경의 절기 날짜표(CSV)', contentUrl: ORIGIN + '/books/files/feasts-calendar.csv', encodingFormat: 'text/csv' },
    { '@type': 'MediaObject', name: '성경의 절기 달력 파일(ICS)', contentUrl: ORIGIN + '/books/files/feasts-calendar.ics', encodingFormat: 'text/calendar' }
  ]
}, {
  '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
}, {
  '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: '코이노비아', item: ORIGIN + '/' }, { '@type': 'ListItem', position: 2, name: '공방', item: ORIGIN + '/books/' },
    { '@type': 'ListItem', position: 3, name: '성경의 절기', item: bookUrl }, { '@type': 'ListItem', position: 4, name: '절기 날짜표', item: url }
  ]
}];

const html = '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' + MARK + '\n' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>' + esc(title) + '</title>\n' +
  '<meta name="description" content="' + esc(desc) + '">\n<meta name="theme-color" content="#F4EFE4">\n<meta property="og:type" content="article">\n' +
  '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:image" content="' + ORIGIN + '/books/covers/share/feasts.jpg">\n' +
  '<meta property="og:url" content="' + url + '">\n<link rel="canonical" href="' + url + '">\n' + HEAD_LINKS + '\n' + ld.map(ldJson).join('\n') + '\n</head>\n' +
  '<body data-tab="books">\n<header class="nav gut">\n  <div class="nav-in box">\n    <a class="brand" href="/" id="brand" aria-label="코이노비아 홈"></a>\n' +
  '    <nav class="toplinks" id="toplinks" aria-label="메뉴"></nav>\n  </div>\n</header>\n<main class="gut">\n  <div class="box bk-detail">\n' +
  '    <a class="bk-back" href="/books/feasts/">← 성경의 절기 소개</a>\n' +
  '    <article class="card prose pv fc">\n      <p class="eyebrow">「성경의 절기」 함께 받는 자료</p>\n      <h1 class="pv-title">성경의 절기 날짜표 ' + rangeLabel + '</h1>\n' +
  '      <p class="pv-intro">유월절, 칠칠절(오순절), 나팔절, 속죄일, 초막절, 부림절, 봉헌절이 양력으로 언제인지 해마다 정리했습니다. 안식일은 매주 토요일이고, 금요일 저녁부터 시작합니다.</p>\n' +
  '      <p class="pv-open"><a class="btn" href="/books/files/feasts-calendar.ics" download>달력 파일(ICS) 받기</a> <a class="btn btn-ghost" href="/books/files/feasts-calendar.csv" download>엑셀 표(CSV) 받기</a></p>\n' +
  '      <p class="pv-ref">달력 파일은 아이폰 달력, 구글 달력, 아웃룩에 불러올 수 있습니다. 모든 일정은 종일 일정으로 들어가고, 시간을 차지하지 않는 일정으로 표시됩니다.</p>\n' +
  '      <p class="fc-jump">' + jump + '</p>\n' +
  '      <section><h2>읽는 방법</h2>\n' +
  '        <ul><li>유대의 하루는 해질 때 시작합니다. 표의 양력 날짜는 그 달·날의 낮이 속한 날이고, 절기는 대부분 그 전날 저녁부터 시작합니다.</li>\n' +
  '        <li>날짜는 오늘 쓰는 유대 달력(랍비 전통의 셈) 기준입니다. 성경 본문에는 양력 날짜가 없고, 달과 날만 있습니다.</li>\n' +
  '        <li>초실절과 칠칠절은 레위기 23:11 \'안식일 이튿날\'의 읽기가 갈립니다. 이 표는 랍비 전통(첫째 달 16일, 거기서 50일째)을 따랐고, 책 5과에서 다른 읽기도 소개합니다.</li>\n' +
  '        <li>지역에 따라 같은 절기를 하루 늦게 지키는 공동체도 있습니다. 이 표는 이스라엘 기준입니다.</li></ul></section>\n' +
  tables + '\n' +
  '      <section><h2>안식년과 희년</h2><p>' + esc(sabText) + ' 안식년을 해마다 어떻게 세는지는 학자들이 갈리는 문제이고, 여기서는 미쉬나 전통의 셈(히브리력 연도가 7로 나누어떨어지는 해)을 따랐습니다. 희년은 오늘 이스라엘이 지키는 해가 없어 날짜를 적지 않았습니다.</p></section>\n' +
  '      <section><h2>자주 묻는 것</h2>' + faq.map(([q, a]) => '<h3>' + esc(q) + '</h3><p>' + esc(a) + '</p>').join('') + '</section>\n' +
  '      <section><h2>어떻게 계산했나요</h2><p>유대 달력은 정해진 계산 규칙으로 돌아가는 달력이어서, 같은 규칙으로 누구나 같은 날짜를 얻습니다. 이 표는 그 규칙(Reingold와 Dershowitz의 『Calendrical Calculations』에 실린 히브리력 계산)으로 셈했고, 별도로 만들어진 달력 프로그램(pyluach)의 결과와 하루도 어긋나지 않는지 맞춰 보았습니다. 교회력의 부활절은 서방교회가 쓰는 그레고리력 계산(가우스 방식)입니다. 동방정교회는 율리우스력으로 따로 셉니다.</p>\n' +
  '      <p class="pv-ref">이 표는 해마다 한 해씩 더하며 갱신합니다.</p></section>\n' +
  '    </article>\n' +
  '    <section class="bk-sec"><div class="row bk-act"><a class="btn" href="/books/feasts/">책 소개로 가기</a><a class="btn btn-ghost" href="/books/feasts/preview/">1과 미리보기</a></div></section>\n  </div>\n</main>\n' +
  '<footer class="foot gut">\n  <div class="foot-in box">\n    <span class="foot-brand" id="footBrand"></span>\n    <span class="foot-links" id="foot"></span>\n  </div>\n</footer>\n' +
  SCRIPTS + '\n</body>\n</html>\n';

const targets = [
  [path.join(ROOT, 'books/feasts/calendar/index.html'), html],
  [path.join(ROOT, 'books/files/feasts-calendar.csv'), csv],
  [path.join(ROOT, 'books/files/feasts-calendar.ics'), ics]
];
if (CHECK) {
  const bad = targets.filter(([p, s]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== s);
  if (bad.length) { console.error('낡았어요(node tools/make-feasts-calendar.js 를 다시 돌려요):', bad.map(b => path.relative(ROOT, b[0])).join(', ')); process.exit(1); }
  console.log('모두 최신이에요.');
} else {
  targets.forEach(([p, s]) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); });
  console.log('만든 것:', targets.map(([p]) => path.relative(ROOT, p)).join(', '), '|', rangeLabel);
  all.slice(0, 1).forEach(({ Y, rows }) => rows.forEach(r => console.log(Y, r.name, span(r))));
}

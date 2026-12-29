// 코이노비아 로고 그림을 한꺼번에 만드는 도구예요.
//  - icons/favicon-32.png : 브라우저 탭 아이콘(파비콘)
//  - og.png : 링크를 보낼 때 뜨는 미리보기 그림
// 위 막대의 영문 워드마크는 tabs.css의 --logo에 들어 있어요(icons/logo/koinobia-wordmark.svg).
// 로고는 2026-12-26부터 올리브 가지예요(줄기와 두 잎은 K, 열매는 O). 탭 아이콘은 청금색 바탕에 흰 로고예요.
// 원본은 icons/favicon.svg(작은 자리용으로 선을 굵게 그린 것)예요. 모양을 바꾸려면 그 파일을 바꿔요.
// 다시 만들 때: 저장소 맨 위에서  node tools/make-images.js
// (Playwright가 설치된 곳에서 실행해요.)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }

const PAGE = '#FFFFFF';

const favicon = fs.readFileSync(path.join(root, 'icons/favicon.svg'), 'utf8');
// 영문 워드마크: 로고 파일에서 바깥 여백(40)을 덜어 내고, 먹색을 currentColor로 바꿔 글자색을 따르게 해요
const WM_FILE = path.join(root, 'icons/logo/koinobia-wordmark.svg');
const wmSrc = fs.readFileSync(WM_FILE, 'utf8');
const wmBox = wmSrc.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
const wmBody = wmSrc.replace(/^[\s\S]*?<\/title>\n?/, '').replace(/<\/svg>\s*$/, '').replace(/#1D1D1B/g, 'currentColor').replace(/\n/g, '');
const tight = [wmBox[0] + 40, wmBox[1] + 40, wmBox[2] - 80, wmBox[3] - 80].map(n => +n.toFixed(1)).join(' ');
const wordmarkInline = `<svg class="wm" viewBox="${tight}" aria-hidden="true">${wmBody}</svg>`;

// 링크 미리보기(1200×630): 새 디자인의 흰 바탕, 홈의 큰 제목, 두 앱의 화면. 글꼴은 사이트와 같은 프리텐다드예요
const b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');
const ogHtml = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><style>
@font-face{font-family:P;font-weight:45 920;src:url(data:font/woff2;base64,${b64('fonts/pretendard-a.woff2')})}
html,body{margin:0;width:1200px;height:630px;background:${PAGE};overflow:hidden}
body{font-family:P;color:#14161F;position:relative}
.wm{position:absolute;left:80px;top:78px;height:24px;width:auto}
h1{position:absolute;left:80px;top:206px;margin:0;font-size:74px;line-height:1.2;font-weight:700;letter-spacing:-.045em}
p{position:absolute;left:82px;top:414px;margin:0;font-size:27px;line-height:1.5;color:#626675;letter-spacing:-.02em}
.ph{position:absolute;width:236px;border:8px solid #1A1C24;border-radius:42px;overflow:hidden;background:#E8EBE8}
.ph img{display:block;width:100%}
</style></head><body>${wordmarkInline}<h1>월요일에<br>깊어지는 믿음</h1><p>하나님을 더 깊이 묵상하고,<br>이웃을 더 사랑하는 매일의 습관</p>
<div class="ph" style="left:690px;top:70px"><img src="data:image/webp;base64,${b64('img/home-koide.webp')}"></div>
<div class="ph" style="left:912px;top:140px"><img src="data:image/webp;base64,${b64('img/home-didako.webp')}"></div></body></html>`;

(async () => {
  fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
  const exe = fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {};
  const b = await chromium.launch(exe);
  const shot = async (html, w, h, out, transparent) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(html, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: out, omitBackground: transparent });
    await p.close();
  };
  const sq = (n, svg) => `<!doctype html><style>html,body{margin:0;background:transparent}svg{width:${n}px;height:${n}px;display:block}</style>${svg}`;
  await shot(sq(32, favicon), 32, 32, path.join(root, 'icons/favicon-32.png'), true);
  await shot(ogHtml, 1200, 630, path.join(root, 'og.png'), false);
  if (process.env.EXTRA) for (const n of [16, 180]) await shot(sq(n, favicon), n, n, path.join(process.env.EXTRA, `favicon-${n}.png`), true);
  await b.close();
})();

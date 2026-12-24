// 코이노비아 로고 그림을 한꺼번에 만드는 도구예요.
//  - icons/favicon.svg, icons/favicon-32.png : 브라우저 탭 아이콘(파비콘)
//  - og.png : 링크를 보낼 때 뜨는 미리보기 그림
// 위 막대의 영문 워드마크는 tabs.css의 --logo에 들어 있어요(icons/logo/koinobia-wordmark.svg).
// 로고는 "엮인 세 고리 매듭": 끊기지 않는 한 줄이 세 고리를 이루고, 교차점마다 아래로 지나는 줄만 끊어 보여요.
// 세 고리는 성부·성자·성령, 그리고 세 앱을 뜻해요. 2026-11-22부터 먹 한 가지로, 굵기가 달라지는 띠(채운 면)로 그려요.
// 매듭 모양의 원본은 tools/knot-symbol.svg예요(koinobia-content의 Codex 시안 B, 512×512, path 세 개). 모양을 바꾸려면 그 파일을 바꿔요.
// 다시 만들 때: 저장소 맨 위에서  node tools/make-images.js
// (Playwright가 설치된 곳에서 실행해요.)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }

// 먹색. 밝은 화면용과 어두운 화면용
const INK = '#1D1D1B', INK_DARK = '#ECECE8', PAGE = '#FFFFFF';

// 매듭 원본 읽기: path 세 개와, 먹이 칠해진 범위(제어점 기준)
const SYM_SRC = fs.readFileSync(path.join(__dirname, 'knot-symbol.svg'), 'utf8');
const SYM_D = [...SYM_SRC.matchAll(/ d="([^"]+)"/g)].map(m => m[1]);
if (SYM_D.length !== 3) throw new Error('tools/knot-symbol.svg에서 path 세 개를 찾지 못했어요');
const nums = SYM_D.join(' ').match(/-?\d+(?:\.\d+)?/g).map(Number);
const SX = nums.filter((_, i) => i % 2 === 0), SY = nums.filter((_, i) => i % 2 === 1);
const BOX = { x0: Math.min(...SX), x1: Math.max(...SX), y0: Math.min(...SY), y1: Math.max(...SY) };

// 매듭을 가로 폭 size로, 가운데를 (cx, cy)에 놓은 <g>. attr로 색을 정해요(fill="..." 또는 class="...")
function markFill(attr, size, cx, cy) {
  const k = size / (BOX.x1 - BOX.x0);
  const tx = cx - k * (BOX.x0 + BOX.x1) / 2, ty = cy - k * (BOX.y0 + BOX.y1) / 2;
  return `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(5)})" ${attr}>` + SYM_D.map(d => `<path d="${d}"/>`).join('') + '</g>';
}

// 탭 아이콘(SVG): 배경 없이 매듭만. 브라우저가 어두운 모드면 밝은 먹색으로 바뀌어요
const favicon = `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><style>.ink{fill:${INK}}@media (prefers-color-scheme: dark){.ink{fill:${INK_DARK}}}</style>` +
  markFill('class="ink"', 480, 256, 256) + `</svg>\n`;
// PNG 탭 아이콘(SVG를 못 쓰는 브라우저용): 어두운 탭에서도 보이게 흰 둥근 네모 위에 그려요
const faviconPng = `<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><rect width="512" height="512" rx="112" fill="${PAGE}"/>${markFill(`fill="${INK}"`, 410, 256, 256)}</svg>`;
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
</style></head><body>${wordmarkInline}<h1>기도와 말씀이<br>일상에서 이어지도록</h1><p>기도 노트 코이데, 말씀 노트 디다코</p>
<div class="ph" style="left:690px;top:70px"><img src="data:image/webp;base64,${b64('img/koide-ph-1.webp')}"></div>
<div class="ph" style="left:912px;top:140px"><img src="data:image/webp;base64,${b64('img/didako-ph-1.webp')}"></div></body></html>`;

(async () => {
  fs.mkdirSync(path.join(root, 'icons'), { recursive: true });
  fs.writeFileSync(path.join(root, 'icons/favicon.svg'), favicon);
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
  await shot(sq(32, faviconPng), 32, 32, path.join(root, 'icons/favicon-32.png'), true);
  await shot(ogHtml, 1200, 630, path.join(root, 'og.png'), false);
  if (process.env.EXTRA) for (const n of [16, 180]) await shot(sq(n, faviconPng), n, n, path.join(process.env.EXTRA, `favicon-${n}.png`), true);
  await b.close();
})();

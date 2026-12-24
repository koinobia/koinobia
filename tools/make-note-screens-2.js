// 개발 노트 세 편(복음의 기초, 운영자 화면, 포도나무)에 붙는 사진을 찍는 도구예요(screens/notes/ 폴더).
// make-note-screens.js와 같은 방식이고, 저장소 맨 위에서 실행해요(Playwright가 있는 곳에서).
//   node tools/make-note-screens-2.js 디다코주소 운영자주소 대문주소
// 세 주소를 모두 넘겨야 해요. 예: 각 저장소 파일을 내 컴퓨터에서 열어 두고 http://localhost:8102/ http://localhost:8103/ http://localhost:8104/
//   - 디다코주소: 디다코 맨 위 주소(note/ 가 그 아래 있어요)
//   - 운영자주소: admin.koinobia.com 파일을 연 주소. 데모(?demo) 데이터로 찍어서 실제 이름이 나오지 않아요
//   - 대문주소: 이 저장소를 연 주소(교재 페이지 /books/ 를 찍어요)
// 어떤 사진이 어느 글에 붙는지는 서버의 글(운영자 사이트 '소식')의 사진 칸을 보세요.
// 2026-12-25: 소식 글의 사진은 screens/news/에 새로 찍어 본문 속에 넣었어요. 이 도구로 찍은 screens/notes/ 사진은 이제 글에서 쓰지 않아요.
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '..', 'screens', 'notes') + '/';
const [D, A, S] = process.argv.slice(2);
if (!D || !A || !S) { console.log('주소 세 개(디다코, 운영자, 대문)를 넘겨 주세요. 파일 맨 위 설명을 보세요.'); process.exit(1); }
const norm = u => u.replace(/\/?$/, '/');
const HIDE = '.demo,.demo-tag{display:none!important} html{scrollbar-width:none} ::-webkit-scrollbar{display:none}';
let b, cx;
async function page(url, wait = 3000) {
  const p = await cx.newPage();
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(url); await p.waitForTimeout(wait); await p.addStyleTag({ content: HIDE }); return p;
}
const clip = (p, name, y, h) => p.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 82, fullPage: true, clip: { x: 0, y, width: 390, height: h } }).then(() => console.log('찍음', name));
const view = (p, name) => p.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 82 }).then(() => console.log('찍음', name));
// 아래 탭 막대처럼 화면에 붙어 있는 것을 숨긴다(사진에 겹치지 않게)
const unfix = p => p.evaluate(() => { for (const e of document.querySelectorAll('body *')) if (getComputedStyle(e).position === 'fixed') e.style.display = 'none'; });
// 글자가 있는 요소의 문서 기준 위쪽 위치와 아래쪽 위치
const rect = (p, text, last) => p.evaluate(([t, l]) => {
  const els = [...document.querySelectorAll('body *')].filter(e => e.offsetParent && e.children.length === 0 && e.textContent.trim().startsWith(t));
  const el = l ? els[els.length - 1] : els[0]; if (!el) return null;
  const r = el.getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY };
}, [text, !!last]);
async function dismiss(p) { const s = p.getByText('이미 써 봤어요'); if (await s.count()) { await s.first().click(); await p.waitForTimeout(1200); } }
async function go(p, hash) { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(2500); await dismiss(p); }

(async () => {
  b = await chromium.launch();
  cx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, bypassCSP: true });
  let p;
  // 1) 복음의 기초: 교재 페이지의 분류별 표지
  p = await page(norm(S) + 'books/'); await unfix(p);
  for (const [head, name, h] of [['신앙의 기초', 'didako-books-basics', 640], ['성경과 역사', 'didako-books-bible', 408], ['교회사', 'didako-books-history', 640]]) {
    const r = await rect(p, head); if (!r) { console.log('못 찾음', head); continue; }
    await clip(p, name, r.top - 12, h);
  }
  await p.close();
  // 2) 운영자 화면(데모 데이터)
  p = await page(norm(A) + 'index.html?demo', 2500);
  await view(p, 'admin-today');
  await p.getByText('이용 통계', { exact: true }).first().click(); await p.waitForTimeout(3500);
  await view(p, 'admin-usage');
  await p.close();
  // 3) 디다코 노트: 포도나무, 묵상하기, 통독 목록
  p = await page(norm(D) + 'note/?demo', 2500);
  await p.getByText('카카오로 시작하기').click(); await p.waitForTimeout(1500);
  await p.fill('input:visible', 'DEMO'); await p.getByText('들어가기').click(); await p.waitForTimeout(2000);
  await p.fill('input:visible', '박민재'); await p.getByText('다음', { exact: true }).click(); await p.waitForTimeout(2000);
  const nb = await p.$('button:visible:has-text("다음"), button:visible:has-text("시작"), button:visible:has-text("들어가기")'); if (nb) { await nb.click(); await p.waitForTimeout(1800); }
  await p.evaluate(() => document.querySelector('[data-act="demo-fill"]').click()); await p.waitForTimeout(2000);
  await p.reload(); await p.waitForTimeout(3000); await dismiss(p); await p.addStyleTag({ content: HIDE });
  await p.evaluate(() => { const bt = document.querySelector('[data-act="vine-demo"][data-days="45"]'); if (bt) bt.click(); });
  await p.waitForTimeout(1200);
  await go(p, '#/mine/vine'); await unfix(p);
  await clip(p, 'didako-vine', 125, 400);
  await go(p, '#/med');
  const t = p.getByText('권별 연재'); if (await t.count()) { await t.first().click(); await p.waitForTimeout(1500); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(500);
  await view(p, 'didako-meditate');
  await go(p, '#/explore/walk/habakkuk'); await unfix(p);
  const r1 = await rect(p, '언제까지입니까'), r2 = await rect(p, '남은 편 모두 보기', true);
  if (r1 && r2) await clip(p, 'didako-walk-list', r1.top - 36, r2.bottom - r1.top + 52);
  await b.close();
})();

// "교회" 쪽과 대문 "세 층"에 나오는 앱 화면 사진을 다시 찍는 도구예요(2026-12-16).
//  - screens/church-koide.jpg, church-didako-1.jpg, church-didako-2.jpg : 교회 쪽 맨 위 휴대폰 세 장
//  - screens/insights/ : 교회 도구(분석·설문) 사진 네 장(코이데는 최운영, 디다코는 데모 역할 '관리자'로 들어가요)
//  - screens/layers/note.jpg, church.jpg : 세 층 카드(노트·교회). comm.jpg(공동체 고르기)는 위 막대가 없어 그대로 둬요
// 앱 화면이 바뀌면 make-screens.js를 먼저 돌리고(앱 탭 사진), 이어서 이것을 돌려요. 주소는 코이데 app/, 디다코 맨 위 순서:
//   node tools/make-church-screens.js http://localhost:8101/app/ http://localhost:8102/
const { chromium } = require('playwright');
const path = require('path');
const { execFileSync } = require('child_process');

const K = process.argv[2] || 'https://koide.koinobia.com/app/';
const D = process.argv[3] || 'https://didako.koinobia.com/';
const OUT = path.join(__dirname, '..', 'screens');
const HIDE = '.demo,.demo-tag{display:none!important}';

let b;
async function page(url, wait = 2500) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto(url); await p.waitForTimeout(wait); return p;
}
// 안내 띠·방울 안내·도움말은 접고 찍어요
async function dismiss(p) {
  for (const name of ['나중에', '이미 알아요', '알겠어요']) {
    const btn = p.getByRole('button', { name, exact: true }).first();
    if (await btn.isVisible().catch(() => false)) { await btn.click().catch(() => {}); await p.waitForTimeout(600); }
  }
  // 그래도 남은 방울 안내 판(.kg)은 걷어 내요
  await p.evaluate(() => { document.querySelectorAll('.kg').forEach(e => e.remove()); document.documentElement.classList.remove('kg-on'); });
}
async function shot(p, file, width) {
  // 데모 표시는 찍는 동안만 가려요(사람 바꾸기 칸을 다시 써야 해서)
  const tag = await p.addStyleTag({ content: HIDE }); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(500);
  const out = path.join(OUT, file);
  await p.screenshot({ path: out, type: 'jpeg', quality: 82 });
  await tag.evaluate(t => t.remove());
  // 작은 사진은 python(Pillow)으로 폭을 줄여요
  if (width) execFileSync('python3', ['-c', `from PIL import Image\nim=Image.open(${JSON.stringify(out)})\nim.resize((${width},round(im.height*${width}/im.width)),Image.LANCZOS).save(${JSON.stringify(out)},quality=84,optimize=True,progressive=True)`]);
  console.log('찍음:', file);
}

(async () => {
  b = await chromium.launch();

  // 코이데: 이번 달(교회 쪽), 최운영으로 관리 → 분석·설문
  let p = await page(K + '?demo', 1500);
  await p.getByText('데모: 박민재로 들어가기').click(); await p.waitForTimeout(2000); await dismiss(p);
  await shot(p, 'church-koide.jpg', 600);
  await p.selectOption('[data-demoas]', '최운영'); await p.waitForTimeout(3000); await dismiss(p);
  await p.locator('[data-act="atab"][data-a="stats"]:visible').first().click(); await p.waitForTimeout(2500); await dismiss(p);
  await shot(p, 'insights/koide-analysis.jpg');
  await p.locator('[data-act="churchtab"][data-v="survey"]:visible').first().click(); await p.waitForTimeout(2500); await dismiss(p);
  await shot(p, 'insights/koide-survey.jpg');
  await p.close();

  // 디다코 교회: 이번 주·나눔하기, 데모 역할 관리자로 관리 → 분석·설문
  p = await page(D + 'app/', 1500);
  await p.getByText('데모로 둘러보기').click(); await p.waitForTimeout(2000); await dismiss(p);
  await shot(p, 'church-didako-1.jpg', 600);
  await shot(p, 'layers/church.jpg', 600);
  await p.click('#tabs [data-tab="share"]'); await p.waitForTimeout(1500); await dismiss(p);
  await shot(p, 'church-didako-2.jpg', 600);
  await p.click('#tabs [data-tab="week"]'); await p.waitForTimeout(1000);
  await p.click('[data-act="gear"]'); await p.waitForTimeout(800);
  await p.click('[data-set="role:admin"]'); await p.waitForTimeout(1500);
  await p.keyboard.press('Escape'); await p.waitForTimeout(800); await dismiss(p);
  await p.click('[data-act="ad-enter"]'); await p.waitForTimeout(2000); await dismiss(p);
  await p.locator('[data-act="ad-at"]:visible', { hasText: '분석' }).first().click(); await p.waitForTimeout(2500); await dismiss(p);
  await shot(p, 'insights/didako-analysis.jpg');
  await p.locator('button:visible, [role=tab]:visible', { hasText: /^\s*설문\s*$/ }).first().click(); await p.waitForTimeout(2500); await dismiss(p);
  await shot(p, 'insights/didako-survey.jpg');
  await p.close();

  // 디다코 노트: 예시 기록을 채운 뒤 내 기록
  p = await page(D + 'note/?demo');
  await p.getByText('카카오로 시작하기').click(); await p.waitForTimeout(1500);
  await p.fill('input:visible', 'DEMO'); await p.getByText('들어가기').click(); await p.waitForTimeout(2000);
  await p.fill('input:visible', '박민재'); await p.getByText('다음', { exact: true }).click(); await p.waitForTimeout(2000);
  const nb = await p.$('button:visible:has-text("다음"), button:visible:has-text("시작"), button:visible:has-text("들어가기")'); if (nb) { await nb.click(); await p.waitForTimeout(1800); }
  await p.evaluate(() => document.querySelector('[data-act="demo-fill"]').click()); await p.waitForTimeout(2000); await dismiss(p);
  await p.getByText('내 기록', { exact: true }).locator('visible=true').last().click(); await p.waitForTimeout(2000); await dismiss(p);
  await shot(p, 'layers/note.jpg', 600);
  await p.close();

  await b.close();
})();

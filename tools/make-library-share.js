#!/usr/bin/env node
// 라이브러리 글의 링크 미리보기 그림(1200×630)을 library/share/에 만들어요. 카카오톡이나 SNS에 글 주소를 붙이면 보이는 그림이에요.
//
//   node tools/make-library-share.js            없는 그림만 만들어요
//   node tools/make-library-share.js 글이름 ...  그 글의 그림을 다시 만들어요
// playwright(크로미움)가 필요해요.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const { POSTS } = require('./library/list.js');
const PICS = require('./library/pics.js');
const only = process.argv.slice(2);
const font = n => 'data:font/woff2;base64,' + fs.readFileSync(path.join(ROOT, 'fonts/pretendard-' + n + '.woff2')).toString('base64');

(async () => {
  const dir = path.join(ROOT, 'library/share');
  fs.mkdirSync(dir, { recursive: true });
  const list = POSTS.filter(p => only.length ? only.includes(p.id) : !fs.existsSync(path.join(dir, p.id + '.png')));
  const b = await chromium.launch(), g = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const css = `@font-face{font-family:P;font-weight:45 920;src:url(${font('a')})}@font-face{font-family:PB;font-weight:45 920;src:url(${font('b')})}` +
    fs.readFileSync(path.join(ROOT, 'library.css'), 'utf8') +
    `:root{--blue:#2B3FAE;--deep:#141C4F;--gray:#F4F5F8}*{box-sizing:border-box}body{margin:0;font-family:P,PB;letter-spacing:-.015em;word-break:keep-all}
#x{width:1200px;height:630px;overflow:hidden}#x>svg{width:100%;height:100%;display:block}#x.dots{background:var(--deep);padding:50px}#x>.hist{zoom:1.7;width:706px;height:371px}`;
  for (const p of list) {
    await g.setContent(`<style>${css}</style><div id="x" class="${p.pic}">${PICS[p.pic]}</div>`);
    await g.evaluate(() => document.fonts.ready);
    await g.screenshot({ path: path.join(dir, p.id + '.png') });
  }
  await b.close();
  console.log('그림 ' + list.length + '장');
})();

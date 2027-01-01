// 라이브러리 글의 그림이에요. 글 속 숫자와 내용으로 직접 그린 SVG라 사진 파일이 없어요.
// 새 그림은 V에 이름을 하나 더해요. S(바탕색, 속그림)의 자리는 가로 400, 세로 300이고, 넓은 칸에서는 바탕색이 양옆으로 이어져요.
// 색은 tabs.css의 청금(--blue), 짙은 청금(--deep), 회색(--gray)과 청금을 옅게 한 세 가지(L1, L2, L3)만 써요.
'use strict';
const B = '#2B3FAE', D = '#141C4F', L1 = '#DDE2F6', L2 = '#A9B4E6', L3 = '#5A6CCB', W = '#fff';
const r = (x, y, w, h, f, q = 4) => `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" rx="${q}" fill="${f}"/>`;
const t = (x, y, s, f = D, z = 17, a = 'middle') => `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" fill="${f}" font-size="${z}" text-anchor="${a}">${s}</text>`;
const S = (bg, b) => `<svg viewBox="0 0 400 300" aria-hidden="true">${r(-600, -300, 1600, 900, bg, 0)}${b}</svg>`;
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const ot = [[5, B], [12, L3], [5, D], [5, L2], [12, '#8290D8']];
let ox = 30;
const V = {
ot:S(L1,ot.map(([n,c])=>{const g=N(n,i=>r(ox+i*8.1,92-(i*7%5)*7,6.6,130+(i*7%5)*7,c,1.5))+t(ox+n*4.05,250,n,D,18);ox+=n*8.1+6;return g}).join('')+r(24,222,352,5,D,2)),
nt:S('#F4F5F8',N(27,i=>{const x=44+i%9*35,y=88+(i/9|0)*46,on=i>4&&i<26;return on?r(x,y,29,21,B,3)+`<path d="M${x+2} ${y+3}l12.5 9 12.5-9" fill="none" stroke="#fff" stroke-width="2"/>`:r(x+5,y-3,19,27,L2,2)})),
pr:S(D,`<path d="M40 160H360" stroke="${L3}" stroke-width="2"/>`+r(98,160,70,69,L3,6)+r(232,69,70,91,W,6)+t(133,255,'0.92문제 덜',W)+t(267,55,'1.21문제 더',W)+t(133,145,'똑똑하구나',L2)+t(267,186,'열심히 했구나',L2)),
card:S(D,`<g transform="rotate(-6 200 150)">${r(92,72,216,150,L3,10)}</g><g transform="rotate(3 200 150)">${r(92,76,216,150,W,10)}${t(116,116,'이번 주에 하나',D,19,'start')}${r(116,138,168,4,L1,2)}${r(116,164,168,4,L1,2)}${r(116,190,104,4,L1,2)}</g>`),
q:S(B,[['본문에 무엇이 있나요',0],['왜 그렇게 말했을까요',1],['오늘 나에게는요',2]].map(([s,i])=>r(50+i*22,62+i*62,250,46,[W,L1,L2][i],23)+t(74+i*22,91+i*62,s,D,17,'start')).join('')),
rv:S(L1,`<path d="M50 190H350" stroke="${D}" stroke-width="3"/><circle cx="50" cy="190" r="9" fill="${D}"/><circle cx="87" cy="190" r="9" fill="${L3}"/><circle cx="343" cy="190" r="15" fill="${B}"/>`+t(50,226,'강의')+t(97,166,'1일 뒤',L3)+t(334,226,'8일 뒤',B)+t(312,148,'54%',B,54)+t(97,132,'47%',L3,34)),
ai:S(B,`<path d="M40 165H360" stroke="${L2}" stroke-width="2"/>`+r(92,69,84,96,W,6)+r(224,165,84,30,L2,6)+t(134,55,'+48%',W,24)+t(266,228,'−17%',W,24)+t(134,192,'연습 점수',L1)+t(266,150,'혼자 본 시험',L1)),
mt:S(D,[['바꾸기 전',[[40,'공지와 행사 준비',L3,W],[10,'출석',L2,D],[10,'기도',L1,D]]],['이렇게',[[30,'수업 나눔',W,D],[10,'공과',L2,D],[10,'공지',L3,W],[10,'기도',L1,D]]]].map(([n,g],i)=>{let x=20;return t(20,72+i*112,n,W,17,'start')+g.map(([m,l,c,f])=>{const o=r(x,86+i*112,m*6-4,56,c,8)+t(x+m*3-2,120+i*112,l,f,16);x+=m*6;return o}).join('')}).join('')),
fs:S(L1,[[8,'이름 나누기',L3],[7,'궁금한 것 적기',L2],[15,'함께 읽기',B],[5,'마치기',D]].reduce(([o,x],[m,l,c],i)=>[o+r(x,40+i*58,m*10-4,42,c,8)+(i<2?t(x+m*10+8,67+i*58,l+' '+m+'분',D,17,'start'):t(x-10,67+i*58,l+' '+m+'분',D,17,'end')),x+m*10],['',25])[0]),
fw:S('#F4F5F8',r(24,48,166,204,W,14)+r(210,48,166,204,B,14)+t(42,82,'지난주',D,18,'start')+t(228,82,'이번 주',W,18,'start')+[['동생 면접',1],['어머니 검사',1],['새 직장 적응',0]].map(([l,x],i)=>t(42,124+i*44,l,x?'#8A90A6':D,17,'start')+(x?`<path d="M42 ${118+i*44}h${i?84:68}" stroke="#8A90A6" stroke-width="2"/>`:'')).join('')+`<path d="M146 206H214M206 199l9 7-9 7" fill="none" stroke="${L3}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`+t(228,212,'새 직장 적응',W,17,'start')+t(228,124,'어머니 회복',L2,17,'start')),
// 2027년 3월 달력. 21일 춘분, 22일 보름, 28일 부활절
ed:S(D,t(46,44,'2027년 3월',W,18,'start')+N(31,i=>{const c=(i+1)%7,w=(i+1)/7|0,x=56+c*48,y=88+w*37,d=i+1,k={21:1,22:2,28:3}[d];return (k==1?`<circle cx="${x}" cy="${y-6}" r="17" fill="none" stroke="${L2}" stroke-width="2"/>`:k==2?`<circle cx="${x}" cy="${y-6}" r="17" fill="${L1}"/>`:k==3?`<circle cx="${x}" cy="${y-6}" r="17" fill="${L3}"/>`:'')+t(x,y,d,k==2?D:k?W:L2,17)})+`<circle cx="70" cy="273" r="7" fill="none" stroke="${L2}" stroke-width="2"/><circle cx="168" cy="273" r="7" fill="${L1}"/><circle cx="266" cy="273" r="7" fill="${L3}"/>`+t(84,279,'춘분',W,16,'start')+t(182,279,'보름달',W,16,'start')+t(280,279,'부활절',W,16,'start')),
// 기원전 445년부터 4년까지를 길이에 맞게 그린 띠
bt:S(L1,[['페르시아',445,332,L3,W],['헬라',332,142,B,W],['하스몬',142,63,L2,D],['로마',63,4,D,W]].map(([n,a,b,c,f])=>{const x=24+(445-a)*.8,w=(a-b)*.8;return r(x,122,w-3,72,c,6)+t(x+w/2-1,164,n,f,16)+t(x,218,a,D,15,'start')}).join('')+t(24,98,'느헤미야',D,18,'start')+t(376,98,'예수님',D,18,'end')+t(24,240,'기원전',D,14,'start')),
// 3분(180초)을 나눈 고리
dp:S('#F4F5F8',(()=>{const g=[['감사',40,B],['고백',30,L2],['교회와 이웃',60,D],['오늘 예배',40,L3],['마침',10,'#8290D8']],R=68,C=2*Math.PI*R;let o=0;return g.map(([n,s,c],i)=>{const l=s/180*C,q=`<circle cx="122" cy="150" r="${R}" fill="none" stroke="${c}" stroke-width="34" stroke-dasharray="${(l-3).toFixed(1)} ${(C-l+3).toFixed(1)}" stroke-dashoffset="${(-o).toFixed(1)}" transform="rotate(-90 122 150)"/>`+r(236,69+i*36,14,14,c,4)+t(260,82+i*36,n+' '+s+'초',D,17,'start');o+=l;return q}).join('')+t(122,160,'3분',D,28)})()),
// 세 물음에서 열두 줄로 자란 글
cr:S(B,[[34,150,78,60,3,'2세기',W],[132,102,104,108,12,'4세기',W],[256,54,118,156,12,'8세기',W]].map(([x,y,w,h,n,l],i)=>r(x,y,w,h,[L2,L1,W][i],6)+N(n,k=>r(x+12,y+[14,12,14][i]+k*[14,7.4,11.2][i],(w-24)*(k%4==3?.6:1),[5,3,4][i],B,1.5))+t(x+w/2,238,l,W,18)).join('')),
// 5분 뒤와 일주일 뒤에 기억한 정도
rc:S(D,(()=>{const y=v=>70+(85-v)*3,p=(a,b,c)=>`<path d="M112 ${y(a)}L288 ${y(b)}" stroke="${c}" stroke-width="5"/><circle cx="112" cy="${y(a)}" r="8" fill="${c}"/><circle cx="288" cy="${y(b)}" r="8" fill="${c}"/>`;return p(83,40,L3)+p(71,61,W)+t(94,y(83)+6,'83%',L2,18,'end')+t(94,y(71)+6,'71%',W,18,'end')+t(306,y(40)+6,'40%',L2,18,'start')+t(306,y(61)+8,'61%',W,30,'start')+t(112,250,'5분 뒤',W)+t(288,250,'일주일 뒤',W)+t(306,y(61)-22,'떠올리기',W,16,'start')+t(306,y(40)-14,'읽기만',L2,16,'start')})()),
sv:S(B,r(40,40,320,220,W,18)+t(64,82,'지난 한 주에 혼자',D,19,'start')+t(64,108,'성경을 읽은 날은 며칠인가요?',D,19,'start')+['없다','1~2일','3~4일','5일 이상'].map((s,i)=>r(64+i%2*140,130+(i/2|0)*56,132,46,i==1?B:L1,23)+t(130+i%2*140,159+(i/2|0)*56,s,i==1?W:D)).join('')),
tl:'<span class="hist">'+[['1784','이승훈이 세례받고 돌아옴'],['1885','언더우드와 아펜젤러 입국'],['1907','평양 대부흥'],['1919','3·1운동'],['1945','해방']].map(([y,s])=>`<i><em>${y}</em>${s}</i>`).join('')+'</span>'};
// 성경 1,189장을 네모 하나씩으로(41칸 29줄). 앞의 929칸이 구약, 뒤가 신약, 흰 네 칸이 하루치예요
V.dots = `<svg viewBox="0 0 656 464" role="img" aria-label="성경 1,189장을 네모 하나씩으로 그린 그림. 앞의 929칸이 구약, 뒤의 260칸이 신약"><defs><pattern id="sq" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="12" height="12" rx="2.5" fill="#fff"/></pattern><mask id="sm" maskUnits="userSpaceOnUse" x="0" y="0" width="656" height="464"><rect width="656" height="464" fill="url(#sq)"/></mask></defs><g mask="url(#sm)"><path fill="${L2}" d="M0 0h656v464H0z"/><path fill="${L3}" d="M0 0h656v352H432v16H0z"/><path fill="#fff" d="M0 0h64v16H0z"/></g></svg>`;
// 교사 교육: 같은 어려움의 세 까닭. 앞의 둘은 교육으로, 셋째는 형편을 바꿔서 풀어요
V.tt = S(D, t(200, 52, '왜 어려웠을까요?', W, 21) + [['몰라서', '설명과 예시', W, D, L1], ['해 보지 않아서', '함께 연습', L2, D, L1], ['형편이 안 되어서', '시간표와 자리', L3, W, L2]].map(([a, b, c, f, g], i) => r(30, 80 + i * 66, 176, 50, c, 12) + t(118, 111 + i * 66, a, f, 18) + `<path d="M218 ${105 + i * 66}h28M239 ${98 + i * 66}l8 7-8 7" fill="none" stroke="${L2}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + t(260, 111 + i * 66, b, g, 18, 'start')).join(''));
module.exports = V;

// 라이브러리 글 목록이에요. 여기 적힌 순서대로 /library/에 나와요. 맨 위 한 편이 큰 글이에요.
//   id     글 주소(/library/<id>/)이자 본문 파일 이름(tools/library/<id>.html). 영문 소문자, 숫자, 하이픈. 공개한 뒤에는 바꾸지 않아요
//   topic  TOPICS 가운데 하나
//   title  사람이 검색창에 치는 물음 그대로
//   sum    한두 문장의 답. 목록과 검색 결과에 나와요
//   pic    그림 이름(tools/library/pics.js)
//   wide   true면 컴퓨터 목록에서 두 칸을 써요(한 줄이 세 칸이라, 빈칸이 생기지 않게 맞춰요)
//   date   올린 날, 고치면 updated에 고친 날을 적어요
'use strict';
const TOPICS = ['성경', '기도', '모임', '교회사', '교육'];
const POSTS = [
  { id: 'bible-year', topic: '성경',
    title: '성경을 1년에 다 읽으려면 하루 몇 장일까요?',
    sum: '모두 1,189장이니 하루 3.3장입니다. 하루 4장씩 읽으면 주일을 쉬어도 한 해 안에 끝납니다.',
    pic: 'dots', date: '2026-12-25' },
  { id: 'korean-church', topic: '교회사',
    title: '한국 교회는 어떻게 시작됐을까요?',
    sum: '선교사보다 책이 먼저 왔습니다. 1784년부터 1945년까지 일곱 장면으로 봅니다.',
    pic: 'tl', wide: true, date: '2026-12-25' },
  { id: 'prayer-sharing', topic: '기도',
    title: '소그룹에서 기도 제목은 어떻게 나누면 좋을까요?',
    sum: '한 사람이 하나씩, 다음 주에 다시 물을 수 있는 말로 나눕니다.',
    pic: 'card', date: '2026-12-25' },
  { id: 'old-testament-39', topic: '성경',
    title: '구약 39권은 어떻게 나뉠까요?',
    sum: '율법서 5권, 역사서 12권, 시가서 5권, 대선지서 5권, 소선지서 12권입니다.',
    pic: 'ot', date: '2026-12-25' },
  { id: 'when-to-review', topic: '교육',
    title: '복습은 언제 하면 좋을까요?',
    sum: '다음 날보다 8일 뒤에 복습한 학생들이 한 달 뒤 시험을 더 잘 봤습니다.',
    pic: 'rv', date: '2026-12-25' },
  { id: 'bible-questions', topic: '모임',
    title: '소그룹 성경공부 질문은 어떻게 만들까요?',
    sum: '본문을 보는 질문, 까닭을 묻는 질문, 나에게 묻는 질문 순서로 만듭니다.',
    pic: 'q', date: '2026-12-25' },
  { id: 'first-meeting', topic: '모임',
    title: '고등부 성경공부, 첫 모임은 어떻게 시작할까요?',
    sum: '진도보다 이름과 궁금한 것이 먼저입니다. 35분을 이렇게 나눠 보세요.',
    pic: 'fs', wide: true, date: '2026-12-25' },
  { id: 'remember-prayer', topic: '기도',
    title: '기도 제목을 자꾸 잊는다면 어떻게 적어 둘까요?',
    sum: '들은 자리에서 한 줄로 적고, 한 주에 한 번 옮겨 적습니다.',
    pic: 'fw', date: '2026-12-25', updated: '2026-12-26' },
  { id: 'praise', topic: '교육',
    title: '아이를 칭찬할 때 어떤 말이 좋을까요?',
    sum: '똑똑하다는 말보다 애쓴 과정을 짚어 주는 말이 다음 문제 앞에서 힘이 됩니다.',
    pic: 'pr', date: '2026-12-25' },
  { id: 'teacher-meeting', topic: '모임',
    title: '교회학교 교사 모임은 어떤 순서가 좋을까요?',
    sum: '공지를 10분으로 줄이고, 처음 30분에 서로의 수업 이야기를 나눕니다.',
    pic: 'mt', wide: true, date: '2026-12-25' },
  { id: 'ai-practice', topic: '교육',
    title: 'AI와 함께 푼 연습은 시험 실력으로도 남을까요?',
    sum: '연습 점수는 48% 높았지만, AI 없이 본 시험은 17% 낮았습니다.',
    pic: 'ai', wide: true, date: '2026-12-25' },
  { id: 'new-testament-letters', topic: '성경',
    title: '신약 27권 가운데 편지는 몇 권일까요?',
    sum: '바울 서신 13권과 일반 서신 8권, 모두 21권입니다.',
    pic: 'nt', date: '2026-12-25' }
];
module.exports = { TOPICS, POSTS };

# 코이노비아

코이노비아(함께 나누는 삶)는 코이데, 디다코, 텔리오 세 앱으로 들어가는 대문 사이트예요. 빌드 없이 HTML·CSS·JS 파일만으로 돼 있어요.

## 탭 네 개(2026-12-01 개편, 2026-12-04 순서 홈·공방·앱·소식)
코이데·디다코처럼 휴대폰에서는 화면 아래 탭 막대, 컴퓨터(넓은 화면)에서는 위쪽 띠에 메뉴 글자가 보여요.

| 탭 | 주소 | 파일 | 내용을 고치는 곳 |
|---|---|---|---|
| 홈 | `/` | `index.html` | `site.js` |
| 공방 | `/books/` | `books/index.html` | 책장 둘(칼로스 총서, 디다코 교재)이 있어요(아래 '교재 올리기'). 문구 같은 상품이 생기면 같은 탭 안에 칸을 더해요 |
| 앱 | `/apps/` | `apps/index.html` | `site.js`의 `apps`(이름·설명·`screens` 사진) |
| 소식 | `/news/` | `news/index.html` | 운영자 사이트(admin.koinobia.com) '소식'에서 올린 글(서버에서 읽어 와요) |

- 교회(`/church/`, `church/index.html`)는 탭이 아니라 앱 탭 안의 두 칸(세 앱 화면 | 교회와 함께 쓰기) 중 하나예요. 두 페이지 맨 위의 칸 막대(`.chips.subnav`)로 오가고, `church/`의 `data-tab`은 `apps`예요. 교회 글은 코이데 교회·디다코 교회 소개, 지키는 약속, 시작 순서, 자주 묻는 질문, 문의만 있어요. **이용료 글은 두 앱 교회 안내의 이용료 칸과 같게 둬요**(2026-12-23). 맨 위 [코이데 교회 신청하기]·[디다코 교회 신청하기]는 앱의 교회 안내(`app/?cinfo`)로 가요. 탭에 `새` 배지를 다시 달려면 `tabs.js`의 `TABS`에서 그 탭 줄 끝에 `true`를 더해요.

교회 탭에는 분석·설문 소개(교회 도구)도 본문에 있어요. 둘 다 앱의 관리 화면에 이미 있어서, 두 앱 데모에서 찍은 예시 화면 사진(`screens/insights/`)을 붙였고 데모로 바로 들어가는 링크는 두지 않아요. 앱 화면이 바뀌면 사진과 글을 같이 고쳐요.

교재 `/books/` ─ 공방 탭이에요(예전에는 바닥글에서 들어갔어요). 교재 목록은 `site.js`의 `books`, 카드 그림은 `books.js`, 모양은 `books.css`예요(아래 '교재 올리기'). 목록은 책장(`site.js`의 `bookShelves`: 칼로스 총서 / 디다코 교재, 2026-12-04)으로 나뉘어요. 책은 `shelf`에 책장 이름을 적거나, 책장의 `app`과 같은 `app`이면 그 책장에 들어가요(디다코 교재는 `app: 'didako'`라 따로 안 적어도 돼요). 아직 안 나온 책의 주제는 책장의 `soon`에 적으면 '준비 중' 자리로 보여요. 홈의 공방 칸도 같은 책장에서 책 넷까지 보여 줘요.

이야기 `/about/`(`about/index.html`의 글, ①~⑥ 표시), 후원 안내 `/support/`(아이폰 앱에서 명단에 올리기를 고른 분의 닉네임이 "함께해 주신 분들"에 서버에서 읽혀 나와요. 이름이 없으면 칸이 숨고, `/support/?names=demo`로 모양만 볼 수 있어요, 2026-12-15), 개인정보 처리방침 `/privacy/`, 이용약관 `/terms/`, 출처 `/credits/` ─ 탭에는 없고 바닥글에서 들어가요. 바닥글 링크는 `tabs.js`의 `KOINOBIA_FOOT` 한 곳에서 두 줄(소개·안내 / 규정)로 만들고 홈도 그걸 써요. 방침 글은 `privacy/index.html`에 있고, 앱이 정보를 저장·공개하는 방식이 바뀌면 이 글도 같이 고치고 맨 아래 시행일을 바꿔 주세요.

같이 쓰는 파일
- `tabs.js`: 탭 목록(이름·주소·그림). 탭을 더하거나 이름을 바꿀 때 맨 위 `TABS`만 고쳐요.
- `tabs.css`: 탭 막대와 위쪽 메뉴 모양.
- `page.css`: 모든 페이지(홈 포함)가 같이 쓰는 색·글꼴·단추·바닥글. 색은 맨 위 `:root` 한 곳에만 있어요(2026-12-04 새 옷: 미색 바탕, 남색, 붉은 흙색 포인트, 큰 제목 고운바탕·말머리 함렛·본문 IBM Plex Sans KR). 홈만의 모양은 `index.html`의 `<style>`에 있어요.
- `art/oil/web/`: 홈 첫 화면에 돌아가는 성경 풍경 유화 네 장(PC용과 휴대폰용 `-sm`)과 미색 종이 결(`paper.jpg`). 원본 그림은 `art/oil/`(코덱스가 그린 것).
- 각 페이지는 `<body data-tab="about">`처럼 자기가 어느 탭인지 적어 둬요.
- **파일 버전 번호**: 각 페이지는 `page.css?v=20261111`처럼 같이 쓰는 파일 끝에 번호를 붙여 불러요. `page.css`, `tabs.css`, `tabs.js`, `site.js`, `news.js`를 고치면(후원 페이지만 쓰는 `support.js`·`support.css`는 `support/` 한 곳만) 여섯 페이지(`index.html`, `about/`, `apps/`, `church/`, `news/`, `support/`)와 `privacy/`의 이 번호를 모두 오늘 날짜로 바꿔 주세요. 안 바꾸면 방문자 브라우저가 예전 파일을 그대로 써서 바뀐 모습이 안 보일 수 있어요.

## 홈에 있는 것(2026-12-04 새 옷)
순서: 첫 화면(풍경 네 장이 8초마다 바뀜, 움직임 줄이기 설정이면 첫 장만) → 공방(책장마다 표지 넷) → 우리가 바라는 사람 → 우리 앱(탭 셋과 휴대폰 화면) · 이달의 그림 · 디다코 책장 → 세 층 → 기도 · 말씀 · 자람(`site.js` apps의 `understand.word`가 칸 제목) → 소식.
위쪽 띠는 첫 화면 그림 위에 투명하게 떠 있다가 내려가면 미색 유리로 바뀌어요(`tabs.css`의 `.nav.over`, `tabs.js`).
- 코이데 이달의 그림 줄: 앱이 그리는 모습 그대로(기도가 가득 찬 달) 첫 해 1월부터 둘째 해 12월까지 24장. 그림은 `screens/months/`(코이데 저장소의 `app/art-data.js`와 `prototype/img/`로 장면을 그려 520×244 WebP로 줄인 것), 달 이름은 `index.html`의 `MONTHS`. 코이데에 새 달 그림이 더해지면 이 줄도 같이 늘려요.
- 질문으로 묵상하기 표지 줄: 성경 66권, 책마다 표지 한 장(여러 부로 나뉜 책은 1부). 그림은 `screens/covers/`(디다코 저장소 `note/img/walk/`의 표지를 480×270 WebP로 줄인 것), 책 이름과 순서는 `index.html`의 `BOOKS`. 새 표지가 바뀌면 같은 이름으로 바꿔 올려요.
- 세 층(노트·공동체·교회) 계단 카드: 화면 사진은 `screens/layers/`(디다코 데모 화면).
- 소식: 운영자 사이트에서 올린 공지 중 날짜가 가장 최근인 세 개가 저절로 나와요.

## 소식 올리기
**소식 글은 모두 운영자 사이트(admin.koinobia.com) '소식' 메뉴에서 쓰고, 고치고, 지워요.** 글은 서버(Supabase)에 저장되고 `blog.js`가 읽어 와 보여 줘요. `news.js`는 2026-11-30부터 일부러 비워 둔 파일이에요. 거기에 글이 남아 있으면 운영자 사이트에서 지운 글이 다시 나타나기 때문이에요(옛 글 사본은 git 기록에 있어요). 서버에 못 닿으면 마지막으로 받아 둔 글(브라우저에 기억)만 보이고, 처음 방문이면 소식이 비어 보여요.
- 개발 노트에 사진을 붙이려면 `images: [['/screens/notes/사진.jpg', '사진 설명']]`처럼 적어요. 노트용 사진은 `screens/notes/`에 있고, 앱 화면이 바뀌면 `node tools/make-note-screens.js`로 다시 찍어요. GitHub 웹에서 연필(✏️) 버튼으로 고치고 저장(Commit)하면 1~2분 뒤 사이트에 보여요.
- 서버로 옮긴 글(2026-11-30 이후)에는 운영자 사이트에서 사진을 바꾸는 칸이 아직 없어서, 글의 사진 칸(`images`)은 서버 SQL로만 바꿔요. 2026-12-01에 더한 사진 8장(`didako-books-*`, `admin-*`, `didako-vine`, `didako-meditate`, `didako-walk-list`)은 `node tools/make-note-screens-2.js 디다코주소 운영자주소 대문주소`로 다시 찍어요(운영자 화면은 `?demo` 가짜 데이터).

## 검색과 AI 답변에 잘 읽히게 하는 파일(2026-12-08)
사람들이 구글·네이버뿐 아니라 AI에게도 묻기 때문에, 로봇이 읽기 쉽게 만든 파일이 있어요. 자바스크립트를 실행하지 않는 로봇이 많아서, 접속할 때 그려지는 글(책 소개·차례·소식)은 HTML에 미리 써 두는 방식을 써요.

| 파일 | 하는 일 | 만드는 곳 |
|---|---|---|
| `books/<id>/index.html` 안의 `<!-- seo:... -->` 구간 | 책 소개·차례·자료 목록(HTML)과 대표 주소, 책 정보(구조화 데이터 Book) | `node tools/make-seo.js` |
| `sitemap.xml` | 사이트의 모든 쪽 목록(검색엔진에 제출해요) | 같은 도구 |
| `robots.txt` | 모든 로봇에게 열려 있다는 안내와 sitemap 주소 | 같은 도구 |
| `llms.txt` | 사이트 주요 쪽을 글로 모은 안내(AI용). 구글은 쓰지 않는다고 밝혔고, 쓰는 AI는 아직 적어요. 비용이 거의 없어서 두었어요 | 같은 도구 |
| `news/<글 이름>/index.html`, `news/feed.xml` | 운영자 사이트에서 올린 소식 글을 쪽마다 HTML로(검색용), RSS | `node tools/make-news-seo.js` (서버에 닿아야 해서 GitHub Actions `news-seo`가 하루 한 번 돌려요. 바로 반영하려면 [Actions] 탭 → news-seo → Run workflow) |

- **책을 더하거나 `site.js`의 책 글을 고친 뒤에는 `node tools/make-seo.js`를 한 번 돌려요.** 안 돌려도 화면은 그대로지만 검색 로봇이 보는 글이 옛것으로 남아요. `node tools/make-seo.js --check`로 최신인지만 볼 수 있어요.
- 책 쪽(`books/<id>/index.html`)을 새로 만들면 그 안에 `<div id="bookDetail"></div>`가 있어야 도구가 글을 채워 넣어요. 새 쪽(책이 아닌 쪽)을 만들면 `tools/make-seo.js`의 `PAGES`에 한 줄을 더해요.
- 화면에서는 `books.js`가 접속하면 미리 써 둔 글을 지우고 같은 모양으로 다시 그려요(보이는 모습은 같아요).
- 구글에게 '대표 주소'를 알리는 `canonical`, 홈의 단체 정보(Organization·WebSite)도 이 도구가 넣어요.

## 첫 과 미리보기(웹으로 읽기, 2026-12-08)
- 「성경의 절기」「4대 신경」「두 성전 사이」는 1과 전체를 `/books/<id>/preview/`에서 웹으로 읽을 수 있어요(사용자가 이 세 권의 공개를 정했어요). 책 상세의 [무료 미리보기] 단추가 여기로 이어져요.
- 쪽은 `node tools/make-preview.js <책 파일.json> <그림 폴더>`가 만들어요(책 파일은 관리자 사이트 [교재]에서 받은 `<id>.book.json`). 읽을 글·질문·그림·각주·마무리를 싣고, 모임 리더용 안내는 싣지 않아요. 만든 뒤 `site.js`의 그 책에 `preview`를 적고 `node tools/make-seo.js`를 돌려요.
- 미리보기 쪽에는 읽기 단추가 둘 있어요. 둘 다 `preview.js`가 화면 가득한 읽기 창으로 보여 줘요(읽던 곳·글자 크기·어두운 화면은 이 기기에만 저장).
  - **[책 모양 그대로 보기]**: 실제 책 PDF(퍼플 본문 PDF)의 표지와 첫 과 쪽을 그림으로 만든 것을 넘겨 봐요(`books/<id>/preview/pages/NN.webp`, 표지는 `books/covers/<id>.webp`). 휴대폰은 한 쪽씩, 넓은 화면은 펼친 두 쪽씩 보이고, 밀기·양옆 누르기·방향키·아래 막대로 넘기며 [확대]도 돼요. 쪽 그림은 `python3 tools/make-preview-pages.py <본문 PDF> <책 id> <마지막 쪽>`으로 만들고(pdftoppm과 Pillow 필요), 책 PDF 원본은 올리지 않아요. 책 쪽수나 편집이 바뀌면 다시 만들어요.
  - **[글자 크기 바꿔 읽기]**: 같은 글을 가로 단으로 흘려 넣어 글자 크기를 바꿔 읽어요(목차 이동 포함).
  - 글 쪽의 HTML은 그대로라 검색에는 영향이 없어요. `preview.js`·`books.css`를 고치면 `make-preview.js`로 미리보기 쪽을 다시 만들거나 쪽의 `?v=` 번호를 바꿔요.
- 다른 책의 미리보기를 더하려면 먼저 사용자가 공개할 책과 분량을 정해요.

## 절기 날짜표(해마다 갱신, 2026-12-08)
- 「성경의 절기」 책 쪽 자료실에 [절기 날짜표](`/books/feasts/calendar/`), 달력 파일(`books/files/feasts-calendar.ics`), 엑셀 표(`feasts-calendar.csv`)가 있어요. 유월절·칠칠절·나팔절·속죄일·초막절·부림절·봉헌절의 양력 날짜를 해마다 정리하고, 부활절·성령강림주일(서방교회)과 안식년도 곁들여요.
- 세 파일은 `node tools/make-feasts-calendar.js`가 한꺼번에 만들어요(유대 달력의 고정된 계산 규칙, Node만 있으면 돼요). **해마다 1월에 한 번** 돌리면 올해부터 6년치로 바뀌어요(`node tools/make-feasts-calendar.js 2027 6`처럼 시작 해를 줄 수도 있어요). 돌린 뒤 `node tools/make-seo.js`도 돌려요(sitemap·llms.txt).
- 기준은 책의 절기 달력표와 같아요. 초실절은 랍비 전통의 첫째 달 16일, 칠칠절은 거기서 50일째(셋째 달 6일)로 셈하고, 책이 소개하는 다른 읽기는 따르지 않는다고 쪽에 적었어요. 유대의 하루는 전날 저녁에 시작해서 표의 날짜는 '낮이 속한 날'이에요.
- 날짜를 믿어도 되는지 맞춰 보는 도구: `tools/check-feasts-calendar.py`(외부 달력 프로그램 pyluach와 하루도 어긋나지 않는지 비교해요. `python3 -m venv /tmp/hv && /tmp/hv/bin/pip install pyluach` 뒤 `/tmp/hv/bin/python tools/check-feasts-calendar.py`). 1950~2149년 2000줄이 모두 같음을 확인했어요.
- `node tools/make-feasts-calendar.js --check`로 파일이 지금 계산과 같은지만 볼 수 있어요.

## 교회사 연표와 지도(2026-12-08)
- 「한 교회의 길」 1~5권 책 쪽 자료실에 [교회사 연표와 지도](`/books/church-path/timeline/`)와 엑셀 표(`books/files/church-timeline.csv`)가 있어요. 권마다 갈래별 연대 띠와 지도를 나란히 놓고, 연도를 끌거나 재생을 누르면 사건이 쌓여요. 자바스크립트가 없어도 쪽 아래의 표로 같은 내용을 읽어요.
- 쪽·그림 스크립트·꾸밈·지도 파일은 모두 `node tools/make-church-timeline.js`가 만들어요(`--check`는 낡았는지만 봐요). 만든 뒤 `node tools/make-seo.js`도 돌려요(sitemap·llms.txt).
- 사건은 `tools/church-timeline/events.psv`(권|번호|시작해|끝해|사건|갈래|곳|위도|경도|연대 글|과)에 있어요. 연대와 사건 이름은 교재 원고(gbs 저장소 `docs/basic-books/church-path-N.md`)의 "기준표 ①"을 따르고, 곳과 좌표는 사건마다 대표하는 한 곳이에요. 줄을 더하거나 고치고 도구를 다시 돌리면 돼요. 그림 스크립트와 꾸밈은 `tools/church-timeline/client.js`, `client.css`(쪽이 이 파일을 복사해서 써요. `books.css`·`site.js`는 건드리지 않아요).
- 지도 땅 모양은 `tools/church-timeline/maps.json`에 들어 있고 평소에는 다시 만들 필요가 없어요. 다시 만들 때는 `make-maps.js` 머리말의 순서를 따라요(Natural Earth 퍼블릭 도메인, 출처는 `/credits/`).

## 히브리어·헬라어 글자표(2026-12-08)
- 「히브리어 기초」「헬라어 기초」 책 쪽 자료실에 글자표 웹 쪽(`/books/hebrew-basics/letters/`, `/books/greek-basics/letters/`), 인쇄용 PDF(A4 세 쪽, `books/files/hebrew-letters.pdf`, `greek-letters.pdf`), 연습지 PDF(A4 네 쪽: 따라 쓰기·글자 읽기·낱말 읽기·정답, `hebrew-practice.pdf`, `greek-practice.pdf`; 낱말은 `tools/letter-charts/data.json`의 `words`), 엑셀 표(`*.csv`)가 있어요.
- 모두 `node tools/make-letter-charts.js`(PDF까지는 `--pdf`, `--check`는 낡았는지만 봐요)가 만들어요. 만든 뒤 `node tools/make-seo.js`도 돌려요.
- 글자 이름·한글 소리·그림·외우는 요령은 교재 원고(gbs 저장소 `docs/basic-books/hebrew-basics.md`, `greek-basics.md`)의 표를 그대로 옮긴 `tools/letter-charts/data.json`에 있어요. 교재의 표기가 바뀌면 이 파일을 먼저 고치고 도구를 다시 돌려요. 꾸밈은 `tools/letter-charts/letters.css`(`books/letters.css`로 복사돼요). 글자 글꼴은 Google Fonts의 Noto Serif Hebrew·Noto Serif예요(출처는 `/credits/`).

## 방문 통계(쿠키 없는 GoatCounter, 2026-12-08부터 켜짐: 이름 `koinobia`, 통계 화면 koinobia.goatcounter.com)
1. goatcounter.com에서 가입하고 이름(예: `koinobia`)을 정해요. 주소가 `koinobia.goatcounter.com`이 돼요.
2. `site.js`의 `analytics: { goatcounter: '' }` 안에 그 이름을 적어요. 비어 있으면 꺼져 있어요.
3. 켜기 전에 개인정보 처리방침(`privacy/index.html` 9장)에 한 줄을 먼저 더하고 시행일을 바꿔요. 이름·내용은 모으지 않고, 쿠키 없이 어느 쪽을 몇 번 봤는지만 세요.
4. `site.js`를 고쳤으니 모든 쪽의 `site.js?v=` 번호를 오늘 날짜로 바꿔요(위 '파일 버전 번호').

## 앱 화면 사진 바꾸기
- 사진은 `screens/koide/`, `screens/didako/`에 있어요(휴대폰 `phone-1~4.jpg`, 컴퓨터 `pc-1.jpg`).
- 같은 이름으로 사진을 바꿔 올리면 끝이에요. 사진 아래 설명이나 장수를 바꾸려면 `site.js`의 `screens`를 고쳐요.
- 앱 화면(위 막대 등)이 바뀌면 `node tools/make-screens.js 코이데app주소 디다코app주소`(앱 탭 10장) → `python3 tools/make-thumbs.py`(작은 판) → `node tools/make-church-screens.js 코이데app주소 디다코주소`(교회 쪽 세 장, 교회 도구 `screens/insights/` 네 장, 세 층 노트·교회)를 차례로 돌려요. 세 층의 공동체 사진(`layers/comm.jpg`)은 위 막대가 없어 손으로만 바꿔요(2026-12-16).
- 각 앱의 데모 모드로 다시 찍으려면 저장소 맨 위에서 `node tools/make-screens.js`(Playwright가 있는 곳에서). 찍은 뒤에는 `python3 tools/make-thumbs.py`로 작은 판(-xs 240px, -s 460px)도 같이 만들어요. 큰 사진을 작게 줄여 보이면 글자가 뭉개져서, 화면이 알맞은 판을 골라 써요.
- 텔리오처럼 `screens`가 없는 앱은 "화면은 준비 중이에요"로 보여요.

## 챗지피티 같은 AI에게 고쳐 달라고 할 때
아래 글을 먼저 붙여 넣고, 그 다음에 고칠 파일 내용과 바라는 점을 적어 주세요.

```
이 사이트는 빌드 도구 없이 HTML·CSS·JS 파일만으로 된 GitHub Pages 사이트야.
- 탭: 홈(index.html), 이야기(about/index.html), 앱(apps/index.html), 교회(church/index.html), 소식(news/index.html)
- 탭 목록은 tabs.js의 TABS, 모양은 tabs.css
- 이야기·앱·소식의 모양은 page.css, 색은 :root 변수만 써(새 색을 만들지 마)
- 앱 정보와 화면 사진 목록은 site.js의 apps, 소식은 운영자 사이트('소식' 메뉴)
- 말투는 "~해요"체로 쉽고 따뜻하게
고친 파일은 전체 내용을 다시 보여 주고, 무엇을 바꿨는지 한 줄씩 알려 줘.
```

## 교재 올리기
교재 페이지는 두 단계예요. `/books/`는 표지와 제목만 있는 목록(분류 `kind`가 둘 이상이면 분류별로 나뉨)이고, 책을 누르면 `/books/<id>/`의 상세 페이지(소개·특징·차례·구매 문의)로 가요. 결제 없이 먼저 열었어요. `site.js`의 `books`가 비어 있으면 "첫 교재를 준비하고 있습니다"가 보여요.
- **새 교재 더하기**: ① `site.js`의 `books`에 한 권을 적어요(적는 모양은 그 위 주석, `id`는 영문 소문자·숫자·하이픈). ② 표지 그림을 `books/covers/<id>.webp`(책 크기 176×248mm 비율의 세로 그림, 900×1268)로 올려요. ③ `books/feasts/index.html`을 `books/<id>/index.html`로 복사해서 `data-book="<id>"`와 위쪽 제목·설명·공유 그림 주소(`og:*`, `books/covers/share/<id>.jpg`)만 바꿔요. ④ `site.js`를 고쳤으니 모든 페이지의 `site.js?v=` 번호를 올려요.
- **종이책은 교보문고 바로출판(주문형 출판: 주문이 들어오면 한 권씩 인쇄·배송해 주는 서비스)에 올리는 쪽으로 정했어요(2026-12-01).** 이 사이트에는 결제·주문·배송 장치가 없고, PDF는 따로 팔지 않아요. 서비스에 책을 올려 주문 주소가 생기면 `site.js`의 그 책에 `buy: 'https://...'`를 적어요. 그러면 상세 페이지에 [종이책 주문하기]가 나오고, 비어 있는 동안은 [종이책 소식 문의](메일)가 나와요. 가격은 `print: { price: 숫자 }`로 적어요.
- **교보문고 바로출판POD에서 확인한 것(2026-12-01, 안내 노션 글 기준)**: B5 판형과 컬러 인쇄(표지는 늘 컬러, 내지는 컬러·흑백 선택) 가능. 개인저자로 가입하면 사업자등록 없이 되고(개인 통장 사본·신분증, 승인 1~3영업일), 대신 표지에 퍼플(PubPle) 로고가 꼭 들어가고 발행처가 퍼플이 돼요. 사업자로 가입하면 자기 출판사 이름·로고를 쓰지만 ISBN·납본을 직접 하고 세금계산서(역발행)를 내야 해요. 정가는 크기·종이·쪽수·컬러로 서비스가 정하고 승인 뒤에는 못 바꿔요. 저자 몫은 정가의 20%, 누적 1만 원 이상이면 다음 달 20일에 지급돼요. 쪽수는 30~1000쪽이고 50쪽 미만은 납본에서 빠져요(삼위일체 40쪽). 주문 뒤 영업일 3~4일에 출고, 1권부터 주문, 교보문고 온라인에서만 팔아요. 글꼴 저작권 책임은 저자에게 있고 OTF·Type1 글꼴은 오류가 날 수 있어 TTF를 권해요. 아직 확인 못 한 것: 개인저자 정산금의 세금 처리, 환불·교환 기준. (2026-12-02 결정: 크라운판 176×248mm, 내지 흑백·표지 컬러, 백색모조 80g. 공방 쪽수는 이 기준이에요. 삼위일체는 32쪽이라 납본에서 빠져요.)
- `books/index.html`의 FAQ는 위 내용으로 고쳤어요. 가격과 환불은 판매 승인이 난 뒤 확인해서 마저 채우고, 각 책의 `buy` 주소도 그때 적어요.
- **책 PDF 원본은 이 저장소(공개)에 올리지 않아요.** 올려도 되는 것은 무료 미리보기용 몇 쪽짜리 파일(`books/files/`)과 표지 그림(`books/covers/`)뿐이에요.
- 표지 그림(`books/covers/<id>.webp`, 900×1268)은 책 모양 없이 앞표지만 꽉 채운 그림이라 밝은 모드와 어두운 모드에서 똑같이 보여요(2026-12-02에 코덱스가 그린 그림 위에 제목과 로고를 얹은 퍼플 인쇄 앞표지로 바꿨어요. 원본은 gbs 저장소 `art/book-covers/`, 퍼플 표지 PDF를 만드는 도구에서 앞표지 PNG도 같이 나와요). 카카오톡·SNS 공유 미리보기는 가로로 긴 그림이 필요해서 같은 표지를 가운데에 두고 양옆을 표지 바탕색으로 채운 1200×630 사본을 `books/covers/share/<id>.jpg`에 두고, 각 상세 페이지 `og:image`가 그걸 가리켜요. 표지를 바꿀 때는 두 파일을 같이 바꿔요.

## 문의·후원·개인정보 처리방침 켜기
`site.js` 맨 위 설정에서 한 줄씩 채우면 돼요.
- `contactEmail`: 이메일을 적으면 아래쪽에 "문의"가 나타나고, 교회 페이지의 [문의하기]도 이 주소로 열려요. 지금은 개인정보 보호책임자 메일(`koinobia.admin@gmail.com`)로 켜 두었어요. 문의 전용 주소가 생기면 여기만 바꿔요.
- `donateUrl`: `/support/` 페이지의 후원하기 버튼 주소예요. 아래 `donate`를 채우면 비워 둬도 돼요. 둘 다 비면 후원 방법이 준비 중이라고 안내해요.
- `donate`: 후원 페이지의 카드·송금 후원 설정이에요. 켜는 순서는 아래 '후원 켜기'에 있어요.
- `privacyUrl`: 주소를 적으면 "준비 중"이 "개인정보 처리방침" 링크로 바뀌어요. 지금은 `https://koinobia.com/privacy/`로 켜 두었어요.
- `apps`의 `url`: 디다코·텔리오 주소를 적으면 "곧 만나요"가 [열기] 버튼으로 바뀌어요.
- `apps`의 `understand`: 홈 "기도 · 말씀 · 자람" 구역의 칸이에요. 칸 제목(`word`, 한 낱말), 긴 제목(`title`)과 [작은 제목, 풀이] 세 쌍(`items`)을 고치면 돼요. 이 칸이 있는 앱만 칸이 생겨요.
- `understandNote`: "기도 · 말씀 · 자람" 구역 아래의 작은 글이에요. 비우면 숨겨져요.

## 후원 켜기
후원 페이지(`/support/`)는 **돈 받는 방법을 `site.js`의 `donate`에 채우는 만큼만** 보여요. 지금은 모두 비어 있어서 "준비하고 있습니다"로 보여요. **채우는 날 두 앱의 `family-support.js`(원본 gbs `shared/family-ui/`)에 있는 `SITE_OPEN`도 `true`로 바꿔요.** 그래야 앱의 후원 안내에 [웹사이트에서 보기]가 다시 나와요(2026-12-23). 화면 코드는 `support.js`, 모양은 `support.css`예요.

| 채우는 칸 | 화면에 생기는 것 | 필요한 것 |
|---|---|---|
| `portone` (`storeId`, `channelKey`) | 금액 버튼 + [후원하기] 카드 결제(한 번) | 포트원 가입, 결제 회사(PG) 계약 |
| `monthly` (`billingChannelKey`, `endpoint`) | [한 번만 / 매달] 선택 | 위 + 매달 결제를 맡을 서버(아래) |
| `transfer` (`url`, `account`) | 토스 송금 버튼, 계좌 안내 | 없음(임시 방법) |
| `business` | 후원 페이지 맨 아래 사업자 정보 | 사업자등록 |

### 켜는 순서
1. **사업자등록**: 카드 결제를 받으려면 결제 회사(PG)와 계약해야 하고, 계약에는 사업자등록증이 필요해요(국세청 홈택스, 개인사업자 간이과세). 업종과 세금(후원금이 매출로 잡히는지)은 세무사나 국세청(126)에 먼저 물어보세요.
2. **포트원 가입**(portone.io): 가입만 하면 시험 결제 채널을 쓸 수 있어요. 시험 채널의 상점 아이디(`storeId`)와 채널 키(`channelKey`)를 `donate.portone`에 넣으면 실제 돈이 빠져나가지 않는 시험 결제를 해 볼 수 있어요.
3. **결제 회사 계약**: 포트원 콘솔에서 토스페이먼츠 같은 결제 회사를 골라 계약해요(사업자등록증 필요). 실제 결제 채널이 열리면 `channelKey`를 그 값으로 바꿔요. 키는 공개되어도 되는 값이에요(**비밀 키(API Secret)는 어디에도 넣지 마세요**).
4. **사업자 정보와 방침**: `donate.business`에 상호·대표·사업자등록번호·주소·연락처를 채우고, `privacy/index.html`의 5장(맡기는 외부 서비스)에 포트원과 결제 회사를 더하고 시행일을 바꿔요. 카드 번호는 이 사이트가 받지 않고, 결제 회사가 받아요.
5. **환불 글 확인**: `support/index.html`의 "영수증과 환불" 문구(7일 안에 환불)는 기본값이에요. 결제 회사 심사 때 환불 규정을 묻기도 하니, 실제로 지킬 수 있는 말로 고쳐 두세요.
6. 기부금영수증은 발급하지 않아요(발급하려면 별도 자격이 필요해요). 페이지에도 그렇게 적혀 있어요.

### 돈이 들어온 기록은 어디서 보나
포트원 콘솔의 결제 내역과, 정산은 결제 회사 콘솔에서 봐요. 이 사이트에는 후원자 정보도 금액도 남지 않아요.

### 매달 후원(서버가 필요해요)
카드를 등록하는 것(빌링키 발급)까지는 이 페이지가 하고, **매달 같은 날 카드를 결제하는 일은 비밀 키가 있는 서버가 해요.** 서버는 코이데 저장소(`koinobia/pray-for`)의 `supabase/047_donation_monthly.sql`(표와 함수)과 `supabase/functions/donate-monthly`(Edge Function)이고, 켜는 순서는 그 저장소 `docs/setup.md` 50장이에요. 서버를 켜기 전에는 `monthly`를 비워 두세요(비어 있으면 "매달" 선택과 "매달 후원 멈추기"가 보이지 않아요). 켜면 `monthly.endpoint`에 함수 주소(`https://프로젝트ref.supabase.co/functions/v1/donate-monthly`)와 `billingChannelKey`를 넣어요.

서버와 이 페이지의 약속(JSON, `POST endpoint`):
- 시작 `{ "action": "start", "billingKey": "…", "amount": 30000, "issueId": "…" }` → 서버가 카드를 확인하고 **첫 결제를 바로 하고** 성공하면 `{ "ok": true, "code": "XXXX-XXXX-XXXX" }`. 이 **후원 번호**를 페이지가 한 번 보여 줘요(서버에는 번호의 해시만 있어서 다시 알려 줄 수 없어요). 실패하면 `ok: false`와 한국어 `message`.
- 멈추기 `{ "action": "cancel", "code": "XXXX-XXXX-XXXX" }` → `{ "ok": true }`. "매달 후원 멈추기"에서 후원하는 사람이 스스로 해요.
- 서버는 이름·연락처를 받지 않고, 금액은 서버에서도 다시 확인해요(1,000원 이상 1,000,000원 이하). 매달 결제는 하루 한 번 서버가 해요(실패하면 3일 뒤 다시, 3번 실패하면 멈춤).
- 후원 번호를 잃은 분은 문의로 알려 받아요. 포트원 결제 내역의 결제 번호(`koi-m-이름표-번호`)로 운영자가 줄을 찾아 멈춰요(setup.md 50장 11번).
- 켜기 전에 이 사이트 `privacy/index.html`에 결제 처리(포트원·결제 회사)와 서버에 두는 항목(카드 등록 열쇠·금액·결제일·상태, 멈춘 뒤 13개월 보관)을 넣어요.

## GitHub Pages 켜기
저장소 Settings → Pages → Deploy from a branch → `main` / `(root)` 로 저장하세요. 잠시 뒤 https://koinobia.com/ 에서 보여요(www도 같은 곳으로 와요). 예전 https://kwjgl.github.io/koinobia/ 주소는 GitHub이 새 주소로 넘겨 줘요.

## 도메인
- `koinobia.com`은 가비아에서 관리해요. 자동 연장이 켜져 있는지 가끔 확인해 주세요.
- 이 저장소에 연결한 도메인은 Settings → Pages의 Custom domain에서 정해요. 그러면 저장소 맨 위에 `CNAME` 파일이 생기는데, **지우지 마세요.** 지우면 도메인 연결이 풀려요.
- 코이데는 따로 `koinobia/koide` 저장소에서 https://koide.koinobia.com/app/ 로 열려요.

## 아이콘과 링크 미리보기 그림
- 대문은 앱이 아니라서 휴대폰 홈 화면 아이콘은 두지 않아요. 로고(엮인 세 고리 매듭)는 브라우저 탭 아이콘(`icons/favicon.svg`, `icons/favicon-32.png`)과 카카오톡 같은 링크 미리보기 그림(`og.png`)에만 작게 써요.
- 대문 첫 화면의 큰 매듭과 "우리 앱" 카드 구석의 작은 매듭도 이 로고와 같은 모양·방향이에요(고리 하나가 위로. 왼쪽 아래가 기도, 오른쪽 아래가 말씀, 위 가운데가 자람). 로고를 바꾸면 `index.html`의 `Knot`도 같이 맞춰 주세요.
- 앱 아이콘(`icons/app-koide.svg`, `icons/app-didako.svg`, `icons/app-telio.svg`)은 홈의 앱 탭·카드, "기도와 말씀" 카드, "앱" 탭에 같이 쓰여요. 코이데(pray-for)·디다코(gbs)·텔리오(prokope) 저장소의 앱 아이콘이 바뀌면 이 파일도 같은 그림으로 바꿔요. SVG 주석 안에는 `--`를 쓰지 마세요(그림이 깨져요).
- 그림을 다시 만들려면 저장소 맨 위에서 `node tools/make-images.js`를 실행해요(Playwright가 있는 곳에서).
- 위쪽 메뉴와 맨 아래의 로고는 매듭 + 영문 워드마크 KOINOBIA예요(2026-11-18 확정). 로고 파일은 `icons/logo/`에 있고, `tools/make-logo.py`로 만들어요(만드는 법은 그 파일 맨 위에 적었어요). 로고 파일을 바꾸면 `node tools/make-images.js`를 다시 실행해 메뉴 로고(`tabs.js`)와 미리보기 그림(`og.png`)에도 반영해요. 쓰는 규칙은 브랜드 가이드라인의 ‘로고와 상징’에 있어요(브랜드 문서는 2026-11-19부터 비공개 저장소 `koinobia/koinobia-content`의 `docs/brand/`에 있어요).
- 이야기·앱·소식 페이지도 같은 미리보기 그림(`og.png`)을 써요. 각 페이지 `<head>`의 `og:url`은 그 페이지 주소예요.
- `index.html`의 `og:image`와 `og:url`은 새 도메인(https://koinobia.com/)으로 맞춰 두었어요. 도메인을 또 바꾸면 이 두 주소도 같이 바꿔 주세요. 안 바꾸면 미리보기 그림이 안 나올 수 있어요.

- **자료실(2026-12-05)**: 공방 아래쪽 '자료실'과 책 상세의 '자료실'은 `site.js` books의 `files`에서 그려요. `files: [['이름', '/books/files/파일', '한 줄 설명', '작은 정보(선택)']]`. 자료는 상자 하나에 한 줄씩 보여요(2026-12-05): 왼쪽에 주소 끝 확장자로 종류(ZIP·PDF·TXT, 웹 주소면 '웹'), 가운데 이름·설명·작은 정보(쪽수·크기 등), 오른쪽 [내려받기 ↓]나 [열기 →]. 공방 아래 자료실 칸에서는 설명을 숨기고 단추를 화살표만 남겨 자리를 아껴요. 종류가 카드에 보이니 이름에 (PDF) 같은 말은 붙이지 않아요. `files`를 적은 책만 나오고, 빈 배열이면 '자료 준비 중'으로 보여요. 파일은 `books/files/`에 올려요(책 본문 PDF는 올리지 않아요).
  - 「교수체제설계의 이론과 실제」(`isd`, 2026-12-06)의 자료 8개(`isd-*.docx/xlsx/pdf`)는 isd-book 저장소 `book/resources/`에서 만든 파일을 이름만 바꿔 올렸어요. 원고가 바뀌면 그쪽에서 다시 만들어 같은 이름으로 바꿔 올려요. 표지(`books/covers/isd.webp`)는 isd-book `book/cover/` 펼침 표지 PDF에서 앞표지만 잘라 만들었어요.
  - 「교육 데이터 분석」 1·2권의 실습 코드(`edu-data-1-code.zip`, `edu-data-2-code.zip`)는 `python3 tools/make-edu-data-code.py ../icando-efficacy/book`으로 책 원고에서 다시 만들어요. 책의 R 코드가 바뀌면 다시 만들어 올리고, 각 .R 파일을 R에서 실행해 오류가 없는지 확인해요. 예제 데이터는 코드가 `set.seed()`로 직접 만들어서 데이터 파일은 따로 없어요.

## 『자본』 용어집(2026-12-08)
- 「그리스도인을 위한 『자본』 강의」 1·2권 책 쪽 자료실에 [용어집](`/books/capital-1/glossary/`)과 엑셀 표(`books/files/capital-glossary.csv`)가 있어요. 낱말 73개(『자본』 1권 43, 2권 10, 3권 20)를 풀고, 낱말마다 강의 몇 권 몇 장에서 다루는지 적어요. 번역어와 표기는 강의 원고의 찾아보기 표시를 따라요(2026-12-08 대조). 그림 A~F(상품의 두 얼굴, 돈이 도는 길, 노동일 막대, 유기적 구성과 이윤율 곡선, 순환과 회전, 잉여가치가 나뉘는 길)를 보여 줘요. C·D·E는 막대를 움직이는 그림이에요.
- 도구는 `node tools/make-capital-glossary.js`(`--check`로 낡았는지만 봐요). 낱말과 풀이는 `tools/capital-glossary/terms.psv`, 그림 글은 도구 안 `FIGS`, 움직임과 꾸밈은 `tools/capital-glossary/client.{js,css}`예요. 책 원고의 표기가 정해지면 `terms.psv`를 먼저 맞춰요.
- 그림 색은 불변자본 파랑, 가변자본 초록, 잉여가치 노랑, 이자 빨강, 이윤 보라, 지대 주황이에요(검사한 값).

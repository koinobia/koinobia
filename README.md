# 코이노비아

코이데와 디다코, 책으로 들어가는 대문 사이트예요. 빌드 없이 HTML·CSS·JS 파일만으로 돼 있어요.

## 쪽과 메뉴(2026-12-24 새 디자인)
컴퓨터에서는 위 막대에 메뉴가 모두 보이고, 휴대폰에서는 로고, 돋보기(찾기), 더 보기(화면 가득 메뉴)가 보여요. 휴대폰 아래 탭 막대는 없어요.

| 메뉴 | 주소 | 내용을 고치는 곳 |
|---|---|---|
| 홈 | `/` | `index.html` (흐르는 책 줄은 도구가 채워요) |
| 앱 | `/apps/`, `/koide/`, `/didako/`, `/telio/`, `/apps/sseudot/` | 각 폴더의 `index.html`. 앱 쪽에는 코이데, 디다코, 텔리오만 둬요. 쓰닷.과 7리터, Deskmate Games는 만드는 사람 쪽(`/about/maker/#etc`)에서 이어요. 쓰닷. 소개 쪽은 링크가 끊기지 않게 그대로 두고, 7리터는 7liter.com으로 이어요(2027-01-01). 쓰닷. 소개 쪽의 모양은 `apps/apps.css` |
| 교육 | `/education/` | 코이노비아 교육의 소개와 의뢰. 분야(교사, 리더, 부모, 재정, 결혼)를 고르면 그 분야의 주제와 견본이 보여요. `?f=leader`처럼 적으면 그 분야가 열려요. 옛 주소 `/teacher-seminar/`와 `/leader-seminar/`는 여기로 이어요 |
| 리포트 | `/report/` | `report/` |
| 책 | `/books/` | 책장과 자료실은 `site.js`의 `books`·`bookShelves`에서 `node tools/make-seo.js`가 만들어요. 차례와 묶음은 `tools/books-page.js` |
| 라이브러리 | `/library/` | `tools/library/`의 글을 고치고 `node tools/make-library.js`를 돌려요(아래 '라이브러리 글 올리기') |
| 만드는 이야기 | `/news/`, `/about/` | 글은 운영자 사이트(admin.koinobia.com) '소식'에서 올려요. 맨 위 세 칸은 시작한 까닭 `/about/`, 만드는 사람 `/about/maker/`, 이름과 로고 `/about/brand/`로 이어요. 2027-01-02에 '이야기'와 '소식' 메뉴를 하나로 합쳤고, 주소는 모두 그대로예요 |

- 메뉴에 없는 쪽: 모임과 교회 `/church/`(홈, 앱, 코이데, 디다코 쪽과 찾기에서 들어가요. 메뉴에 넣지 않기로 했어요, 2026-12-24), 후원 `/support/`, 약관, 처리방침, 출처, 주간 보고서 자료실.
- 게임은 Deskmate Games의 방 `/games/`에 따로 있어요(2026-12-29). 코이노비아 쪽에서는 맨 아래 줄 끝의 'Deskmate Games' 하나로만 이어지고, 게임 쪽 맨 아래에는 '코이노비아가 만듭니다'가 있어요. 모양은 `games/games.css`, 움직임은 `games/games.js`(고치면 두 쪽의 `?v=` 번호를 올려요). 제목이나 게임 이름을 바꾸면 `tools/make-game-fonts.py`를 돌려요. 로고 그림은 `games/logo.svg`, `logo-line.svg`, `friends.svg`예요. 첫 쪽의 허그 파이트 그림은 dwittung 저장소의 `app/logo.webp`와 `app/cover/`, Heroes at the Gate 그림은 time-gate 저장소의 `app/logo.webp`와 `app/first-tall.webp`, `first-wide.webp`에서 가져와요(2027-01-01). `-wide`는 폭 521~820px에서만 쓰여요. 올타임 레전드는 Heroes at the Gate의 예전 이름이에요. 새 게임은 `games/index.html`의 '새 게임 자리'에 `<article class="po new"><h2 class="n">이름</h2><p>한 줄 소개</p><b>만들고 있습니다</b><div class="pic"><img src="/games/그림.webp" alt="설명"></div></article>`를 넣으면 칸 배치가 두 칸씩 두 줄로 저절로 바뀌어요. 넣은 뒤 `tools/make-game-fonts.py`를 돌리고, 맨 위 설명 두 곳과 `tools/make-seo.js`의 게임 줄에도 이름을 더해요.
- 넘겨넘겨 소개는 `/games/neomgyeo/`예요. 예전 주소 `/apps/neomgyeo/`로 들어오면 그리로 보내요. `/neomgyeo/`는 앱스토어와 앱에서 바로 들어오는 문의 쪽이라 따로 둬요. 영어 이름은 Don't Wake the Phone이고 영어 문의와 처리방침은 `/neomgyeo/en/`, `/neomgyeo/en/privacy/`예요(2026-12-30). 한국어 쪽을 고치면 영어 쪽도 함께 고쳐요. 앱이 나오면 소개 쪽의 '준비하고 있습니다'를 받기 단추로 바꾸고 문의 쪽으로 잇는 링크를 넣어요.
- 교회 쪽의 이용료 글은 두 앱의 교회 안내(이용료 칸)와 같게 둬요.
- 후원 쪽은 아이폰 앱에서 명단에 올리기를 고른 분의 닉네임을 서버에서 읽어 보여 줘요. `/support/?names=demo`로 모양만 볼 수 있어요.

같이 쓰는 파일
- `tools/frame.js`: 모든 쪽의 위 막대, 맨 아래 링크, 글꼴, 파일 번호를 한 곳에서 맞춰요. 메뉴나 맨 아래 링크를 바꾸면 `MENU`·`FOOT`을 고치고(휴대폰 메뉴는 `tabs.js`의 `MENU`도) `node tools/frame.js`를 돌려요.
- **파일 버전 번호**: 같이 쓰는 CSS·JS를 고치면 `tools/frame.js`의 `V`를 바꾸고 `node tools/frame.js`를 돌려요. 모든 쪽의 `?v=` 번호가 함께 바뀌어요. 안 바꾸면 예전 화면이 남아요.
- `tabs.css`, `tabs.js`: 틀의 모양과 움직임(메뉴, 찾기, 쪽 넘어가기, 다음 쪽 미리 받기, 방문 수 세기).
- `look.css`, `look.js`: 홈, 앱, 코이데, 디다코, 책, 이야기, 라이브러리, 소식 목록의 모양과 움직임.
- `page.css`: 책 상세, 소식 글, 후원, 약관처럼 읽는 쪽의 모양. 책 쪽은 `books.css`도 같이 써요. 한 쪽에서 `look.css`와 `page.css`를 같이 쓰지 않아요.
- 색: 흰색, 회색 바탕 `#F4F5F8`, 먹 `#14161F`, 회색 글 `#626675`, 청금색 `#2B3FAE`, 짙은 청금 `#141C4F`. 어두운 화면은 따로 없어요.
- 글꼴: 프리텐다드 하나(`fonts/`). 사이트에 쓰인 글자만 골라 담은 `-a`와 나머지 `-b`로 나눠, 보통은 `-a`만 받아요. 새 글자가 많이 늘면 `python3 tools/make-fonts.py 원본.woff2`로 다시 만들어요.

사진이 늦게 뜨지 않게 하는 약속
- 화면에 보이는 크기(두 배 선명도)의 webp만 써요. 앱 화면과 그림은 `img/`에 있어요.
- 책 표지와 소식 사진은 `python3 tools/make-small.py`가 줄여서 `img/`, `img/news/`에 두고 `img/small.json`에 자리 바탕색을 적어요. GitHub Actions `news-seo`가 저절로 돌려요.
- 첫 화면 사진은 `<link rel="preload">`로 먼저 받고, 나머지는 첫 화면이 다 뜬 뒤 미리 받아 둬요.

## 라이브러리 글 올리기(2026-12-25)
라이브러리는 **교회에서 무언가를 맡은 분**(교사, 소그룹 리더, 대표기도를 맡은 분, 부서 담당자)을 위한 곳이에요(2027-01-02, 사용자). 글은 주제가 아니라 찾아오는 상황으로 나눠요: 가르칠 때, 모임을 이끌 때, 기도를 맡았을 때, 성경이 궁금할 때. 맡은 분이 급할 때 찾을 물음이 아니면 올리지 않아요. 양식과 미리보기 같은 자료는 책에, 앱을 만든 이야기와 새 안내는 만드는 이야기에 둬요.
1. `tools/library/<글 이름>.html`에 본문을 써요. 비슷한 글을 복사해서 고치는 것이 쉬워요. `<!-- 그림 -->` 자리에 그림이 들어가요.
2. `tools/library/list.js`에 한 줄을 더해요(상황, 제목, 한 줄 답, 그림 이름, 날짜). 상황마다 적힌 순서대로 목록에 나와요. 새 그림은 `tools/library/pics.js`에 그려요.
3. `node tools/make-library.js`, `node tools/make-library-share.js`(링크 미리보기 그림, playwright 필요), `node tools/make-seo.js`를 차례로 돌려요.
- 글을 고치면 `list.js`의 그 글에 `updated: '고친 날'`을 적어요. 글 이름(주소)은 공개한 뒤 바꾸지 않아요.
- 글 쓰는 약속: 제목은 사람들이 찾는 물음 그대로, 첫 두세 문장에서 바로 답하기, 그림이나 계산이나 예시 하나, 끝에는 그 상황에 맞는 것 **하나만** 권하기(가르칠 때는 교사 세미나, 모임은 디다코, 설문은 리포트, 기도는 코이데, 성경은 그 내용의 교재나 읽기표. 더 꼭 맞는 것이 있으면 그것으로). 연구나 역사를 쓰면 맨 아래에 출처를 적어요. 성경 본문은 옮기지 않고 장절과 쉬운 풀이만 써요. 겪지 않은 일을 겪은 것처럼 쓰지 않아요.
- 글 끝의 글쓴이 소개는 `tools/make-library.js`의 `ME`예요. 만드는 사람 쪽(`/about/maker/`)의 첫 문장은 두 사람 소개라 "돕는 사람들"로 끝나고, 나머지 말은 같게 둬요(2027-01-02).
- 모양은 `library.css`, 상황 고르기와 통독 계산은 `library.js`예요.

## 소식 올리기
**소식 글은 모두 운영자 사이트(admin.koinobia.com) '소식' 메뉴에서 쓰고, 고치고, 지워요.** 글은 서버(Supabase)에 저장되고 `blog.js`가 읽어 와 보여 줘요. `news.js`는 2026-11-30부터 일부러 비워 둔 파일이에요. 거기에 글이 남아 있으면 운영자 사이트에서 지운 글이 다시 나타나기 때문이에요(옛 글 사본은 git 기록에 있어요). 서버에 못 닿으면 마지막으로 받아 둔 글(브라우저에 기억)만 보이고, 처음 방문이면 소식이 비어 보여요.
- 개발 노트에 사진을 붙이려면 `images: [['/screens/notes/사진.jpg', '사진 설명']]`처럼 적어요. 노트용 사진은 `screens/notes/`에 있고, 앱 화면이 바뀌면 `node tools/make-note-screens.js`로 다시 찍어요. GitHub 웹에서 연필(✏️) 버튼으로 고치고 저장(Commit)하면 1~2분 뒤 사이트에 보여요.
- 서버로 옮긴 글(2026-11-30 이후)에는 운영자 사이트에서 사진을 바꾸는 칸이 아직 없어서, 글의 사진 칸(`images`)은 서버 SQL로만 바꿔요. 2026-12-01에 더한 사진 8장(`didako-books-*`, `admin-*`, `didako-vine`, `didako-meditate`, `didako-walk-list`)은 `node tools/make-note-screens-2.js 디다코주소 운영자주소 대문주소`로 다시 찍어요(운영자 화면은 `?demo` 가짜 데이터).

## 개인정보 처리방침을 고칠 때(2026-12-29)
방침(`privacy/index.html`)의 시행일을 바꾸고, **바뀐 내용은 방침 14장에 쌓지 않아요.** `privacy/history/index.html` 맨 위에 시행일과 바뀐 내용을 한 칸 더해요(14장은 시행일 한 줄과 변경 이력 링크만 둬요). 리포트(`report/privacy/`)와 넘겨넘겨(`neomgyeo/privacy/`) 방침도 같아요. 처리 항목을 줄이거나 바꾸는 일은 앱 쪽 실제 동작과 먼저 맞춰요.

## 검색과 AI 답변에 잘 읽히게 하는 파일(2026-12-08)
사람들이 구글·네이버뿐 아니라 AI에게도 묻기 때문에, 로봇이 읽기 쉽게 만든 파일이 있어요. 자바스크립트를 실행하지 않는 로봇이 많아서, 접속할 때 그려지는 글(책 소개·차례·소식)은 HTML에 미리 써 두는 방식을 써요.

| 파일 | 하는 일 | 만드는 곳 |
|---|---|---|
| `books/<id>/index.html` 안의 `<!-- seo:... -->` 구간 | 책 소개·차례·자료 목록(HTML)과 대표 주소, 책 정보(구조화 데이터 Book) | `node tools/make-seo.js` |
| `books/index.html`의 책장과 자료실, 홈과 디다코 쪽의 흐르는 책 줄, `news/index.html`의 목록 | 같은 도구가 `site.js`와 `news/list.json`으로 채워요(모양은 `tools/books-page.js`) | 같은 도구 |
| `search.json` | 돋보기(찾기)가 읽는 목록 | 같은 도구 |
| `sitemap.xml` | 사이트의 모든 쪽 목록(검색엔진에 제출해요) | 같은 도구 |
| `robots.txt` | 모든 로봇에게 열려 있다는 안내와 sitemap 주소 | 같은 도구 |
| `llms.txt` | 사이트 주요 쪽을 글로 모은 안내(AI용). 구글은 쓰지 않는다고 밝혔고, 쓰는 AI는 아직 적어요. 비용이 거의 없어서 두었어요 | 같은 도구 |
| `news/<글 이름>/index.html`, `news/feed.xml` | 운영자 사이트에서 올린 소식 글을 쪽마다 HTML로(검색용), RSS | `node tools/make-news-seo.js` (서버에 닿아야 해서 GitHub Actions `news-seo`가 하루 한 번 돌려요. 바로 반영하려면 [Actions] 탭 → news-seo → Run workflow) |

- **책을 더하거나 `site.js`의 책 글을 고친 뒤에는 `python3 tools/make-small.py`와 `node tools/make-seo.js`를 돌려요.** 안 돌려도 main에 합치면 GitHub Actions `news-seo`가 같은 일을 해요. `node tools/make-seo.js --check`로 최신인지만 볼 수 있어요.
- 방금 올린 소식은 목록 맨 위에 바로 나오고(`news/list.js`), 그 글의 쪽이 만들어지기 전까지는 `/news/read/#글이름`에서 읽어요. 예전 주소 `/news/#글이름`도 그 글로 이어져요. 서버에 닿지 않는 곳에서 소식 쪽의 모양만 바꿀 때는 `node tools/make-news-seo.js --from-pages`를 써요.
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
2. `tabs.js` 맨 위의 `GOATCOUNTER`에 그 이름을 적어요. 비우면 꺼져요.
3. 켜기 전에 개인정보 처리방침(`privacy/index.html` 9장)에 한 줄을 먼저 더하고 시행일을 바꿔요. 이름·내용은 모으지 않고, 쿠키 없이 어느 쪽을 몇 번 봤는지만 세요.
4. `tabs.js`를 고쳤으니 파일 버전 번호를 바꿔요(위 '파일 버전 번호').

## 디다코 앱 주소 바꾸기
- 디다코 앱은 지금 `https://dokima.koinobia.com`에 있어요(2027-01-03, 성경 학습 앱이 디다코와 하나가 됐어요). `didako.koinobia.com`으로 옮겨 가면 `tools/frame.js`의 `DIDAKO` 한 줄을 바꾸고 `node tools/frame.js`, `node tools/make-seo.js`를 돌려요. 새 링크를 넣을 때는 `<a data-app="didako" href="…">`로 적으면 함께 바뀌어요.
- 예전 소개 주소 `/dokima/`는 `/didako/`로 보내요. 지우지 마세요.

## 앱 화면 사진 바꾸기
- 홈과 앱 쪽의 화면은 `img/koide-*.webp`, `img/didako-*.webp`, `img/telio-*.webp`예요. 앱의 둘러보기(`?demo`)를 찍어 줄인 것이에요. 디다코와 텔리오는 휴대폰 390×772(`-p-`, 폭 542px)와 컴퓨터 1280×735(`-w-`, 폭 1257px)로 찍었어요(2027-01-03). `didako-story-*`는 이야기 그림, `didako-stage-*`는 단계 그림이에요. 앱 화면이 바뀌면 같은 이름으로 바꿔 올려요.
- 모임과 교회 쪽 사진은 `img/ch-*.webp`(두 앱의 데모를 390×773으로 찍어 580px로 줄인 것)예요. 소식과 예전 교회 쪽 사진은 `screens/`에 있고 `node tools/make-church-screens.js 코이데app주소 디다코주소`로 다시 찍어요. 소식 글의 사진은 `screens/notes/`, `screens/news/`예요.

## 챗지피티 같은 AI에게 고쳐 달라고 할 때
아래 글을 먼저 붙여 넣고, 그 다음에 고칠 파일 내용과 바라는 점을 적어 주세요.

```
이 사이트는 빌드 도구 없이 HTML·CSS·JS 파일만으로 된 GitHub Pages 사이트야.
- 메뉴: 홈(index.html), 앱(apps/, koide/, didako/), 교육(education/), 리포트(report/), 책(books/), 라이브러리(library/), 만드는 이야기(news/, about/)
- 위 막대와 맨 아래는 tools/frame.js, 모양은 tabs.css
- 홈·앱·책·이야기·소식 목록의 모양은 look.css, 읽는 쪽은 page.css. 색은 :root 변수만 써(새 색을 만들지 마)
- 책 정보는 site.js의 books, 소식은 운영자 사이트('소식' 메뉴)
- 말투는 "~해요"체로 쉽고 따뜻하게
고친 파일은 전체 내용을 다시 보여 주고, 무엇을 바꿨는지 한 줄씩 알려 줘.
```

## 교재 올리기
교재 페이지는 두 단계예요. `/books/`는 표지와 제목만 있는 목록(분류 `kind`가 둘 이상이면 분류별로 나뉨)이고, 책을 누르면 `/books/<id>/`의 상세 페이지(소개·특징·차례·구매 문의)로 가요. 결제 없이 먼저 열었어요. `site.js`의 `books`가 비어 있으면 "첫 교재를 준비하고 있습니다"가 보여요.
- **새 교재 더하기**: ① `site.js`의 `books`에 한 권을 적어요(적는 모양은 그 위 주석, `id`는 영문 소문자·숫자·하이픈). ② 표지 그림을 `books/covers/<id>.webp`(책 크기 176×248mm 비율의 세로 그림, 900×1268)로 올려요. ③ `books/feasts/index.html`을 `books/<id>/index.html`로 복사해서 `data-book="<id>"`와 위쪽 제목·설명·공유 그림 주소(`og:*`, `books/covers/share/<id>.jpg`)만 바꿔요. ④ `site.js`를 고쳤으니 모든 페이지의 `site.js?v=` 번호를 올려요.
- **종이책은 교보문고 바로출판(주문형 출판: 주문이 들어오면 한 권씩 인쇄·배송해 주는 서비스)에 올리는 쪽으로 정했어요(2026-12-01).** 이 사이트에는 결제·주문·배송 장치가 없고, PDF는 따로 팔지 않아요. 서비스에 책을 올려 주문 주소가 생기면 `site.js`의 그 책에 `buy: 'https://...'`를 적어요. 그러면 상세 페이지에 [종이책 주문하기]가 나오고, 비어 있는 동안은 [종이책 소식 문의](메일)가 나와요. 가격은 `print: { price: 숫자 }`로 적어요.
- **교보문고 바로출판POD에서 확인한 것(2026-12-01, 안내 노션 글 기준)**: B5 판형과 컬러 인쇄(표지는 늘 컬러, 내지는 컬러·흑백 선택) 가능. 개인저자로 가입하면 사업자등록 없이 되고(개인 통장 사본·신분증, 승인 1~3영업일), 대신 표지에 퍼플(PubPle) 로고가 꼭 들어가고 발행처가 퍼플이 돼요. 사업자로 가입하면 자기 출판사 이름·로고를 쓰지만 ISBN·납본을 직접 하고 세금계산서(역발행)를 내야 해요. 정가는 크기·종이·쪽수·컬러로 서비스가 정하고 승인 뒤에는 못 바꿔요. 저자 몫은 정가의 20%, 누적 1만 원 이상이면 다음 달 20일에 지급돼요. 쪽수는 30~1000쪽이고 50쪽 미만은 납본에서 빠져요(삼위일체 40쪽). 주문 뒤 영업일 3~4일에 출고, 1권부터 주문, 교보문고 온라인에서만 팔아요. 글꼴 저작권 책임은 저자에게 있고 OTF·Type1 글꼴은 오류가 날 수 있어 TTF를 권해요. 아직 확인 못 한 것: 개인저자 정산금의 세금 처리, 환불·교환 기준. (2026-12-02 결정: 크라운판 176×248mm, 내지 흑백·표지 컬러, 백색모조 80g. 책 쪽수는 이 기준이에요. 삼위일체는 32쪽이라 납본에서 빠져요.)
- `books/index.html`의 FAQ는 위 내용으로 고쳤어요. 가격과 환불은 판매 승인이 난 뒤 확인해서 마저 채우고, 각 책의 `buy` 주소도 그때 적어요.
- **책 PDF 원본은 이 저장소(공개)에 올리지 않아요.** 올려도 되는 것은 무료 미리보기용 몇 쪽짜리 파일(`books/files/`)과 표지 그림(`books/covers/`)뿐이에요.
- 표지 그림(`books/covers/<id>.webp`, 900×1268)은 책 모양 없이 앞표지만 꽉 채운 그림이라 밝은 모드와 어두운 모드에서 똑같이 보여요(2026-12-02에 코덱스가 그린 그림 위에 제목과 로고를 얹은 퍼플 인쇄 앞표지로 바꿨어요. 원본은 gbs 저장소 `art/book-covers/`, 퍼플 표지 PDF를 만드는 도구에서 앞표지 PNG도 같이 나와요). 카카오톡·SNS 공유 미리보기는 가로로 긴 그림이 필요해서 같은 표지를 가운데에 두고 양옆을 표지 바탕색으로 채운 1200×630 사본을 `books/covers/share/<id>.jpg`에 두고, 각 상세 페이지 `og:image`가 그걸 가리켜요. 표지를 바꿀 때는 두 파일을 같이 바꿔요.

## 문의·후원·개인정보 처리방침 켜기
`site.js` 맨 위 설정에서 한 줄씩 채우면 돼요.
- `contactEmail`: 교회와 책 쪽의 [문의하기]가 이 주소로 열려요. 맨 아래 "문의"는 `tools/frame.js`의 `MAIL`이에요. 지금은 개인정보 보호책임자 메일(`koinobia.admin@gmail.com`)로 켜 두었어요. 문의 전용 주소가 생기면 여기만 바꿔요.
- `donateUrl`: `/support/` 페이지의 후원하기 버튼 주소예요. 아래 `donate`를 채우면 비워 둬도 돼요. 둘 다 비면 후원 방법이 준비 중이라고 안내해요.
- `donate`: 후원 페이지의 카드·송금 후원 설정이에요. 켜는 순서는 아래 '후원 켜기'에 있어요.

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
- 대문은 앱이 아니라서 휴대폰 홈 화면 아이콘은 두지 않아요. 로고(올리브 가지, 2026-12-26부터)는 브라우저 탭 아이콘(`icons/favicon.svg`, `icons/favicon-32.png`)과 "이름과 로고" 쪽(`about/brand/`)에 써요.
- 앱 아이콘(`icons/app-koide.svg`, `icons/app-didako.svg`, `icons/app-telio.svg`)은 홈의 앱 탭·카드, "기도와 말씀" 카드, "앱" 탭에 같이 쓰여요. 코이데(pray-for)·디다코(gbs)·텔리오(prokope) 저장소의 앱 아이콘이 바뀌면 이 파일도 같은 그림으로 바꿔요. SVG 주석 안에는 `--`를 쓰지 마세요(그림이 깨져요).
- 그림을 다시 만들려면 저장소 맨 위에서 `node tools/make-images.js`를 실행해요(Playwright가 있는 곳에서).
- 위 막대의 로고는 영문 워드마크 KOINOBIA예요. `tabs.css`의 `--logo`에 들어 있고, 원본은 `icons/logo/koinobia-wordmark.svg`예요. 탭 아이콘과 링크 미리보기 그림(`og.png`)은 `node tools/make-images.js`가 만들어요. `og.png`를 새로 만들면 `tools/frame.js`의 `og.png?v=` 번호도 바꿔요.
- 이야기·앱·소식 페이지도 같은 미리보기 그림(`og.png`)을 써요. 각 페이지 `<head>`의 `og:url`은 그 페이지 주소예요.
- `index.html`의 `og:image`와 `og:url`은 새 도메인(https://koinobia.com/)으로 맞춰 두었어요. 도메인을 또 바꾸면 이 두 주소도 같이 바꿔 주세요. 안 바꾸면 미리보기 그림이 안 나올 수 있어요.

- **자료실(2026-12-05)**: 책 아래쪽 '자료실'과 책 상세의 '자료실'은 `site.js` books의 `files`에서 그려요. `files: [['이름', '/books/files/파일', '한 줄 설명', '작은 정보(선택)']]`. 자료는 상자 하나에 한 줄씩 보여요(2026-12-05): 왼쪽에 주소 끝 확장자로 종류(ZIP·PDF·TXT, 웹 주소면 '웹'), 가운데 이름·설명·작은 정보(쪽수·크기 등), 오른쪽 [내려받기 ↓]나 [열기 →]. 책 아래 자료실 칸에서는 설명을 숨기고 단추를 화살표만 남겨 자리를 아껴요. 종류가 카드에 보이니 이름에 (PDF) 같은 말은 붙이지 않아요. `files`를 적은 책만 나오고, 빈 배열이면 '자료 준비 중'으로 보여요. 파일은 `books/files/`에 올려요(책 본문 PDF는 올리지 않아요).
  - 「교수체제설계의 이론과 실제」(`isd`, 2026-12-06)의 자료 8개(`isd-*.docx/xlsx/pdf`)는 isd-book 저장소 `book/resources/`에서 만든 파일을 이름만 바꿔 올렸어요. 원고가 바뀌면 그쪽에서 다시 만들어 같은 이름으로 바꿔 올려요. 표지(`books/covers/isd.webp`)는 isd-book `book/cover/` 펼침 표지 PDF에서 앞표지만 잘라 만들었어요.
  - 「교육 데이터 분석」 1·2권의 실습 코드(`edu-data-1-code.zip`, `edu-data-2-code.zip`)는 `python3 tools/make-edu-data-code.py ../icando-efficacy/book`으로 책 원고에서 다시 만들어요. 책의 R 코드가 바뀌면 다시 만들어 올리고, 각 .R 파일을 R에서 실행해 오류가 없는지 확인해요. 예제 데이터는 코드가 `set.seed()`로 직접 만들어서 데이터 파일은 따로 없어요.

## 『자본』 용어집(2026-12-08)
- 「그리스도인을 위한 『자본』 강의」 1·2권 책 쪽 자료실에 [용어집](`/books/capital-1/glossary/`)과 엑셀 표(`books/files/capital-glossary.csv`)가 있어요. 낱말 73개(『자본』 1권 43, 2권 10, 3권 20)를 풀고, 낱말마다 강의 몇 권 몇 장에서 다루는지 적어요. 번역어와 표기는 강의 원고의 찾아보기 표시를 따라요(2026-12-08 대조). 그림 A~F(상품의 두 얼굴, 돈이 도는 길, 노동일 막대, 유기적 구성과 이윤율 곡선, 순환과 회전, 잉여가치가 나뉘는 길)를 보여 줘요. C·D·E는 막대를 움직이는 그림이에요.
- 도구는 `node tools/make-capital-glossary.js`(`--check`로 낡았는지만 봐요). 낱말과 풀이는 `tools/capital-glossary/terms.psv`, 그림 글은 도구 안 `FIGS`, 움직임과 꾸밈은 `tools/capital-glossary/client.{js,css}`예요. 책 원고의 표기가 정해지면 `terms.psv`를 먼저 맞춰요.
- 그림 색은 불변자본 파랑, 가변자본 초록, 잉여가치 노랑, 이자 빨강, 이윤 보라, 지대 주황이에요(검사한 값).

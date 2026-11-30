// 코이노비아 대문 설정 ─ 여기 한 곳만 고치면 됩니다.
// 값을 채우면 그 항목이 화면에 나타나고, 비워 두면(작은따옴표 사이를 비움) 나타나지 않거나 "준비 중"으로 보입니다.
window.KOINOBIA = {
  // 소식 글 가져오기. 운영자 사이트(admin.koinobia.com)의 '소식'에서 올린 글을 서버에서 읽어 와요(blog.js).
  // 둘 다 공개 값이에요(읽기만 되고, 공개된 글만 와요). 서버가 바뀌면 여기만 고쳐요. 비우면 news.js의 글만 보여요.
  newsApi: { url: 'https://knzibzjnpkcpelwfqdvx.supabase.co', key: 'sb_publishable_zWrybkJVwpzQ04XnUoxnSA_keakooJI' },
  // 문의 받을 이메일 주소. 예: 'hello@example.com'. 비우면 문의 칸이 숨겨집니다.
  contactEmail: 'koinobia.admin@gmail.com',
  // 후원 안내 페이지(/support/)의 [후원하기] 버튼 주소(https://로 시작). 아래 donate를 채우면 거기서 바로 후원하니 비워 둬도 돼요.
  // donate도 donateUrl도 비어 있으면 '준비 중'으로 보입니다.
  donateUrl: '',
  // 후원 페이지(/support/)의 후원 방법. 채운 것만 화면에 나타나요. 자세한 켜는 순서는 README의 '후원 켜기'를 보세요.
  //   portone: 카드 후원(한 번). 포트원(portone.io) 관리자 콘솔에서 복사한 두 값이에요(둘 다 공개되어도 되는 값).
  //            storeId = 상점 아이디, channelKey = 결제 채널 키. 시험 채널 값을 넣으면 실제 돈이 빠져나가지 않는 시험 결제가 돼요.
  //   monthly: 카드 후원(매달). 카드를 등록하는 '빌링키 채널 키'(billingChannelKey)와, 매달 결제를 맡는 서버 주소(endpoint)가 둘 다 있어야 켜져요.
  //            서버는 아직 없어요(README '매달 후원' 참고). 비워 두면 '매달' 선택이 나타나지 않아요.
  //   transfer: 결제 회사 계약 전에 쓸 수 있는 임시 방법. url = 토스 송금 링크(https://toss.me/...), account = 계좌 안내 글.
  //   amounts: 금액 버튼(원). 비우면 10,000 · 30,000 · 50,000.
  //   business: 결제를 받으려면 화면에 밝혀야 하는 사업자 정보. name을 채우면 후원 페이지 맨 아래에 나타나요.
  donate: {
    portone: { storeId: '', channelKey: '' },
    monthly: { billingChannelKey: '', endpoint: '' },
    transfer: { url: '', account: '' },
    amounts: [10000, 30000, 50000],
    business: { name: '', owner: '', regNo: '', address: '', phone: '' }
  },
  // 교재 페이지(/books/)의 교재 목록. 비워 두면 '첫 교재를 준비하고 있습니다'로 보여요. 한 권을 아래 모양으로 적어 더하면 목록에 그 교재가 나타나요. 책마다 상세 페이지(books/<id>/index.html)도 하나씩 만들어요(README '교재 올리기').
  // 지금은 결제 없이 [구매 문의] 메일로 받아요. 사업자등록과 결제 연결이 끝나면 카드에 결제 단추를 더해요(docs는 README '교재 올리기').
  //   id: 영문 소문자·숫자·하이픈. app: 'didako' 같은 앱 이름(카드 색). title / sub: 제목과 부제. desc: 소개 글(한두 문장).
  //   points: 이 교재의 특징이나 목차 몇 줄(글자 배열). cover: 표지 사진 주소(/books/covers/이름.webp). 없으면 글자 표지가 나와요.
  //   preview: 무료 미리보기 PDF 주소(https:// 또는 /books/files/이름.pdf). 없으면 미리보기 단추가 숨겨져요. 미리보기에는 몇 쪽만 담아요.
  //   kind: 분류 이름(예: '소그룹 교재'). 둘 이상의 분류가 있으면 목록이 분류별로 나뉘어요. toc: 차례(글자 배열). 상세 페이지에만 보여요.
  //   pdf, print: 그 형태가 준비되었으면 { price: 숫자(원) } 또는 { price: null }(가격은 곧 알려 드립니다). 준비 안 된 형태는 빼요.
  //   status: 'soon'이면 '준비 중' 표시와 함께 문의 단추 대신 '소식 받기'가 나와요.
  //   예) { id: 'didako-1', app: 'didako', title: '교재 이름', sub: '부제', desc: '소개 글', points: ['특징 1', '특징 2'],
  //         cover: '/books/covers/didako-1.webp', preview: '/books/files/didako-1-preview.pdf', pdf: { price: 12000 }, print: { price: 18000 }, status: 'open' }
  // 유료 PDF 원본은 이 저장소(공개)에 올리지 않아요. 미리보기에 쓰는 몇 쪽짜리 파일만 올려요.
  books: [
    {
      id: 'feasts', app: 'didako', title: '성경의 절기', sub: '레위기 23장의 절기를 그리스도 안에서 읽는 12과 소그룹 교재',
      desc: '안식일과 유월절, 오순절, 속죄일, 초막절, 안식년과 희년까지 성경이 말하는 절기를 한 해의 순서대로 읽습니다. 각 절기가 그때 이스라엘에게 무엇이었는지를 본문과 그 시대 자료로 살펴본 뒤, 그리스도 안에서 어떻게 이루어졌는지를 봅니다. 절기를 다시 지키자는 책이 아니라, 그림자 너머의 실체를 배우는 책입니다.',
      points: [
        '한 해의 틀과 안식일에서 시작해 봄 절기, 가을 절기, 안식년과 희년, 부림절·봉헌절과 주의 날까지 열두 과',
        '과마다 마음 열기, 말씀 관찰, 삶에 적용으로 이어지는 질문으로 소그룹에서 함께 나눕니다',
        '성경 본문과 공개된 고대 자료의 출처를 각주로 밝혔습니다'
      ],
      kind: '소그룹 교재',
      toc: ['여호와의 절기: 한 해의 순서와 일곱', '안식일', '유월절과 무교절', '유월절과 주의 만찬', '초실절과 부활', '칠칠절과 오순절', '나팔절과 속죄일', '속죄일과 큰 대제사장', '초막절: 광야를 기억하다', '초막절의 물과 빛', '안식년과 희년', '나중에 생긴 절기와 마지막 잔치: 부림절·봉헌절, 그리고 주의 날'],
      cover: '/books/covers/feasts.webp', pdf: { price: null }, print: { price: null }, status: 'open'
    },
    {
      id: 'jesus-walk', app: 'didako', title: '예수님과 함께 걷기', sub: '누가복음 열두 장면으로 드리는 가정예배 교재',
      desc: '예수님이 걸으신 길에는 저마다의 사연을 품은 사람들이 있었습니다. 그물을 내려놓은 어부, 용서받은 여인, 길가에 쓰러진 사람, 집으로 돌아오는 아들까지. 이 책은 누가복음의 열두 장면을 따라 예수님이 사람들을 어떻게 만나시고, 사랑하시며, 변화시키시는지 살펴봅니다.',
      points: [
        '열두 과, 한 과에 15분에서 20분. 부모가 이끌고 아이도 함께 드립니다',
        '찬송, 말씀, 이야기, 기도 네 걸음으로 이어지고, 과마다 본문과 교리문답이 하나의 고백으로 만납니다',
        '과마다 오늘의 한 문장과, 이번 주 우리 집의 작은 실천이 있습니다'
      ],
      kind: '가정예배 교재',
      toc: ['가난한 이들에게 전해진 기쁜 소식', '그물을 내려놓고 따르다', '지붕을 열고 찾아온 사람들', '용서받은 사람이 사랑합니다', '예수님이 걸음을 멈추셨습니다', '모자람 속에서 받은 풍성함', '너희는 나를 누구라 하느냐', '길가에 쓰러진 사람', '한 가지 필요한 것', '집으로 돌아오는 길', '예수님이 머무신 집', '우리와 함께 걸으시는 분'],
      cover: '/books/covers/jesus-walk.webp', pdf: { price: null }, print: { price: null }, status: 'open'
    }
  ],
  // 개인정보 처리방침 주소(https://로 시작). 방침 글은 privacy/index.html에 있어요. 비우면 "개인정보 처리방침 · 준비 중"으로 보입니다.
  privacyUrl: 'https://koinobia.com/privacy/',
  // "기도와 말씀" 구역 아래에 한 번 보이는 작은 글. 비우면 숨겨집니다.
  understandNote: '웨스트민스터 대요리문답이 풀어 쓴 기도와 말씀의 뜻을 쉬운 말로 옮겼습니다.',
  // 앱 카드. url을 채우면 [열기] 버튼이 생기고, 비우면 "곧 만나요"로 보입니다.
  // screens: "앱" 탭에 나오는 화면 사진. phone은 휴대폰 화면, pc는 컴퓨터 화면이에요. [사진 파일, 사진 아래 설명] 쌍으로 적어요.
  //   사진은 screens/앱이름/ 폴더에 넣어요. 다시 찍으려면 node tools/make-screens.js. screens를 빼면 "화면은 준비 중이에요"로 보입니다.
  apps: [
    { id: 'koide', name: '코이데', tag: '기도', greek: '코이노니아(교제) + 데에시스(간구)',
      desc: '공동체가 서로의 기도제목을 나누고 함께 기도합니다. 나만의 기도 노트도 쓸 수 있습니다.',
      url: 'https://koide.koinobia.com/app/',
      // "기도와 말씀" 구역. understand가 있는 앱만 카드가 생겨요: items는 [작은 제목, 풀이] 세 쌍
      understand: { title: '코이데는 기도를 이렇게 이해합니다',
        items: [['하나님 아버지께', '주기도문을 따라 하늘 아버지께 기도합니다.'],
                ['예수 그리스도의 이름으로', '그리스도께서 지금도 우리를 위해 간구하십니다. 우리의 기도는 그 간구에 함께하는 것입니다.'],
                ['성령의 도우심으로', '우리를 잇는 기도의 끈은 성령의 교통하심(코이노니아)입니다.']] },
      screens: {
        phone: [['screens/koide/phone-1.jpg', '이번 달 함께 기도할 가정'],
                ['screens/koide/phone-2.jpg', '내 기도제목 쓰기'],
                ['screens/koide/phone-3.jpg', '기도하기'],
                ['screens/koide/phone-4.jpg', '지난 기록']],
        pc: [['screens/koide/pc-1.jpg', '컴퓨터에서 본 이번 달 화면']] } },
    { id: 'didako', name: '디다코', tag: '말씀', greek: '디다케(가르침) + 코이노니아(교제)',
      desc: '말씀 앞에서 생긴 질문을 품고 발견과 이어 갑니다. 교회의 성경공부 교재와 모임도 함께 준비하고 있습니다.',
      // 맨 위 주소예요. 지금은 디다코 노트(/note/)로 넘겨 줘요(gbs 설계서 2026-11-05)
      url: 'https://didako.koinobia.com/',
      understand: { title: '디다코는 말씀을 이렇게 이해합니다',
        items: [['아버지께서 주신 말씀', '공교회에서 선포되는 말씀을 공동체가 함께 읽고 듣습니다.'],
                ['그리스도를 가리키는 말씀', '성경 전체는 예수 그리스도를 증언합니다. 우리는 말씀을 통해 예수님이 어떤 분이시고 우리를 위해 무엇을 하셨는지 배웁니다.'],
                ['성령께서 깨닫게 하시는 말씀', '기도하며 말씀을 열고, 서로 나누며 마음에 간직합니다.']] },
      screens: {
        phone: [['screens/didako/phone-1.jpg', '이번 주의 질문과 말씀'],
                ['screens/didako/phone-2.jpg', '책장'],
                ['screens/didako/phone-3.jpg', '나눔하기'],
                ['screens/didako/phone-4.jpg', '내 기록']],
        pc: [['screens/didako/pc-1.jpg', '컴퓨터에서 본 이번 주 화면']] } },
    { id: 'telio', name: '텔리오', tag: '자람', greek: '텔로스(목적·끝·완성)에서 따온 이름',
      desc: '지적·신체적·영적·사회적 네 영역에서 한 해와 분기, 한 주의 걸음을 하나님 앞에서 돌보도록 준비하고 있습니다.',
      url: '' }
  ]
};

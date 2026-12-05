「교육 데이터 분석 {vol}」 실습 코드

이 폴더에는 책 {vol}권({start}~{end}장)의 R 코드가 장마다 한 파일씩 들어 있습니다.
예제 데이터는 모두 가상 데이터이고, 코드 안에서 set.seed()로 만듭니다.
그래서 따로 받을 데이터 파일이 없고, 누가 실행해도 책과 같은 숫자가 나옵니다.

쓰는 순서
  1. R과 RStudio를 설치합니다(책 부록 A).
  2. 이 압축 파일을 풀고, 폴더를 그대로 둡니다(helpers.R이 같은 폴더에 있어야 합니다).
  3. RStudio에서 00_install_packages.R을 열어 한 번 실행합니다(처음 한 번만).
  4. 공부할 장의 파일을 열고, RStudio 메뉴 Session > Set Working Directory > To Source File Location을 누릅니다.
  5. 위에서부터 한 줄씩 Ctrl+Enter(맥은 Cmd+Enter)로 실행하며 책과 결과를 비교합니다.

파일
  00_install_packages.R              필요한 패키지 설치(처음 한 번)
  helpers.R                          그림 모양 설정(고치지 않아도 됩니다)
{chapters}

마무리 퀴즈의 정답과 해설은 책에 있습니다.
코드는 R 4.3에서 확인했습니다. 오류나 궁금한 점은 koinobia.com에서 문의해 주세요.

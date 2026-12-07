# 「교육 데이터 분석」에서 쓰는 R 패키지를 한 번에 설치합니다.
# 처음 한 번만 실행하면 됩니다(인터넷 연결 필요, 몇 분 걸립니다).
# 설치 방법은 책의 부록 A "R과 RStudio 설치"에 있습니다.

install.packages(c(
  "tidyverse",          # 1장부터 모든 장
  "sandwich", "lmtest", # 강건 표준오차와 군집 표준오차(11~13, 20장)
  "lme4",               # 다층모형(14장)
  "eRm",                # 라쉬 모형(16~17장)
  "MatchIt",            # 성향점수 매칭(20장)
  "rpart", "pROC",      # 의사결정나무와 ROC 곡선(21장)
  "glmnet", "cluster"   # 라쏘와 군집 분석(21장)
))

# 책에서 "실행하지 않는 예시"로만 보여 준 패키지입니다. 직접 해 보고 싶을 때 설치하세요.
# install.packages(c("emmeans", "fixest", "car", "psych"))

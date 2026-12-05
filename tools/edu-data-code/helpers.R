# 「교육 데이터 분석」 장별 코드가 같이 쓰는 그림 설정입니다.
# 각 장 파일 맨 위의 source("helpers.R")가 이 파일을 불러옵니다. 이 파일은 고치지 않아도 됩니다.
#
#   theme_book()   그림 공통 모양(ggplot2)
#   book_colors    그림 공통 색(책이 흑백이라 검정과 회색 명암만 씁니다)

library(ggplot2)

book_colors <- c(primary = "#4d4d4d", accent = "#000000", accent_light = "#d9d9d9",
                 mid = "#999999", grey = "#4d4d4d", paper = "#ffffff",
                 ink = "#000000", grid = "#d9d9d9")

theme_book <- function(base_size = 12) {
  theme_minimal(base_size = base_size) +
    theme(
      text = element_text(color = book_colors[["ink"]]),
      plot.background = element_rect(fill = book_colors[["paper"]], color = NA),
      panel.background = element_rect(fill = book_colors[["paper"]], color = NA),
      plot.title = element_text(face = "bold", size = base_size + 1),
      plot.subtitle = element_text(color = book_colors[["grey"]]),
      panel.grid.major = element_line(color = book_colors[["grid"]], linewidth = 0.3),
      panel.grid.minor = element_blank(),
      axis.text = element_text(color = book_colors[["grey"]]),
      legend.position = "bottom"
    )
}
theme_set(theme_book())

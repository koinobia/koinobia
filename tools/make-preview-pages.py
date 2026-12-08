# 책 본문 PDF의 앞쪽 몇 쪽을 그림(WebP)으로 바꿔 미리보기 '책 모양 그대로 보기'에 쓰게 하는 도구예요(2026-12-08).
# 책 PDF에서 첫 과까지(표지 안쪽 제목, 차례, 읽는 법, 1과)를 쪽마다 그림으로 만들어 books/<id>/preview/pages/ 에 둬요.
# 쓰는 법(저장소 맨 위에서, pdftoppm과 Pillow가 있는 곳에서):
#   python3 tools/make-preview-pages.py <책 본문 PDF> <책 id> <끝 쪽>
#   예) python3 tools/make-preview-pages.py /mnt/project-files/didako-books/purple-bw/body/feasts-body.pdf feasts 13
# 끝 쪽은 1과의 마지막 쪽(2과가 시작하는 쪽 바로 앞)이에요. 만든 뒤 `node tools/make-preview.js ...`로 미리보기 쪽을 다시 만들어요.
# 공개하는 것은 끝 쪽까지뿐이고, 나머지 쪽은 올리지 않아요.
import os, subprocess, sys, tempfile, glob
from PIL import Image

pdf, book, last = sys.argv[1], sys.argv[2], int(sys.argv[3])
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'books', book, 'preview', 'pages')
os.makedirs(out, exist_ok=True)
for f in glob.glob(os.path.join(out, '*.webp')):
    os.remove(f)
with tempfile.TemporaryDirectory() as tmp:
    # 가로 약 900px(크라운판 182×254mm 기준 126dpi)
    subprocess.check_call(['pdftoppm', '-r', '126', '-f', '1', '-l', str(last), '-gray', '-png', pdf, os.path.join(tmp, 'p')])
    for i, f in enumerate(sorted(glob.glob(os.path.join(tmp, 'p-*.png'))), 1):
        im = Image.open(f).convert('L')
        name = os.path.join(out, '%02d.webp' % i)
        im.save(name, 'WEBP', quality=82, method=6)
        print(os.path.relpath(name, root), im.size, os.path.getsize(name) // 1024, 'KB')

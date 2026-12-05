# 앱 화면 사진(screens/앱/phone-N.jpg)의 작은 판을 만드는 도구예요.
# 원본(780px)을 대문에서 150~230px로 크게 줄여 보이면, 브라우저가 줄이는 과정에서 글자가 뭉개져 보여요.
# 그래서 미리 고르게 줄인 판을 두고(-xs 240px, -s 460px), 화면이 알맞은 것을 골라 쓰게 해요(srcset).
# 다시 만들 때: 저장소 맨 위에서  python3 tools/make-thumbs.py   (사진을 새로 찍은 뒤에도 한 번 돌려요)
import glob, os
from PIL import Image

root = os.path.join(os.path.dirname(__file__), '..')
for f in sorted(glob.glob(os.path.join(root, 'screens', '*', 'phone-[0-9].jpg'))):
    im = Image.open(f).convert('RGB')
    for suf, w in (('-xs', 240), ('-s', 460)):
        h = round(im.height * w / im.width)
        out = f[:-4] + suf + '.jpg'
        im.resize((w, h), Image.LANCZOS).save(out, quality=88, optimize=True, progressive=True)
        print(os.path.relpath(out, root), w, h)

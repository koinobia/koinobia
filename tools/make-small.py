#!/usr/bin/env python3
# 책 표지와 소식 사진을 화면에 보이는 크기(두 배 선명도)의 webp로 줄이는 도구예요(2026-12-24).
#
# 왜 필요한가요? 표지 원본(900×1268)이나 휴대폰 화면(780×1688)을 작은 자리에 그대로 쓰면 사진이 늦게 떠요.
# 줄인 사진은 img/ 아래에 두고, img/small.json에 자리 바탕색과 원본의 지문(sha)을 적어요. 지문이 같으면 다시 만들지 않아요.
#
#   python3 tools/make-small.py      (Pillow가 있어야 해요: pip install pillow)
#
#  - books/covers/<id>.webp      → img/<id>.webp              교육과 책 책장, 흐르는 줄, 자료실
#  - news/list.json의 글 사진     → img/news/<글>.webp, -2.webp 소식 목록의 작은 사진. 자르지 않아요
#  - 맨 위 글의 사진              → img/news/<글>-a.webp, -b.webp  둘 다 세로로 긴 사진이면 두 장, 아니면 첫 장만
# .github/workflows/news-seo.yml이 make-news-seo.js 다음, make-seo.js 앞에 돌려요.
import hashlib, json, os
from PIL import Image, ImageOps

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
os.chdir(ROOT)
SMALL = 'img/small.json'
old = json.load(open(SMALL, encoding='utf-8')) if os.path.exists(SMALL) else {}
new = {}


def small(src, out, how):
    """how(그림) → 줄인 그림. 원본이나 방식이 그대로면 예전 것을 써요"""
    sha = hashlib.sha256(open(src, 'rb').read() + how.__name__.encode()).hexdigest()[:16]
    if old.get(out, {}).get('sha') == sha and os.path.exists('img/' + out + '.webp'):
        new[out] = old[out]
        return
    im = how(ImageOps.exif_transpose(Image.open(src)).convert('RGB'))
    os.makedirs(os.path.dirname('img/' + out + '.webp'), exist_ok=True)
    im.save('img/' + out + '.webp', quality=82, method=6)
    r, g, b = im.resize((1, 1), Image.BOX).getpixel((0, 0))
    new[out] = {'color': '#%02x%02x%02x' % (r, g, b), 'w': im.width, 'h': im.height, 'sha': sha}
    print('만듦: img/' + out + '.webp', im.size)


def cover(im):
    return im.resize((440, round(440 * im.height / im.width)), Image.LANCZOS)


def whole(im):  # 소식 목록의 작은 사진. 세로든 가로든 자르지 않고 칸(두 배 선명도)에 들어가게만 줄여요
    return ImageOps.contain(im, (336, 240), Image.LANCZOS)


def tall(s):  # 책 표지나 휴대폰 화면처럼 세로로 긴 사진인가
    w, h = Image.open(s).size
    return h > w * 1.15


def feature(im):
    return im.resize((660, round(660 * im.height / im.width)), Image.LANCZOS) if im.width > 660 else im


for f in sorted(os.listdir('books/covers')):
    n, ext = os.path.splitext(f)
    if ext == '.webp' and not n.startswith('sheet-'):
        small('books/covers/' + f, n, cover)

posts = json.load(open('news/list.json', encoding='utf-8')) if os.path.exists('news/list.json') else []
for i, p in enumerate(posts):
    pics = [s.lstrip('/') for s in p.get('pics', []) if os.path.exists(s.lstrip('/'))]
    if not pics:
        continue
    # 앞의 두 장이 모두 세로로 길면 나란히 두 장, 아니면 첫 장만 써요
    pics = pics[:2] if len(pics) > 1 and tall(pics[0]) and tall(pics[1]) else pics[:1]
    for s, k in zip(pics, ('', '-2')):
        small(s, 'news/' + p['id'] + k, whole)
    if i == 0:
        for s, k in zip(pics, 'ab'):
            small(s, 'news/' + p['id'] + '-' + k, feature)

# 원본이 없어진 줄인 사진은 지워요
for k in set(old) - set(new):
    if os.path.exists('img/' + k + '.webp'):
        os.remove('img/' + k + '.webp')
json.dump(new, open(SMALL, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
print('줄인 사진', len(new), '장')

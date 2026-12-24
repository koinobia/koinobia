#!/usr/bin/env python3
# 책 표지와 소식 사진을 화면에 보이는 크기(두 배 선명도)의 webp로 줄이는 도구예요(2026-12-24).
#
# 왜 필요한가요? 표지 원본(900×1268)이나 휴대폰 화면(780×1688)을 작은 자리에 그대로 쓰면 사진이 늦게 떠요.
# 줄인 사진은 img/ 아래에 두고, img/small.json에 자리 바탕색과 원본의 지문(sha)을 적어요. 지문이 같으면 다시 만들지 않아요.
#
#   python3 tools/make-small.py      (Pillow가 있어야 해요: pip install pillow)
#
#  - books/covers/<id>.webp      → img/<id>.webp              공방 책장, 흐르는 줄, 자료실
#  - news/list.json의 글 사진 첫 장 → img/news/<글>.webp          소식 목록의 작은 사진
#  - 맨 위 글의 사진              → img/news/<글>-a.webp, -b.webp  사진이 책 표지처럼 세로로 같은 모양 둘이면 두 장, 아니면 한 장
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


def thumb(im):  # 4:3. 긴 휴대폰 화면은 상태 줄을 지난 위쪽을 잘라요
    if im.height > im.width * 1.6:
        im = im.crop((0, round(im.height * .1), im.width, round(im.height * .1 + im.width * .75)))
    return ImageOps.fit(im, (240, 180), Image.LANCZOS)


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
    small(pics[0], 'news/' + p['id'], thumb)
    if i == 0:
        size = [Image.open(s).size for s in pics[:2]]
        two = len(size) == 2 and size[0] == size[1] and 1.2 < size[0][1] / size[0][0] < 1.6
        for s, k in zip(pics[:2 if two else 1], 'ab'):
            small(s, 'news/' + p['id'] + '-' + k, feature)

# 원본이 없어진 줄인 사진은 지워요
for k in set(old) - set(new):
    if os.path.exists('img/' + k + '.webp'):
        os.remove('img/' + k + '.webp')
json.dump(new, open(SMALL, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
print('줄인 사진', len(new), '장')

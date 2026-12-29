#!/usr/bin/env python3
"""Deskmate Games의 방(/games/)에 쓰는 글꼴 두 벌을, 쓰인 글자만 골라 담아 만들어요(2026-12-29).

쓰는 법: python3 tools/make-game-fonts.py <GasoekOne-Regular.ttf> <BlackHanSans-Regular.ttf>
  games/name.woff2  게임 이름(가석 원)   games/head.woff2  제목(검은고딕)
/games/의 제목이나 게임 이름을 바꿔 새 글자가 생기면 다시 돌려 주세요. 빠진 글자는 프리텐다드로 보여요.
원본은 Google Fonts에서 받아요(둘 다 SIL 오픈 폰트 라이선스). fonttools와 brotli가 필요해요. 원본이 여러 조각이면 쉼표로 이어 적어요.
"""
import re, sys, glob, os
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.merge import Merger
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
html = ''.join(open(f, encoding='utf-8').read() for f in glob.glob(ROOT + '/games/**/index.html', recursive=True))
def text(tag): return ''.join(re.sub(r'<[^>]+>', '', x) for x in re.findall(tag, html, re.S))
need = {'name': text(r'<h[12] class="n">(.*?)</h[12]>'), 'head': text(r'<h[12]>(.*?)</h[12]>')}
for (name, chars), src in zip(need.items(), sys.argv[1:3]):
    parts = []
    for i, f in enumerate(src.split(',')):
        t = TTFont(f); have = set(t.getBestCmap())
        want = [ord(c) for c in set(chars + ' ') if ord(c) in have and not any(ord(c) in p for p, _ in parts)]
        if not want: continue
        s = subset.Subsetter(subset.Options()); s.populate(unicodes=want); s.subset(t); t.flavor = None
        p = '/tmp/%s-%d.ttf' % (name, i); t.save(p); parts.append((set(want), p))
    f = Merger().merge([p for _, p in parts]) if len(parts) > 1 else TTFont(parts[0][1])
    f.flavor = 'woff2'; f.save(ROOT + '/games/%s.woff2' % name)
    miss = set(chars) - {chr(c) for c in f.getBestCmap()} - {'\n'}
    print(name, len(f.getBestCmap()), '글자', os.path.getsize(ROOT + '/games/%s.woff2' % name), '바이트', '빠진 글자: ' + ''.join(miss) if miss else '')

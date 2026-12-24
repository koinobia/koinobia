#!/usr/bin/env python3
"""사이트 글꼴(프리텐다드 변수 글꼴)을 두 파일로 줄여 fonts/에 넣는 도구예요(2026-12-24).

  python3 tools/make-fonts.py <PretendardVariable.woff2 경로>

  fonts/pretendard-a.woff2 : 지금 사이트의 글(HTML, site.js, blog.js 등)에 나오는 글자. 모든 쪽이 맨 먼저 받아요.
  fonts/pretendard-b.woff2 : 자주 쓰는 한글 2,350자 가운데 a에 없는 나머지. a에 없는 글자가 나올 때만 받아요.
글을 많이 바꾼 뒤에 돌리면 돼요. 안 돌려도 b가 채워 주니 글자가 깨지지는 않아요.
원본: https://github.com/orioncactus/pretendard (SIL OFL 1.1). fontTools와 brotli가 필요해요.
"""
import pathlib, subprocess, sys, tempfile
root = pathlib.Path(__file__).resolve().parent.parent
src = sys.argv[1]
skip = ('studio', 'report', 'weekly-report', 'tools', 'art', '.git')
used = set(map(chr, range(32, 127)))
for f in root.rglob('*'):
    rel = f.relative_to(root)
    if rel.parts[0] in skip or f.suffix not in ('.html', '.js', '.json', '.css'):
        continue
    used |= set(f.read_text('utf-8', 'ignore'))
used = {c for c in used if ord(c) >= 32}
ks = {bytes([a, b]).decode('euc-kr') for a in range(0xB0, 0xC9) for b in range(0xA1, 0xFF)}
(root / 'fonts').mkdir(exist_ok=True)
for name, chars in (('a', used), ('b', ks - used)):
    with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as t:
        t.write(''.join(sorted(chars)))
    out = root / 'fonts' / f'pretendard-{name}.woff2'
    subprocess.run([sys.executable, '-m', 'fontTools.subset', src, '--text-file=' + t.name, '--flavor=woff2', '--output-file=' + str(out)], check=True)
    print(out.name, len(chars), '글자', out.stat().st_size // 1024, 'KB')

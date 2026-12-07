"""「교육 데이터 분석」 자료실의 실습 코드 압축 파일을 만들어요.

책 원고(비공개 저장소 kwjgl/icando-efficacy의 book/)의 장마다 R 코드 상자를 순서대로 모아
장별 .R 파일을 만들고, 1권(1~11장)과 2권(12~23장) 압축 파일로 묶어 books/files/에 둬요.
장 번호는 파일 이름이 아니라 책의 _quarto.yml 장 순서로 매겨요(2026-12-07 4장 카이제곱검정과 비모수 통계를
03b_ 파일로 끼워 넣어서, 그 뒤 장은 파일 번호보다 1 큽니다. 같은 날 2권에 14b_ 요인분석, 16b_ 매개분석과 구조방정식도 넣음).
정답 코드(ans), 책 안에서만 쓰는 설정은 빼요. helpers.R과 00_install_packages.R은 tools/edu-data-code/에 있어요.

쓰는 법(저장소 맨 위에서):  python3 tools/make-edu-data-code.py ../icando-efficacy/book
만든 뒤에는 R에서 각 파일을 실행해 오류가 없는지 확인해요(LANG=C.UTF-8 Rscript 파일.R).
"""
import re, glob, os, sys
src = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[2] if len(sys.argv) > 2 else '/tmp/edu-data-code'
os.makedirs(out, exist_ok=True)
# 책에 실리는 순서대로(_quarto.yml) 장 파일을 읽고, 그 순서로 장 번호를 매긴다
files = [f'{src}/' + m for m in re.findall(r'^\s*- (chapters/[\w]+\.qmd)', open(f'{src}/_quarto.yml', encoding='utf-8').read(), re.M)]
index = []
for num, f in enumerate(files, 1):
    t = open(f, encoding='utf-8').read()
    title = re.search(r'^# (.+?) \{#sec', t, re.M).group(1)
    # 본문 순서대로 절 제목과 코드 상자를 훑는다
    tokens = re.finditer(r'^(#{2,3}) ([^\n{]+?)(?: \{[^\n]*\})?$|```\{r\}\n(.*?)```', t, re.M | re.S)
    lines = []
    pkgs = []
    sec = [0, 0]
    pending = []
    for m in tokens:
        if m.group(1):
            lvl = len(m.group(1)); name = m.group(2).strip()
            if lvl == 2:
                sec = [sec[0] + 1, 0]; pending = [f'\n# ==== {num}.{sec[0]} {name} ' + '=' * 20]
            else:
                sec[1] += 1
                pending = [p for p in pending if not p.startswith('\n# ----')]
                pending.append(f'\n# ---- {num}.{sec[0]}.{sec[1]} {name}')
            continue
        chunk = m.group(3)
        opts = dict(re.findall(r'^#\| ([\w-]+): ?(.*)$', chunk, re.M))
        body = [l for l in chunk.splitlines() if not l.startswith('#|')]
        while body and not body[-1].strip(): body.pop()
        if not body: continue
        joined = '\n'.join(body)
        if opts.get('label', '').startswith('ans') or re.search(r'(?<![\w.])ans\(', joined) or 'print_answers' in joined: continue
        if opts.get('label') == 'setup':
            for l in body:
                l = l.replace('source("../R/helpers.R")', 'source("helpers.R")  # 그림 모양(같은 폴더에 둡니다)')
                if l.startswith('library('): pkgs.append(l[8:-1])
                lines.append(l)
            continue
        if pending:
            lines.extend(pending); pending = []
        lab = opts.get('label', '')
        note = ''
        if opts.get('echo') == 'false':
            note = '  (책에는 결과만 실린 마무리 퀴즈용 코드)' if 'quiz' in lab else '  (책에는 결과만 실린 코드)'
        if opts.get('eval') == 'false':
            note = '  (책에서는 실행하지 않은 예시, 필요하면 # 를 지우고 실행)'
            body = ['# ' + l if l.strip() and not l.startswith('#') else l for l in body]
        if opts.get('fig-cap'):
            cap = opts['fig-cap'].strip('"')
            lines.append(f'\n# [그림] {cap}{note}')
        else:
            lines.append(f'\n#{note}' if note else '')
        lines.extend(body)
    header = [
        f'# 「교육 데이터 분석」 {num}장. {title}',
        '#',
        '# 이 파일은 책 본문의 R 코드를 순서대로 모은 것입니다.',
        '# 예제 데이터는 모두 가상 데이터이며, set.seed()로 만들어서 누가 실행해도 같은 숫자가 나옵니다.',
        '# 쓰는 법: 이 파일과 helpers.R을 같은 폴더에 두고, RStudio에서 위에서부터 한 줄씩(Ctrl+Enter) 실행하세요.',
        f'# 필요한 패키지: {", ".join(pkgs)}   (설치는 00_install_packages.R)',
        '# 마무리 퀴즈의 정답과 해설은 책에 있습니다.',
        '',
    ]
    name = f'{num:02d}_' + re.sub(r'^\d+[a-z]?_', '', os.path.basename(f)[:-4]) + '.R'
    with open(f'{out}/{name}', 'w', encoding='utf-8') as fh:
        text = '\n'.join(header + lines).rstrip() + '\n'
        text = text.replace('#  (', '# (').replace('.  (책에는', '. (책에는')
        fh.write(text)
    index.append((num, title, name, pkgs))


import shutil, zipfile
for f in ('helpers.R', '00_install_packages.R'):
    shutil.copy(os.path.join(here, 'edu-data-code', f), out)
for vol, rng in ((1, range(1, 12)), (2, range(12, 24))):
    d = f'edu-data-{vol}-code'
    files = ['00_install_packages.R', 'helpers.R'] + [i[2] for i in index if i[0] in rng]
    chap = '\n'.join(f'  {i[2]:<34} {i[0]}장 {i[1]}' for i in index if i[0] in rng)
    readme = open(os.path.join(here, 'edu-data-code', 'README.txt'), encoding='utf-8').read().format(
        vol=vol, start=rng.start, end=rng.stop - 1, chapters=chap)
    zpath = os.path.join(here, '..', 'books', 'files', d + '.zip')
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr(f'{d}/README.txt', '\ufeff' + readme.replace('\n', '\r\n'))
        for f in files:
            z.write(os.path.join(out, f), f'{d}/{f}')
    print(zpath)

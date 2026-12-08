#!/usr/bin/env python3
"""절기 날짜표(books/files/feasts-calendar.csv)를 외부 달력 프로그램(pyluach)과 맞춰 보는 확인용 코드예요(2026-12-08).
날짜 셈을 고치거나 해를 더한 뒤 한 번 돌려요. 하루라도 다르면 멈춰요.

  python3 -m venv /tmp/hv && /tmp/hv/bin/pip install pyluach
  /tmp/hv/bin/python tools/check-feasts-calendar.py [CSV 경로]
"""
import csv, sys, datetime
from pyluach import dates, hebrewcal

path = sys.argv[1] if len(sys.argv) > 1 else 'books/files/feasts-calendar.csv'

def greg(hy, hm, hd):
    return dates.HebrewDate(hy, hm, hd).to_pydate()

# pyluach 달 번호: 니산 1 … 엘룰 6, 티슈리 7 … 아달 12(윤년은 아달 1월 12, 아달 2월 13)
def want(Y, name):
    hs, ha = Y + 3760, Y + 3761
    adar = 13 if hebrewcal.Year(hs).leap else 12
    return {
        '부림절': (greg(hs, adar, 14), None),
        '유월절': (greg(hs, 1, 14), None),
        '무교절': (greg(hs, 1, 15), greg(hs, 1, 21)),
        '초실절(첫 열매 단)': (greg(hs, 1, 16), None),
        '칠칠절(오순절)': (greg(hs, 3, 6), None),
        '나팔절': (greg(ha, 7, 1), None),
        '속죄일': (greg(ha, 7, 10), None),
        '초막절': (greg(ha, 7, 15), greg(ha, 7, 21)),
        '초막절 여덟째 날': (greg(ha, 7, 22), None),
        '안식년': (greg(ha, 7, 1), greg(ha + 1, 7, 1) - datetime.timedelta(days=1)),
        '봉헌절(하누카)': (greg(ha, 9, 25), greg(ha, 9, 25) + datetime.timedelta(days=7)),
    }[name]

bad = n = 0
with open(path, encoding='utf-8-sig', newline='') as f:
    for r in csv.DictReader(f):
        s, e = want(int(r['연도']), r['절기'])
        e = e or s
        n += 1
        if (s.isoformat(), e.isoformat()) != (r['시작일'], r['끝나는 날']):
            bad += 1
            print('다름:', r['연도'], r['절기'], '표', r['시작일'], r['끝나는 날'], '| pyluach', s, e)
print(n, '줄 중', bad, '줄이 다름' if bad else '줄 모두 같아요')
sys.exit(1 if bad else 0)

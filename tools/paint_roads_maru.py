"""마루광장 앞 진입로·큰길 갈림목 바닥 그림 고치기 (2026-12-01~02, 카카오 로드뷰 2025-12 + 정사영상 대조)

원래 바닥 그림(ground.jpg)·재질 지도(matid.png)는 이 자리를 숲·잔디로 칠해 두어서 '길 위로 숲이 삐져나온' 모양이었다.
정사영상을 보고 그린 길 다각형(모서리를 둥글게 다듬음)으로 아스팔트를 칠하고, 마루광장 밖에 잘못 칠한 데크 무늬도 길로 바꾼다.
한 번만 돌리는 스크립트: 원본(8c3022f)에서 시작해야 같은 결과가 나온다.
  git checkout 8c3022f -- data/campuses/songsim/images/ground.jpg data/campuses/songsim/images/matid.png
  python3 tools/paint_roads_maru.py
"""
import numpy as np
from PIL import Image, ImageDraw
R = 'data/campuses/songsim/images/'
# 마루광장(평지 데크) — src/10-terrain-edits.js 의 MARU.POLY 와 같아야 함
PLAZA = [(122,44),(160,44),(162,52),(164,70),(166,84),(168.2,102.9),(160,110),(150,98),(137,91),(129,69),(122,60)]
# 정사영상을 보고 그린 길(모형 좌표 x, z) — src/10-terrain-edits.js 의 MARU.ROADS 와 같아야 함
ROADS = [
 [(201.7,44.2),(206.7,40),(213.3,33.3),(223.3,35.8),(233.3,43.3),(243.3,52.5),(250,61.7),(250,73.3),(240,68.3),(228.3,63.3),(218.3,61.7),(211.7,58.3),(206.7,54.2),(202.5,50.8)],
 [(201.5,43.5),(204,47),(201,50.5),(182.5,68),(176,73.5),(172.5,68.6)],
 [(208,57.5),(215,60),(212.5,64.5),(206,70),(200.8,74.6),(176,75.5),(175,70.5),(183,70),(200,70),(205,66)],
 [(170.5,66),(177,64),(181,72),(176.5,77)],
]
def chaikin(P, n=3):
    P = [np.array(p, float) for p in P]
    for _ in range(n):
        Q = []
        for i in range(len(P)):
            a, b = P[i], P[(i+1) % len(P)]
            Q += [a*.75+b*.25, a*.25+b*.75]
        P = Q
    return [tuple(p) for p in P]
def inside(x, z, P):
    c = False; j = len(P)-1
    for i in range(len(P)):
        p, q = P[i], P[j]
        if (p[1] > z) != (q[1] > z) and x < (q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0]: c = not c
        j = i
    return c
m = np.array(Image.open(R+'matid.png')); W = m.shape[1]
g = np.array(Image.open(R+'ground.jpg').convert('RGB'))
rng = np.random.default_rng(3)
def paint(mask):
    mask &= (m != 160)
    n = rng.integers(-5, 6, size=int(mask.sum()))
    g[mask] = np.stack([76+n, 72+n, 67+n], 1); m[mask] = 20
# 1) 마루광장 밖 데크 무늬(60) → 길
X0, X1 = int((158+320)/640*W), int((184+320)/640*W); Z0, Z1 = int((64+320)/640*W), int((104+320)/640*W)
mk = np.zeros_like(m, bool)
for X in range(X0, X1):
    for Z in range(Z0, Z1):
        x = X/W*640-320; z = Z/W*640-320
        if m[Z, X] == 60 and not inside(x, z, PLAZA): mk[Z, X] = True
paint(mk)
# 2) 길 다각형
img = Image.new('L', (W, W), 0); d = ImageDraw.Draw(img)
P = lambda p: ((p[0]+320)/640*W, (p[1]+320)/640*W)
for poly in ROADS: d.polygon([P(p) for p in chaikin(poly)], fill=255)
paint(np.array(img) > 0)
# 3) 가운데 화단 섬은 숲 바닥(초록)으로 — src/31-maru-plaza.js 의 섬 다각형과 같음
ISLAND=[(182.5,69.5),(184,67.5),(199.5,52),(201.5,50.8),(203.5,52.5),(203,55.5),(207,57.5),(211,57.5),(213,60),(211.5,63.5),(206,68),(199,69.8),(185,70.2)]
img = Image.new('L', (W, W), 0); d = ImageDraw.Draw(img); d.polygon([P(p) for p in ISLAND], fill=255)
mk = np.array(img) > 0; n2 = rng.integers(-8, 9, size=int(mk.sum())); g[mk] = np.stack([62+n2, 84+n2, 48+n2], 1); m[mk] = 100
Image.fromarray(m).save(R+'matid.png'); Image.fromarray(g).save(R+'ground.jpg', quality=92)
print('done')

# 정사영상을 보고 그린 길 다각형으로 바닥 그림·재질 지도의 길을 칠한다(마루광장 앞 진입로·큰길 갈림목, 2026-12-01)
import numpy as np
from PIL import Image,ImageDraw
R='data/campuses/songsim/images/'
POLYS=[
 [(188,15),(202,15),(213,33),(205,38)],                                    # 큰길(북쪽에서 내려옴)
 [(197,45),(205,37),(213,33),(222,36),(231,43),(241,51),(249,58),(249,70),(240,67),(229,62),(219,59),(208,56),(200,51)],  # 갈림목
 [(194,44),(200,50),(177,68),(172,63)],                                    # 북쪽 갈래(터널로)
 [(207,55),(212,58),(205,66),(200,71),(176,74),(175,68),(198,66),(203,61)], # 남쪽 갈래
 [(170,60),(178,62),(180,74),(171,75)],                                    # 입구 앞 만나는 곳
]
m=Image.open(R+'matid.png');W=m.size[0]
g=Image.open(R+'ground.jpg').convert('RGB')
mask=Image.new('L',(W,W),0);d=ImageDraw.Draw(mask)
P=lambda p:((p[0]+320)/640*W,(p[1]+320)/640*W)
for poly in POLYS:d.polygon([P(p) for p in poly],fill=255)
mk=np.array(mask)>0;ma=np.array(m);ga=np.array(g)
mk&=(ma!=160)
rng=np.random.default_rng(3);noise=rng.integers(-5,6,size=mk.sum())
ga[mk]=np.stack([76+noise,72+noise,67+noise],1);ma[mk]=20
Image.fromarray(ma).save(R+'matid.png');Image.fromarray(ga).save(R+'ground.jpg',quality=92)
x0,x1,z0,z1=150,250,10,100;b=lambda S:(int((x0+320)/640*S),int((z0+320)/640*S),int((x1+320)/640*S),int((z1+320)/640*S))
o=Image.open(R+'ortho.jpg').convert('RGB');pv=Image.new('RGB',(810,400));pv.paste(o.crop(b(o.size[0])).resize((400,400)),(0,0));pv.paste(Image.fromarray(ga).crop(b(W)).resize((400,400)),(410,0));pv.save('/tmp/claude-0/t/roadpoly_prev.png')
print(int(mk.sum()))

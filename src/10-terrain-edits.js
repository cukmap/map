// ===== 땅 다듬기 1차(사용자 2026-12-01: 지형이 너무 울퉁불퉁) =====
// 등고선에서 만든 4 m 높이 격자를 한 번 부드럽게 한다(5칸 가중 평균을 가로·세로로 두 번 ≈ 반지름 6 m).
// 건물 둘레 8 m 안은 건물 높이와 맞아야 하므로 그대로, 8~16 m에서 천천히 섞는다. 아래 장소별 손질(평지·낮춤)은 이 다음에 그대로 적용된다.
{const a=T.levels,N=T.nx||161,st=T.step,K=[1,4,6,4,1],KEEP=8,BL=8,ORIG=Float64Array.from(a);
 let cur=Float64Array.from(a);
 for(let pass=0;pass<2;pass++){const tmp=new Float64Array(N*N),out=new Float64Array(N*N);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0,w=0;for(let d=-2;d<=2;d++){const q=i+d;if(q<0||q>=N)continue;s+=cur[j*N+q]*K[d+2];w+=K[d+2]}tmp[j*N+i]=s/w}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let s=0,w=0;for(let d=-2;d<=2;d++){const q=j+d;if(q<0||q>=N)continue;s+=tmp[q*N+i]*K[d+2];w+=K[d+2]}out[j*N+i]=s/w}
  cur=out}
 const polys=B.filter(b=>b.poly&&b.poly.length>2).map(b=>{const P=b.poly;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}return {P,x0,x1,z0,z1}});
 const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
 const dS=(x,z,p,q)=>{const ex=q[0]-p[0],ez=q[1]-p[1],l=ex*ex+ez*ez;let t=l?((x-p[0])*ex+(z-p[1])*ez)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(x-p[0]-ex*t,z-p[1]-ez*t)};
 const R=KEEP+BL;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=T.x0+i*st,z=T.z0+j*st;let d=1e9;
  for(const o of polys){if(x<o.x0-R||x>o.x1+R||z<o.z0-R||z>o.z1+R)continue;if(inP(x,z,o.P)){d=0;break}for(let k=0;k<o.P.length;k++)d=Math.min(d,dS(x,z,o.P[k],o.P[(k+1)%o.P.length]))}
  if(d<=KEEP)continue;let w=Math.min(1,(d-KEEP)/BL);w=w*w*(3-2*w);const k=j*N+i;
  // 원래 평평한 곳(운동장·테니스장·광장: 주변 3×3칸 높낮이 0.3 m 안)은 그대로 둔다
  let lo=1e9,hi=-1e9;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const q=(j+dj)*N+i+di;if(j+dj<0||j+dj>=N||i+di<0||i+di>=N)continue;lo=Math.min(lo,ORIG[q]);hi=Math.max(hi,ORIG[q])}
  const fl=Math.max(0,Math.min(1,((hi-lo)/10-.3)/.5));a[k]=ORIG[k]+(cur[k]-ORIG[k])*w*fl}}

// ===== 길 정비 1차(사용자 2026-12-02: 등고선을 그대로 따르면 길이 울퉁불퉁 — 실제 길은 토목 공사로 고르게 만들었을 것) =====
// 차로(service)·보행로(pedestrian) 가운데선을 2 m 간격으로 따라가며 높이를 재고, 앞뒤 약 ±16 m로 부드럽게 한 '길 단면 높이'를 만든다.
// 길 폭 안(차로 반폭 3.5 m, 보행로 2.5 m + 격자 여유 1 m)은 그 높이로 평평하게(가로 기울기 없음), 바깥 6 m에서 원래 땅으로 이어 붙인다.
// 계단(steps)·건물 안은 손대지 않는다(오솔길 footway는 2차에서 폭 1.3 m로 포함). 장소별 손질(마루광장·성당 광장 등)은 이 다음에 그대로 적용된다.
{const a=T.levels,N=T.nx||161,st=T.step,base=T.base,HALF={service:3.5,pedestrian:2.5,footway:1.3},BL=6; // 2차(2026-12-03): 좁은 골목·보행로(footway)도
 const bil=(x,z)=>{const fx=Math.max(0,Math.min(N-1.001,(x-T.x0)/st)),fz=Math.max(0,Math.min(N-1.001,(z-T.z0)/st)),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,k=j*N+i;return ((a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+N]*(1-u)+a[k+N+1]*u)*v)/10-base};
 const polys=B.filter(b=>b.poly&&b.poly.length>2).map(b=>b.poly);
 const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
 const inB=(x,z)=>polys.some(P=>inP(x,z,P));
 const SUM=new Float64Array(N*N),WS=new Float64Array(N*N),WMAX=new Float32Array(N*N);
 for(const [type,pts] of DATA.roads||[]){const hw=HALF[type];if(!hw||!pts||pts.length<2)continue;
  // 2 m 간격으로 다시 나누고 높이 재기
  const S=[];for(let i=0;i+1<pts.length;i++){const p=pts[i],q=pts[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(L/2));for(let t=0;t<n;t++)S.push([p[0]+(q[0]-p[0])*t/n,p[1]+(q[1]-p[1])*t/n])}S.push(pts[pts.length-1]);
  if(S.length<3)continue;const h0=S.map(p=>bil(p[0],p[1])),inb=S.map(p=>inB(p[0],p[1]));
  // 가우스 평균(σ≈8 m = 4칸), 끝은 원래 높이에 붙여 둠(다른 길과 만나는 곳이 어긋나지 않게)
  const sm=h0.map((_,i)=>{let s=0,w=0;for(let d=-8;d<=8;d++){const k=i+d;if(k<0||k>=S.length)continue;const ww=Math.exp(-d*d/32);s+=h0[k]*ww;w+=ww}return s/w});
  const end=i=>Math.min(1,Math.min(i,S.length-1-i)/4);const prof=sm.map((v,i)=>h0[i]+(v-h0[i])*end(i));
  // 둘레 격자 칸에 그 높이를 나눠 줌
  const R=hw+1+BL;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of S){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
  const i0=Math.max(0,Math.floor((x0-R-T.x0)/st)),i1=Math.min(N-1,Math.ceil((x1+R-T.x0)/st)),j0=Math.max(0,Math.floor((z0-R-T.z0)/st)),j1=Math.min(N-1,Math.ceil((z1+R-T.z0)/st));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=T.x0+i*st,z=T.z0+j*st;let bd=1e9,bh=0,bk=0;
    for(let k=0;k+1<S.length;k++){const p=S[k],q=S[k+1],ex=q[0]-p[0],ez=q[1]-p[1],l=ex*ex+ez*ez;let t=l?((x-p[0])*ex+(z-p[1])*ez)/l:0;t=Math.max(0,Math.min(1,t));const d=Math.hypot(x-p[0]-ex*t,z-p[1]-ez*t);if(d<bd){bd=d;bh=prof[k]+(prof[k+1]-prof[k])*t;bk=k}}
    if(bd>=R||inb[bk]||inB(x,z))continue;let w=bd<=hw+1?1:1-(bd-hw-1)/BL;w=w*w*(3-2*w);const K=j*N+i;SUM[K]+=bh*w;WS[K]+=w;WMAX[K]=Math.max(WMAX[K],w)}}
 for(let K=0;K<N*N;K++){if(!WS[K])continue;const tgt=SUM[K]/WS[K],h=a[K]/10-base,w=WMAX[K];a[K]=(h+(tgt-h)*w+base)*10}}

// ===== 안드레아 마루광장(필로티 데크)·앞 도로 높이 맞춤 (사용자 2026-11-02: 등고선상 경사가 있어도 실제로는 평지) =====
// v2(사용자 2026-11-02): 평지 높이 = 니콜스관 1층(LVTAB N 28.95, 지면은 0.1 m 아래). 안드레아 기숙사 바닥(+3 m)·니콜스관과 사이 서쪽 도로·녹지대만 평탄,
// 남쪽(성당·김수환관 계단 쪽)과 동쪽 광장(안드레아 B1 레벨)은 원래 지형으로 경사 연결(16 m)
{const FLAT_Y=28.95-.1,BL=16,a=T.levels,N=T.nx||161,base=T.base,st=T.step;
 const AD=(B.find(b=>b.code==='AD')||{}).poly||[];
 const ROAD=[[94,58],[96.2,68.5],[104.5,88],[110.5,110],[116,127]],RW=8;
 const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
 const dSeg=(x,z,p,q)=>{const ex=q[0]-p[0],ez=q[1]-p[1],l=ex*ex+ez*ez;let t=l?((x-p[0])*ex+(z-p[1])*ez)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(x-p[0]-ex*t,z-p[1]-ez*t)};
 const dPoly=(x,z,P)=>{if(P.length<3)return 1e9;if(inP(x,z,P))return 0;let m=1e9;for(let i=0;i<P.length;i++)m=Math.min(m,dSeg(x,z,P[i],P[(i+1)%P.length]));return m};
 const dLine=(x,z,L)=>{let m=1e9;for(let i=0;i+1<L.length;i++)m=Math.min(m,dSeg(x,z,L[i],L[i+1]));return m};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=T.x0+i*st,z=T.z0+j*st;if(x<70||x>200||z<35||z>170)continue;
  const d=Math.min(Math.max(0,dPoly(x,z,AD)-3),Math.max(0,dLine(x,z,ROAD)-RW));if(d>=BL)continue;
  let w=1-d/BL;w=w*w*(3-2*w);const k=j*N+i,h=a[k]/10-base;a[k]=(h+(FLAT_Y-h)*w+base)*10}}

// 콘서트홀 동쪽 지하 출입구 앞(사용자 사진: 도로가 내려가고 동쪽 끝은 3개 층이 드러남) — 3.6 m 낮춤, 바깥 14 m에서 원래 지형으로
{const CH_DIP=[[-151,-112],[-140,-112],[-130,-125],[-125,-150],[-138,-155],[-150,-135],[-156,-120]],a=T.levels,N=T.nx||161,base=T.base,st=T.step,BL=14,D=3.6;
 const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
 const dS=(x,z,p,q)=>{const ex=q[0]-p[0],ez=q[1]-p[1],l=ex*ex+ez*ez;let t=l?((x-p[0])*ex+(z-p[1])*ez)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(x-p[0]-ex*t,z-p[1]-ez*t)};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=T.x0+i*st,z=T.z0+j*st;if(x<-175||x>-100||z<-175||z>-95)continue;let d=0;if(!inP(x,z,CH_DIP)){d=1e9;for(let k=0;k<CH_DIP.length;k++)d=Math.min(d,dS(x,z,CH_DIP[k],CH_DIP[(k+1)%CH_DIP.length]))}
  if(d>=BL)continue;let w=1-d/BL;w=w*w*(3-2*w);a[j*N+i]-=D*10*w}}

// 김수환관 강당 지붕 = 성당 앞 광장(2026-11-11 사용자): 광장을 평평하게, 바깥 6 m에서 원래 지형으로 — 광장 범위만
// 높이(2026-12-02 사용자: 광장에서 보면 김수환관이 광장보다 꺼져 보임): 29.4 → 27.2 m.
//  근거: 설계도 광장 표고점 52.2·51.8·51.65·52.38(지도 높이 = −25) 평균 27.2, 광장 동쪽 김수환관 3층 동 지붕 27.4와 같은 높이로 이어짐.
//  강당 동(kim-tower 의 15.32 m 동)은 지붕 = 광장이 되도록 13.2 m 로, 광장 위 계단실·천창·덧면(kimsuhwan/details.js)은 globalThis.__PLAZAY 를 씀
globalThis.__PLAZAY=27.2;
{const PZ=[[153.26,144.03],[173.75,213.05],[126.78,226.99],[106.29,157.97]],a=T.levels,N=T.nx||161,st=T.step,BL=6,Y=globalThis.__PLAZAY;
 const inP=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
 const dS=(x,z,p,q)=>{const ex=q[0]-p[0],ez=q[1]-p[1],l=ex*ex+ez*ez;let t=l?((x-p[0])*ex+(z-p[1])*ez)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(x-p[0]-ex*t,z-p[1]-ez*t)};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=T.x0+i*st,z=T.z0+j*st;if(x<90||x>215||z<120||z>240)continue;let d=0;if(!inP(x,z,PZ)){d=1e9;for(let k=0;k<PZ.length;k++)d=Math.min(d,dS(x,z,PZ[k],PZ[(k+1)%PZ.length]))}
  if(d>=BL)continue;let w=1-d/BL;w=w*w*(3-2*w);const k=j*N+i,h=a[k]/10-T.base;a[k]=(h+(Y-h)*w+T.base)*10}}


// ===== 대운동장 바닥 = 평지 (사용자 2026-12-09: 운동장 모래가 울퉁불퉁) =====
// 등고선으로 만든 땅이라 운동장이 폭 방향으로 약 4 m 기울고 가운데가 꺼져 있었다(남서 스탠드 앞 +1.7 → 북동 울타리 −2.5).
// 근거: 학교 CAD 표고 주석 9개(운동장 네 모서리·가장자리)가 63.21~63.30으로 0.1 m 안 — 실제는 평지. CAD 표고는 기준면이 NGII와 달라(약 5~7 m) 높이 자체는 쓰지 않고,
// 높이는 남서 스탠드·구령대가 기준으로 삼는 스탠드 앞 땅(stadium/details.js 의 base = H(at(52,−3)))에 맞춘다 → 스탠드는 그대로.
// 범위: 운동장 좌표계(details.js와 같음) 긴 방향 0~101 m(남동 끝 아스팔트 띠 포함) × 폭 1~66 m, 바깥 6 m에서 원래 땅으로.
// 북동 울타리 바깥은 원래 땅이 운동장보다 4~5 m 낮아 6 m로 이으면 톱니처럼 가파른 둑이 생겨 14 m로 완만하게(뒤는 숲).
{const a=T.levels,N=T.nx||161,st=T.step,BL=6,A=[-95.3,-118.6],U=[.798,.603],O=[-.603,.798];
 const bil=(x,z)=>{const fx=Math.max(0,Math.min(N-1.001,(x-T.x0)/st)),fz=Math.max(0,Math.min(N-1.001,(z-T.z0)/st)),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,k=j*N+i;return ((a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+N]*(1-u)+a[k+N+1]*u)*v)/10-T.base};
 const Y=bil(A[0]+U[0]*52-O[0]*3,A[1]+U[1]*52-O[1]*3),S0=0,S1=101,D0=1,D1=66;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=T.x0+i*st,z=T.z0+j*st,dx=x-A[0],dz=z-A[1],s=dx*U[0]+dz*U[1],d=-(dx*O[0]+dz*O[1]);
  const ds=Math.max(S0-s,0,s-S1),dd=Math.max(D0-d,0,d-D1),dist=Math.hypot(ds,dd),bl=d>D1?14:BL;if(dist>=bl)continue;
  let w=1-dist/bl;w=w*w*(3-2*w);const k=j*N+i,h=a[k]/10-T.base;a[k]=(h+(Y-h)*w+T.base)*10}}

// ===== 안드레아 마루광장 = 평지, 앞은 나무 비탈, 그 아래 주차장 터널 입구 (사용자 2026-12-01, 정사영상·카카오 로드뷰 2025-12 대조) =====
// 마루광장은 안드레아관 아래(필로티)와 같은 높이(니콜스관 1층 28.95, 지면 28.85)의 평지 — 니콜스관에서 안드레아관 아래를 지나 광장으로 나옴.
// 광장 동쪽(x 약 163)부터는 나무가 빽빽한 급한 비탈. 큰길(지봉로45번길)에서 들어온 두 갈래 길(가운데 화단 섬)이 비탈 발치(173, 70)에서 만나고,
// 거기에 비탈을 파고 들어가는 콘크리트 상자 모양 주차장 입구(차로 2개 폭), 오른쪽(북쪽)엔 계단처럼 올라가는 흰 옹벽. 남쪽 갈래는 김수환관 쪽 주차장.
const MARU={Y:28.85,POLY:[[122,44],[160,44],[162,52],[164,70],[166,84],[168.2,102.9],[160,110],[150,98],[137,91],[129,69],[122,60]],
  PORTAL:{cx:173.8,cz:72.2,fx:.90,fz:-.42,w:7.4,h:3.4,d:7},  // 설계도 옹벽선(171.5,69)~(175.5,76)이 입구 앞면
  // 정사영상을 보고 그린 길(바닥 그림도 같은 다각형으로 칠함: tools/paint_roads_maru.py) — 이 위의 생울타리·나무는 뺀다
  ROADS:[[[201.7,44.2],[206.7,40],[213.3,33.3],[223.3,35.8],[233.3,43.3],[243.3,52.5],[250,61.7],[250,73.3],[240,68.3],[228.3,63.3],[218.3,61.7],[211.7,58.3],[206.7,54.2],[202.5,50.8]],
   [[201.5,43.5],[204,47],[201,50.5],[182.5,68],[176,73.5],[172.5,68.6]],
   [[208,57.5],[215,60],[212.5,64.5],[206,70],[200.8,74.6],[176,75.5],[175,70.5],[183,70],[200,70],[205,66]],
   [[170.5,66],[177,64],[181,72],[176.5,77]]],
  // 북쪽 갈래 북쪽 가장자리의 흰 옹벽(국토지리정보원 옹벽선)
  WALL:[[172,68],[180,63],[187,56],[201,43]]};
{const a=T.levels,N=T.nx||161,st=T.step,base=T.base,P=MARU.PORTAL,l=Math.hypot(P.fx,P.fz);P.fx/=l;P.fz/=l;P.sx=-P.fz;P.sz=P.fx;
 const inP=(x,z,Q)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const p=Q[i],q=Q[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
 const bil=L=>(x,z)=>{const fx=Math.max(0,Math.min(N-1.001,(x-T.x0)/st)),fz=Math.max(0,Math.min(N-1.001,(z-T.z0)/st)),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,k=j*N+i;return ((L[k]*(1-u)+L[k+1]*u)*(1-v)+(L[k+N]*(1-u)+L[k+N+1]*u)*v)/10-base};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=T.x0+i*st,z=T.z0+j*st;if(x<110||x>200||z<30||z>115)continue;if(inP(x,z,MARU.POLY))a[j*N+i]=(MARU.Y+base)*10}
 // 입구 상자 자리를 파기 전 땅(상자 둘레는 이 높이로 덮개를 다시 그림: 31-maru-plaza.js)
 const ORIG=Float32Array.from(a);MARU.origH=bil(ORIG);
 P.y0=MARU.origH(P.cx+P.fx*3,P.cz+P.fz*3);MARU.portalY=P.y0;
 // 입구 상자 자리의 땅은 상자 바닥 아래로(4 m 격자라 넉넉히 판다. 판 자리는 덮개가 원래 높이로 덮음)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=T.x0+i*st,z=T.z0+j*st,dx=x-P.cx,dz=z-P.cz,A=dx*P.fx+dz*P.fz,Bq=dx*P.sx+dz*P.sz;
  if(A<=1.5&&A>=-P.d-7&&Math.abs(Bq)<=P.w/2+5){const k=j*N+i;a[k]=Math.min(a[k],(P.y0-.3+base)*10)}}}
{const ch=Q=>{let P=Q.map(p=>[p[0],p[1]]);for(let n=0;n<3;n++){const R=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];R.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}P=R}return P};MARU.roadsS=MARU.ROADS.map(ch)}
globalThis.__MARU=MARU;
// 마루광장 앞 진입로·갈림목 길 위인지(margin m 만큼 넓혀서)
globalThis.__onMaruRoad=(x,z,margin=0)=>{for(const Q of MARU.roadsS){let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const p=Q[i],q=Q[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}if(c)return true;
  if(margin>0)for(let i=0,j=Q.length-1;i<Q.length;j=i++){const p=Q[j],q=Q[i],ex=q[0]-p[0],ez=q[1]-p[1],L=ex*ex+ez*ez;let t=L?((x-p[0])*ex+(z-p[1])*ez)/L:0;t=Math.max(0,Math.min(1,t));if(Math.hypot(x-p[0]-ex*t,z-p[1]-ez*t)<margin)return true}}return false};
// 입구 상자(+앞쪽 여유 front m) 안인지
globalThis.__inPortal=(p,front=1.5)=>{const P=MARU.PORTAL,dx=p[0]-P.cx,dz=p[1]-P.cz,A=dx*P.fx+dz*P.fz,B=dx*P.sx+dz*P.sz;return A<=front&&A>=-P.d-1&&Math.abs(B)<=P.w/2+2.5||(A>=0&&A<=front&&B<=0&&B>=-P.w/2-2.5-1)};

const V10=JSON.parse(document.getElementById('v10model').textContent);let showArch=true;
const trArch=p=>[V10.fit.x+V10.fit.scale*(V10.fit.cos*p[0]-V10.fit.sin*p[2]),V10.fit.base+p[1],V10.fit.z+V10.fit.scale*(V10.fit.sin*p[0]+V10.fit.cos*p[2])];
const rgbArch=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
function wireV10Focus(fn){if($('v10Toggle'))$('v10Toggle').onclick=()=>{showArch=!showArch;$('v10Toggle').classList.toggle('on',showArch);$('v10Toggle').textContent=showArch?'15동 도면 모델':'15동 기본 외곽'};$('v10Focus').onclick=fn;$('v10Quality').onclick=()=>document.getElementById('evidence').showModal()}

const C={brick:[.61,.36,.31],cream:[.79,.73,.61],sand:[.72,.69,.58],ivory:[.83,.82,.71],slate:[.47,.54,.59],blue:[.56,.69,.72],neutral:[.65,.70,.64],glass:[.31,.51,.59]};
const TN=T.nx||33,TM=TN-1-1e-5,H=(x,z)=>{let fx=Math.max(0,Math.min(TM,(x-T.x0)/T.step)),fz=Math.max(0,Math.min(TM,(z-T.z0)/T.step)),i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,k=j*TN+i,a=T.levels;return ((a[k]*(1-u)+a[k+1]*u)*(1-v)+(a[k+TN]*(1-u)+a[k+TN+1]*u)*v)/10-T.base};
globalThis.__H=H; // 디버그·시험용(지형 높이)
// 길 위인지(가운데선에서 반폭 안) — 장식(생울타리·담)을 놓을 때 차로 위에 놓이지 않게(2026-12-03)
globalThis.__onRoadCore=(x,z,margin=0)=>{const HW={service:3.6,pedestrian:2.4,footway:1.2};for(const [t,P] of DATA.roads||[]){const w=(HW[t]||0)+margin;if(w<=0)continue;for(let i=0;i+1<P.length;i++){const p=P[i],q=P[i+1];if(Math.min(p[0],q[0])-w>x||Math.max(p[0],q[0])+w<x||Math.min(p[1],q[1])-w>z||Math.max(p[1],q[1])+w<z)continue;const ex=q[0]-p[0],ez=q[1]-p[1],l=ex*ex+ez*ez;let u=l?((x-p[0])*ex+(z-p[1])*ez)/l:0;u=Math.max(0,Math.min(1,u));if(Math.hypot(x-p[0]-ex*u,z-p[1]-ez*u)<w)return true}}return false};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,lerp=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const inside=(x,z,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let mesh=[],terrainMesh=[],treeMesh=[],contourMesh=[],detailMesh=[];const pushTri=(dst,a,b,c,col,uvs=null)=>{/* 2026-12-07: 같은 계산을 중간 배열 없이(처음 여는 시간 줄이기) */const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const mag=Math.hypot(nx,ny,nz)||1;nx/=mag;ny/=mag;nz/=mag;const r=col[0],g=col[1],bl=col[2];
  dst.push(a[0],a[1],a[2],nx,ny,nz,r,g,bl,uvs?uvs[0][0]:0,uvs?uvs[0][1]:0,b[0],b[1],b[2],nx,ny,nz,r,g,bl,uvs?uvs[1][0]:0,uvs?uvs[1][1]:0,c[0],c[1],c[2],nx,ny,nz,r,g,bl,uvs?uvs[2][0]:0,uvs?uvs[2][1]:0)};
const quad=(dst,a,b,c,d,col)=>{pushTri(dst,a,b,c,col);pushTri(dst,a,c,d,col)};
const px=(x,z,yoff=0)=>[x,H(x,z)+yoff,z];

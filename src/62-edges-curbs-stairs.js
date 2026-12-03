// ===== v23: 캠퍼스 섬(바깥 제거) 가장자리, 연석·계단·옹벽, 급경사 오버레이 =====
let extObj=null,steepObj=null;
{const m=[],soil=[.46,.39,.31],soil2=[.36,.30,.24];
 // 섬 가장자리 단면(흙 절개면)
 for(let j=0;j<160;j++)for(let i=0;i<160;i++){if(!TMASK_IJ(i,j))continue;const x=-320+i*4,z=-320+j*4;
  const side=(ax,az,bx,bz)=>{const ha=H(ax,az),hb=H(bx,bz);quad(m,[ax,ha,az],[bx,hb,bz],[bx,ha-2.2,bz],[ax,ha-2.2,az],soil);quad(m,[ax,ha-2.2,az],[bx,hb-2.2,bz],[bx,hb-9,bz],[ax,ha-9,az],soil2)};
  if(ECFULL(i,j)){if(!TMASK_IJ(i,j-1))side(x+4,z,x,z);if(!TMASK_IJ(i,j+1))side(x,z+4,x+4,z+4);if(!TMASK_IJ(i-1,j))side(x,z,x,z+4);if(!TMASK_IJ(i+1,j))side(x+4,z+4,x+4,z)}}{const OL=EXT.ecring||[],side=(ax,az,bx,bz)=>{const ha=H(ax,az),hb=H(bx,bz);quad(m,[ax,ha,az],[bx,hb,bz],[bx,ha-2.2,bz],[ax,ha-2.2,az],soil);quad(m,[ax,ha-2.2,az],[bx,hb-2.2,bz],[bx,hb-9,bz],[ax,ha-9,az],soil2)};for(let k=0;k<OL.length;k++){const p=OL[k],q=OL[(k+1)%OL.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.ceil(L/2));for(let s=0;s<n;s++){const a=[p[0]+(q[0]-p[0])*s/n,p[1]+(q[1]-p[1])*s/n],b=[p[0]+(q[0]-p[0])*(s+1)/n,p[1]+(q[1]-p[1])*(s+1)/n];side(b[0],b[1],a[0],a[1])}}}
 // 연석: 차도 경계를 따라 높이 13 cm, 폭 18 cm
 const curb=[.74,.74,.71],curbS=[.58,.58,.56],curbT=[.80,.80,.77];
 // 선 다듬기(2026-12-02 사용자: 연석·담이 네모네모하게 끊겨 보임): 모서리를 둥글게(차이킨 2번), 1 m 간격으로 다시 나누고,
 // 높이는 앞뒤 2 m 평균으로 매끈하게, 이음매 없는 한 줄 띠(꺾이는 곳은 마이터)로 그린다. 겹친 같은 선은 한 번만.
 const SKIP=(p)=>(globalThis.__inPortal&&__inPortal(p))||(globalThis.__onMaruRoad&&__onMaruRoad(p[0],p[1],1.2));
 const smoothLine=(g)=>{let P=g.filter((p,i)=>i===0||Math.hypot(p[0]-g[i-1][0],p[1]-g[i-1][1])>.05).map(p=>[p[0],p[1]]);if(P.length<2)return P;const closed=Math.hypot(P[0][0]-P[P.length-1][0],P[0][1]-P[P.length-1][1])<.1;
   for(let it=0;it<2;it++){const Q=closed?[]:[P[0]];const n=P.length-(closed?1:0);for(let k=0;k<n-(closed?0:1);k++){const a=P[k],b=P[(k+1)%n],ang=k>0||closed?(()=>{const c=P[(k-1+n)%n],u=[a[0]-c[0],a[1]-c[1]],v=[b[0]-a[0],b[1]-a[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1;return (u[0]*v[0]+u[1]*v[1])/lu/lv})():1;
       Q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}if(closed)Q.push(Q[0]);else Q.push(P[P.length-1]);P=Q}
   const out=[P[0]];for(let k=1;k<P.length;k++){const a=out[out.length-1],b=P[k],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5&&k<P.length-1)continue;const n=Math.ceil(L/1);for(let t=1;t<=n;t++)out.push([a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n])}return out};
 const smoothH=(P,f)=>{const h=P.map(p=>f(p[0],p[1]));return h.map((_,i)=>{let s=0,w=0;for(let d=-2;d<=2;d++){const k=i+d;if(k<0||k>=h.length)continue;const ww=3-Math.abs(d);s+=h[k]*ww;w+=ww}return s/w})};
 const normals=P=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [-dz/l,dx/l]});
 // 한 줄 띠: 단면(바깥쪽 o, 높이 y) 점들을 이어 붙임 — prof: [[o,y,색 다음 면],…]
 const sweep=(P,hs,prof,cols,capY0)=>{const N=normals(P),ring=(i)=>prof.map(([o,y])=>[P[i][0]+N[i][0]*o,hs[i]+y,P[i][1]+N[i][1]*o]);let prev=ring(0);
   for(let i=1;i<P.length;i++){const cur=ring(i);for(let k=0;k+1<prof.length;k++)quad(m,prev[k],cur[k],cur[k+1],prev[k+1],cols[k]);prev=cur}};
 const seen=new Set(),key=g=>g.map(p=>Math.round(p[0]*2)+','+Math.round(p[1]*2)).join('|'),dup=g=>{const k1=key(g),k2=key([...g].reverse());if(seen.has(k1)||seen.has(k2))return true;seen.add(k1);return false};
 const pieces=(g)=>{const out=[];let cur=[];for(const p of g){if(SKIP(p)){if(cur.length>1)out.push(cur);cur=[]}else cur.push(p)}if(cur.length>1)out.push(cur);return out};
 // 연석: 높이 15 cm, 폭 18 cm, 윗모서리를 살짝 깎음
 for(const poly of EXT.curbs){if(dup(poly))continue;for(const g of pieces(poly)){const P=smoothLine(g);if(P.length<2)continue;const hs=smoothH(P,H);
   sweep(P,hs,[[.09,-.35],[.09,.12],[.06,.15],[-.06,.15],[-.09,.12],[-.09,-.35]],[curbS,curbS,curbT,curbS,curbS])}}
 // 계단: 경로망의 계단 구간을 실제 단(약 16 cm)으로
 const tread=[.70,.69,.66],riser=[.55,.54,.52],side=[.50,.49,.47];
 for(const st of EXT.stairs){const g=st.g,w=st.w/2;if(globalThis.__inPortal&&g.some(p=>__inPortal(p)))continue;let tot=0;const cum=[0];for(let k=0;k<g.length-1;k++){tot+=Math.hypot(g[k+1][0]-g[k][0],g[k+1][1]-g[k][1]);cum.push(tot)}if(tot<1)continue;
  const at=d=>{let k=0;while(k<g.length-2&&cum[k+1]<d)k++;const f=(d-cum[k])/Math.max(1e-6,cum[k+1]-cum[k]);return [g[k][0]+(g[k+1][0]-g[k][0])*f,g[k][1]+(g[k+1][1]-g[k][1])*f,k]};
  const h0=H(g[0][0],g[0][1]),h1=H(g[g.length-1][0],g[g.length-1][1]),n=Math.max(3,Math.round(Math.abs(h1-h0)/.16)),lift=.12;
  for(let s=0;s<n;s++){const d0=tot*s/n,d1=tot*(s+1)/n,p=at(d0),q=at(d1),k=p[2],dx=g[k+1][0]-g[k][0],dz=g[k+1][1]-g[k][1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;
   const y=h0+(h1-h0)*(h1>h0?(s+1)/n:s/n)+lift,base=Math.min(H(p[0],p[1]),H(q[0],q[1]))-.6;
   quad(m,[p[0]+nx,y,p[1]+nz],[q[0]+nx,y,q[1]+nz],[q[0]-nx,y,q[1]-nz],[p[0]-nx,y,p[1]-nz],tread);
   const e=h1>h0?p:q;quad(m,[e[0]-nx,base,e[1]-nz],[e[0]+nx,base,e[1]+nz],[e[0]+nx,y,e[1]+nz],[e[0]-nx,y,e[1]-nz],riser);
   quad(m,[p[0]+nx,base,p[1]+nz],[q[0]+nx,base,q[1]+nz],[q[0]+nx,y,q[1]+nz],[p[0]+nx,y,p[1]+nz],side);quad(m,[q[0]-nx,base,q[1]-nz],[p[0]-nx,base,p[1]-nz],[p[0]-nx,y,p[1]-nz],[q[0]-nx,y,q[1]-nz],side)}}
 // 옹벽·석축: NGII(높이 속성) 상단선과 CAD 옹벽선 → 지면 위 낮은 벽(상단 표시)
 const wallc=[.64,.62,.58],wallT=[.76,.75,.72];
 // 옹벽·석축·낮은 담: 같은 방식(매끈한 선, 이음매 없는 띠). 위에 조금 넓은 갓돌
 for(const wl of EXT.walls){const g0=wl.g;if(dup(g0))continue;
  // 낮은 화단 턱(높이 0)이 차로·보행로를 가로지르는 조각은 뺀다(2026-12-03: 길 위에 턱이 걸쳐 보임) — 양 끝이 모두 길 위인 선분만
  if(!(wl.h>0)&&typeof __onRoad==='function'){const keep=[];let cur=[];for(let k=0;k<g0.length;k++){const p=g0[k],q=g0[k+1];cur.push(p);if(q&&__onRoad(p[0],p[1])&&__onRoad(q[0],q[1])&&__onRoad((p[0]+q[0])/2,(p[1]+q[1])/2)){if(cur.length>1)keep.push(cur);cur=[]}}if(cur.length>1)keep.push(cur);if(keep.length!==1||keep[0].length!==g0.length){for(const g of keep){const P=smoothLine(g);if(P.length<2)continue;const hs=smoothH(P,H);sweep(P,hs,[[.07,-1.2],[.07,.05],[.1,.05],[.1,.1],[-.1,.1],[-.1,.05],[-.07,.05],[-.07,-1.2]],[wallc,wallT,wallT,wallT,wallT,wallT,wallc])}continue}}const up=wl.h>0?Math.min(.9,.35+wl.h*.12):.10,hw=wl.h>0?.15:.07;
  for(const g of pieces(g0)){const P=smoothLine(g);if(P.length<2)continue;const hs=smoothH(P,H);
   sweep(P,hs,[[hw,-1.2],[hw,up-.05],[hw+.03,up-.05],[hw+.03,up],[-hw-.03,up],[-hw-.03,up-.05],[-hw,up-.05],[-hw,-1.2]],[wallc,wallT,wallT,wallT,wallT,wallT,wallc])}}
 extObj=upload(m)}
{const m=[];for(const e of NE)if(e.so)ribbon(m,e.g,3.4,[1,.86,.18],.95);steepObj=upload(m)}


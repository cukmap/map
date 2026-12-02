// 마루광장 앞 비탈 발치의 주차장 터널 입구 (사용자 2026-12-01~02, 카카오 로드뷰 2025-12 + 정사영상 대조)
// - 입구: 차로 2개 폭의 콘크리트 틀(얇은 기둥 + 지붕판, 높이 제한 띠), 안은 어두운 터널. 상자는 비탈 속에 묻혀 있고 앞면만 드러남
// - 덮개: 입구를 넣으려고 판 땅(4 m 격자) 위를 원래 땅 높이로 다시 덮음(숲 바닥·길 색)
// - 북쪽: 길을 따라 계단처럼 높아지는 흰 옹벽 + 난간 + 파란 P 표지 / 남쪽: 낮아지는 콘크리트 날개벽
// - 길 표시: 북쪽 갈래 가운데 흰 점선·가장자리 실선·화살표, 남쪽 갈래 점선, 갈림목 유도 점선, 노란 빗금(도류대)
// 자리·크기는 10-terrain-edits.js 의 MARU
{const M=globalThis.__MARU;if(M&&M.PORTAL){const P=M.PORTAL,y0=P.y0,W=P.w/2,Hh=P.h,D=P.d,PIL=.55,SLAB=.85,top=y0+Hh+SLAB,
  conc=[.80,.80,.77],concS=[.69,.69,.66],dark=[.06,.06,.07],inner=[.30,.30,.31],white=[.90,.90,.87],floor=[.20,.20,.21],blue=[.13,.36,.78],
  forest=[.27,.34,.21],asph=[.29,.28,.26],paint=[.93,.93,.90],yel=[.93,.76,.20];
  const L=(a,b,y)=>[P.cx+P.fx*a+P.sx*b,y,P.cz+P.fz*a+P.sz*b]; // a: 바깥(+)·안(-), b: 남(+)·북(-)
  const q2=(A,B,C,Dd,c)=>{quad(mesh,A,B,C,Dd,c);quad(mesh,Dd,C,B,A,c)};
  const box=(a0,a1,b0,b1,yb,yt,col,sideCol)=>{const c=sideCol||col;
    quad(mesh,L(a1,b0,yb),L(a1,b1,yb),L(a1,b1,yt),L(a1,b0,yt),col);quad(mesh,L(a0,b1,yb),L(a0,b0,yb),L(a0,b0,yt),L(a0,b1,yt),c);
    quad(mesh,L(a0,b0,yb),L(a1,b0,yb),L(a1,b0,yt),L(a0,b0,yt),c);quad(mesh,L(a1,b1,yb),L(a0,b1,yb),L(a0,b1,yt),L(a1,b1,yt),c);
    quad(mesh,L(a0,b0,yt),L(a0,b1,yt),L(a1,b1,yt),L(a1,b0,yt),col)};
  const OH=M.origH,G=(x,z)=>OH(x,z);
  // ---- 입구 틀: 얇은 기둥 + 앞으로 조금 내민 지붕판, 그 뒤는 비탈 속 상자(지붕은 땅에 묻힘)
  box(-D,0,-W-PIL,-W,y0-.4,y0+Hh,conc,concS);box(-D,0,W,W+PIL,y0-.4,y0+Hh,conc,concS);
  box(-D-3,.35,-W-PIL,W+PIL,y0+Hh,top,conc,concS);
  quad(mesh,L(.36,-W-PIL,top-.02),L(.36,W+PIL,top-.02),L(.36,W+PIL,top+.18),L(.36,-W-PIL,top+.18),concS); // 지붕판 위 턱
  // 높이 제한 띠(노랑·검정) + "높이 2.3m" 판 자리(흰 띠)
  for(let k=0;k<10;k++){const b0=-W+k*(2*W/10),b1=b0+2*W/10;quad(mesh,L(.37,b0,y0+Hh+.12),L(.37,b1,y0+Hh+.12),L(.37,b1,y0+Hh+.5),L(.37,b0,y0+Hh+.5),k%2?[.12,.12,.12]:yel)}
  // 안쪽: 어두운 터널(안벽·천장·바닥·끝, 양면)
  q2(L(-D,-W,y0),L(0,-W,y0),L(0,-W,y0+Hh),L(-D,-W,y0+Hh),inner);q2(L(0,W,y0),L(-D,W,y0),L(-D,W,y0+Hh),L(0,W,y0+Hh),inner);
  q2(L(-D,-W,y0+Hh-.01),L(0,-W,y0+Hh-.01),L(0,W,y0+Hh-.01),L(-D,W,y0+Hh-.01),dark);
  q2(L(-D,W,y0+.02),L(0,W,y0+.02),L(0,-W,y0+.02),L(-D,-W,y0+.02),floor);
  q2(L(-D+.05,W,y0),L(-D+.05,-W,y0),L(-D+.05,-W,y0+Hh),L(-D+.05,W,y0+Hh),dark);
  // 터널 안 천장 등(희미한 빛 줄)
  for(let a=-1.2;a>-D+.5;a-=1.6)q2(L(a,-.25,y0+Hh-.03),L(a-.7,-.25,y0+Hh-.03),L(a-.7,.25,y0+Hh-.03),L(a,.25,y0+Hh-.03),[.85,.85,.78]);
  // ---- 덮개: 판 땅 위를 원래 땅 높이로(0.5 m 칸). 길 위면 길 색, 아니면 숲 바닥
  {const S=.5,inBox=(a,b)=>a<=.4&&a>=-D-3&&Math.abs(b)<=W+PIL+.02;
   for(let a=-D-12;a<6;a+=S)for(let b=-W-13;b<W+13;b+=S){const ac=a+S/2,bc=b+S/2;if(inBox(ac,bc))continue;
     const c=L(ac,bc,0),hn=H(c[0],c[2]),ho=G(c[0],c[2]);if(ho-hn<.04)continue;
     const onR=globalThis.__onMaruRoad&&__onMaruRoad(c[0],c[2]);const col=onR?asph:forest.map(v=>v*(.92+.16*((Math.sin(c[0]*1.7)*Math.cos(c[2]*1.3)+1)/2)));
     const p=(aa,bb)=>{const q=L(aa,bb,0);q[1]=G(q[0],q[2])+(onR?.01:0);return q};quad(mesh,p(a,b),p(a,b+S),p(a+S,b+S),p(a+S,b),col)}}
  // ---- 남쪽 날개벽: 기둥 바깥에서 길 쪽으로 낮아짐
  {const b0=W+PIL,b1=b0+.35;for(let a=0;a<3;a+=.5){const t0=top-(a/3)*(top-y0-.6),t1=top-((a+.5)/3)*(top-y0-.6);
    quad(mesh,L(a,b1,y0-.4),L(a+.5,b1,y0-.4),L(a+.5,b1,t1),L(a,b1,t0),concS);quad(mesh,L(a+.5,b0,y0-.4),L(a,b0,y0-.4),L(a,b0,t0),L(a+.5,b0,t1),concS);
    quad(mesh,L(a,b0,t0),L(a,b1,t0),L(a+.5,b1,t1),L(a+.5,b0,t1),conc)}}
  // ---- 북쪽 흰 옹벽: 국토지리정보원 옹벽선(M.WALL)을 따라, 위는 뒤 비탈 높이에 맞춰 계단처럼, 위에 난간 + 파란 P 표지
  const wb=-W-PIL,rail=[.25,.27,.28],wsol=[];
  {const WL=M.WALL;let acc=0;for(let i=0;i+1<WL.length;i++){const p=WL[i],q=WL[i+1],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,bx=-uz*-1,bz=ux*-1; /* (bx,bz): 길 반대쪽(뒤) */
    const nb=[uz,-ux];for(let t=0;t<l-.01;t+=2){const t1=Math.min(l,t+2),a=[p[0]+ux*t,p[1]+uz*t],b=[p[0]+ux*t1,p[1]+uz*t1],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],
      road=Math.min(G(a[0]-nb[0]*1.5,a[1]-nb[1]*1.5),G(b[0]-nb[0]*1.5,b[1]-nb[1]*1.5)),hb=G(m[0]+nb[0]*2.5,m[1]+nb[1]*2.5)+.5,tp=Math.max(road+1.1,Math.min(top,Math.round(hb*2)/2)),yb=road-.5;
      const o=[nb[0]*.4,nb[1]*.4],A=[a[0],a[1]],B=[b[0],b[1]],C=[b[0]+o[0],b[1]+o[1]],Dd=[a[0]+o[0],a[1]+o[1]];
      quad(mesh,[A[0],yb,A[1]],[B[0],yb,B[1]],[B[0],tp,B[1]],[A[0],tp,A[1]],white);quad(mesh,[C[0],yb,C[1]],[Dd[0],yb,Dd[1]],[Dd[0],tp,Dd[1]],[C[0],tp,C[1]],[.82,.82,.79]);
      quad(mesh,[A[0],tp,A[1]],[B[0],tp,B[1]],[C[0],tp,C[1]],[Dd[0],tp,Dd[1]],[.84,.84,.81]);for(const [E,F] of [[Dd,A],[B,C]])q2([E[0],yb,E[1]],[F[0],yb,F[1]],[F[0],tp,F[1]],[E[0],tp,E[1]],[.82,.82,.79]);
      // 난간: 기둥 1 m 마다 + 손잡이
      const rp=(s)=>[a[0]+(b[0]-a[0])*s+o[0]/2,a[1]+(b[1]-a[1])*s+o[1]/2];for(const s2 of [0,.5]){const c=rp(s2);for(const [ex,ez] of [[.04,.04]])quad(mesh,[c[0]-ex,tp,c[1]],[c[0]+ex,tp,c[1]],[c[0]+ex,tp+1,c[1]],[c[0]-ex,tp+1,c[1]],rail),quad(mesh,[c[0],tp,c[1]-ez],[c[0],tp,c[1]+ez],[c[0],tp+1,c[1]+ez],[c[0],tp+1,c[1]-ez],rail)}
      {const r0=rp(0),r1=rp(1);q2([r0[0],tp+.94,r0[1]],[r1[0],tp+.94,r1[1]],[r1[0],tp+1.0,r1[1]],[r0[0],tp+1.0,r0[1]],rail)}
      wsol.push({cx:m[0]+o[0]/2,cz:m[1]+o[1]/2,ux,uz,hd:(t1-t)/2,hw:.25,y0:yb-5,y1:tp});
      // 파란 P 표지(흰 글자): 입구 쪽에서 6 m 지점
      if(acc+t<=6&&acc+t1>6){const c=[m[0]-nb[0]*.03,m[1]-nb[1]*.03],yb2=road+1.3,S2=1.1;const R=(u0,u1,v0,v1,col,e)=>{const P0=[c[0]-ux*S2/2+ux*u0-nb[0]*e,c[1]-uz*S2/2+uz*u0-nb[1]*e],P1=[c[0]-ux*S2/2+ux*u1-nb[0]*e,c[1]-uz*S2/2+uz*u1-nb[1]*e];q2([P1[0],yb2+v0,P1[1]],[P0[0],yb2+v0,P0[1]],[P0[0],yb2+v1,P0[1]],[P1[0],yb2+v1,P1[1]],col)};
        R(0,S2,0,S2,blue,.01);R(.3,.45,.18,.92,[1,1,1],.02);R(.3,.8,.78,.92,[1,1,1],.02);R(.66,.8,.52,.92,[1,1,1],.02);R(.3,.8,.52,.64,[1,1,1],.02)}}
    acc+=l}}
  // ---- 길 표시(땅에 붙인 얇은 판)
  const dec=(p0,p1,w,col)=>{const dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2,y=(x,z)=>Math.max(G(x,z),H(x,z))+.04;
    quad(mesh,[p0[0]-nx,y(p0[0]-nx,p0[1]-nz),p0[1]-nz],[p0[0]+nx,y(p0[0]+nx,p0[1]+nz),p0[1]+nz],[p1[0]+nx,y(p1[0]+nx,p1[1]+nz),p1[1]+nz],[p1[0]-nx,y(p1[0]-nx,p1[1]-nz),p1[1]-nz],col)};
  const along=(pts,fn)=>{let acc=0;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<l;t+=.5){const u0=t/l,u1=Math.min(1,(t+.5)/l);fn([a[0]+(b[0]-a[0])*u0,a[1]+(b[1]-a[1])*u0],[a[0]+(b[0]-a[0])*u1,a[1]+(b[1]-a[1])*u1],acc+t)}acc+=l}};
  const dash=(pts,w,col,on=3,off=3)=>along(pts,(p,q,s)=>{if(s%(on+off)<on)dec(p,q,w,col)}),solid=(pts,w,col)=>along(pts,(p,q)=>dec(p,q,w,col));
  const arrow=(c,dir,col)=>{const [ux,uz]=dir,l=Math.hypot(ux,uz),fx=ux/l,fz=uz/l;dec([c[0]-fx*1.6,c[1]-fz*1.6],[c[0]+fx*.4,c[1]+fz*.4],.22,col);
    const tip=[c[0]+fx*1.1,c[1]+fz*1.1];for(const sg of[-1,1]){dec([c[0]+fx*.2-fz*sg*.55,c[1]+fz*.2+fx*sg*.55],tip,.2,col)}};
  // 북쪽 갈래(터널로): 가운데 점선, 양쪽 가장자리 실선, 들어가고 나오는 화살표
  dash([[201,46.8],[185,61.5],[177.5,69.6]],.15,paint);solid([[200.6,43.9],[180.2,63.6],[173.2,68.7]],.14,paint);solid([[200.4,50.9],[182.4,67.7]],.14,paint);
  arrow([188.8,55.6],[-.76,.65],paint);arrow([191.6,59.4],[.76,-.65],paint);
  // 정지선(입구 앞)
  dec(L(2,-W+.2,0).filter((_,i)=>i!==1),L(2,W-.2,0).filter((_,i)=>i!==1),.35,paint);
  // 남쪽 갈래: 가운데 점선
  dash([[211,61.5],[206,67],[200,72.2],[190,72.4],[178,73.2]],.15,paint);
  // 갈림목 유도 점선(정사영상의 흰 점선 곡선)
  dash([[206.7,43.8],[213.3,41.7],[220,41.7],[226,44.6]],.15,paint,1.5,1.5);dash([[209.2,49.2],[213.3,46.7],[218.3,45.2]],.15,paint,1.5,1.5);
  // 노란 빗금(도류대)
  {const T=[[210,58.3],[214,54.2],[220,53],[225.8,58.3],[226.7,60.6],[211.5,61.3]],inT=(x,z)=>{let c=false;for(let i=0,j=T.length-1;i<T.length;j=i++){const p=T[i],q=T[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
   solid([...T,T[0]],.15,yel);for(let k=-30;k<30;k+=1.6){const pts=[];for(let t=0;t<30;t+=.2){const x=200+t+k,z=65-t;if(inT(x,z))pts.push([x,z])}if(pts.length>1)solid([pts[0],pts[pts.length-1]],.28,yel)}}
  // ---- 가운데 화단 섬: 둘레 연석(15 cm) + 낮은 관목(초록·붉은 잎)
  {const I=[[182.5,69.5],[184,67.5],[199.5,52],[201.5,50.8],[203.5,52.5],[203,55.5],[207,57.5],[211,57.5],[213,60],[211.5,63.5],[206,68],[199,69.8],[185,70.2]],cur=[.78,.77,.73];
   for(let i=0;i<I.length;i++){const p0=I[i],p1=I[(i+1)%I.length],dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz),n=Math.ceil(l/1);
     for(let k=0;k<n;k++){const u0=k/n,u1=(k+1)/n,a0=[p0[0]+dx*u0,p0[1]+dz*u0],a1=[p0[0]+dx*u1,p0[1]+dz*u1],nx=-dz/l*.1,nz=dx/l*.1,y=(x,z)=>G(x,z);
       const A=[a0[0]-nx,a0[1]-nz],B=[a0[0]+nx,a0[1]+nz],C=[a1[0]+nx,a1[1]+nz],Dd=[a1[0]-nx,a1[1]-nz];
       quad(mesh,[A[0],y(...A)+.17,A[1]],[B[0],y(...B)+.17,B[1]],[C[0],y(...C)+.17,C[1]],[Dd[0],y(...Dd)+.17,Dd[1]],cur);
       for(const [p,q] of [[A,Dd],[C,B]])q2([p[0],y(...p)-.05,p[1]],[q[0],y(...q)-.05,q[1]],[q[0],y(...q)+.17,q[1]],[p[0],y(...p)+.17,p[1]],cur)}}
   const inI=(x,z)=>{let c=false;for(let i=0,j=I.length-1;i<I.length;j=i++){const p=I[i],q=I[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
   let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
   for(let n=0;n<160;n++){const x=181+rnd()*33,z=50+rnd()*21;if(!inI(x,z))continue;const r=.35+rnd()*.35,hh=.45+rnd()*.45,g=G(x,z),red=rnd()<.3,c=red?[.62,.16,.14]:[.22+rnd()*.1,.36+rnd()*.1,.18];
     const ring=(f,y)=>{const o=[];for(let k=0;k<8;k++)o.push([x+Math.cos(k*.785+n)*r*f,g+y,z+Math.sin(k*.785+n)*r*f]);return o},R0=ring(.8,0),R1=ring(1,hh*.45),R2=ring(.6,hh*.85);
     for(let k=0;k<8;k++){const k1=(k+1)%8;quad(mesh,R0[k],R0[k1],R1[k1],R1[k],c.map(v=>v*.8));quad(mesh,R1[k],R1[k1],R2[k1],R2[k],c.map(v=>v*.95));pushTri(mesh,R2[k],[x,g+hh,z],R2[k1],c)}}}
  // ---- 걷기 막기: 기둥·지붕 아래 안쪽(터널 1.5 m부터), 흰 옹벽
  const ob=(a0,a1,b0,b1,yt)=>({cx:P.cx+P.fx*(a0+a1)/2+P.sx*(b0+b1)/2,cz:P.cz+P.fz*(a0+a1)/2+P.sz*(b0+b1)/2,ux:P.fx,uz:P.fz,hd:(a1-a0)/2,hw:(b1-b0)/2,y0:y0-5,y1:yt});
  globalThis.__SOLIDX=(globalThis.__SOLIDX||[]).concat([ob(-D-3,0,-W-PIL,-W,top),ob(-D-3,0,W,W+PIL+.4,top),ob(-D-3,-1.5,-W,W,y0+Hh)].concat(wsol))}}

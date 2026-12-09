 // 12) 김수환관 (2026-11-11 정면 사진·나무위키): 컨벤션홀 위 꺾인 회색 금속 지붕(가운데 용마루 + 양쪽 경사면 + 세로 이음줄), 성당 앞 광장 가운데 체육관으로 내려가는 유리 계단실 + 바닥 유리 천창
 {const K=bOf('K');if(K){const L=lvlOf(K),R=[[176,96],[208,86],[216,112],[182,121]],y0=L+16.6,y1=y0+4.6,met=[.56,.58,.60],dk=[.44,.46,.48];
   const m01=[(R[0][0]+R[3][0])/2,(R[0][1]+R[3][1])/2],m12=[(R[1][0]+R[2][0])/2,(R[1][1]+R[2][1])/2],r0=[m01[0]+(m12[0]-m01[0])*.12,m01[1]+(m12[1]-m01[1])*.12],r1=[m01[0]+(m12[0]-m01[0])*.88,m01[1]+(m12[1]-m01[1])*.88];
   const V=(p,y)=>[p[0],y,p[1]],Q2=(a,b,c,d,col)=>{quad(mesh,a,b,c,d,col);quad(mesh,d,c,b,a,col)},T2=(a,b,c,col)=>{pushTri(mesh,a,b,c,col);pushTri(mesh,c,b,a,col)};
   {const NS=10,L2=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];for(let i=0;i<NS;i++){const t0=i/NS,t1=(i+1)/NS,h0=y0+5.2*Math.sin(Math.PI*t0),h1=y0+5.2*Math.sin(Math.PI*t1),gl=(i===4||i===5),c=gl?[.34,.46,.52]:[.22+.02*(i%2),.23+.02*(i%2),.25+.02*(i%2)];Q2(V(L2(R[0],R[3],t0),h0),V(L2(R[1],R[2],t0),h0),V(L2(R[1],R[2],t1),h1),V(L2(R[0],R[3],t1),h1),c);for(const [p,q] of [[R[0],R[3]],[R[1],R[2]]])Q2(V(L2(p,q,t0),y0),V(L2(p,q,t1),y0),V(L2(p,q,t1),h1),V(L2(p,q,t0),h0),gl?[.34,.46,.52]:[.30,.40,.46])}}
}
  /* 2026-11-13 사용자 캡처 표시: 강당 지붕(u −2~43, v −71~−53)은 서쪽 광장보다 계단 3단(0.45 m) 높음. 유리 계단실은 지붕 북쪽 끝, 바닥 유리는 작은 것 여러 개(김수환관 쪽 가운데) */
  const S=bOf('S');if(S&&S.plaza){const O=[200.8,132.0],U=[.2846,.9586],Vv=[.9586,-.2846],P=(u,v)=>[O[0]+U[0]*u+Vv[0]*v,O[1]+U[1]*u+Vv[1]*v],y=globalThis.__PLAZAY||29.4,yr=y+.45,ux=U[0],uz=U[1],cm=P(20.5,-62),st=[.66,.65,.63];
   BX(cm,ux,uz,46.4,18.7,y-.3,y+.15,[.74,.73,.71],-9.7);BX(cm,ux,uz,45.7,18.35,y-.3,y+.30,[.76,.75,.73],-9.35);BX(cm,ux,uz,45,18,y-.3,yr,st,-9);
   const c=P(4.5,-66.6);BX(c,ux,uz,6,4.2,yr-.05,yr+3.0,[.62,.76,.80],-2.1);BX(c,ux,uz,6.3,4.5,yr+3.0,yr+3.25,[.88,.88,.86],-2.25);BX(c,ux,uz,6.6,4.8,yr,yr+.25,[.80,.79,.76],-2.4);
   for(const s2 of[-3,0,3])BX([c[0]+ux*s2,c[1]+uz*s2],ux,uz,.08,4.3,yr,yr+3,[.30,.32,.34],-2.15);
   for(const [u,v] of [[28.7,-58.2],[25.7,-60.4],[25.0,-57.8],[22.0,-57.6],[22.2,-60.1],[22.6,-64.4],[19.2,-60.4],[15.6,-57.5],[15.5,-60.7],[15.5,-63.3]])BX(P(u,v),ux,uz,1.3,1.3,yr+.01,yr+.07,[.52,.66,.70],-.65)}}
 // 25) 김수환관 광장 쪽·성당 (2026-11-13 사용자 현장 사진 19장): 고층부 광장 쪽 면 = 아래 7개 층 짙은 붉은 벽돌(북쪽 반은 창 없는 면 + 모서리 위 유리 상자, 회색 세로 띠, 남쪽 반은 개별창), 남쪽 동 = 회색 콘크리트 발코니 격자(7층 × 6칸) + 콘크리트 현관 상자, 건물 밑 노란 격자 울타리 /
 //     성당 = 베이지 벽돌 벽에 아치 벽감 3개씩, 북쪽 돌출 현관(유리문 + 청록 차양), 꼭대기 유리 채광탑, 마당 둘레 낮은 벽돌 건물의 문
 {const O=[200.8,132.0],U=[.2846,.9586],Vv=[.9586,-.2846],P=(u,v)=>[O[0]+U[0]*u+Vv[0]*v,O[1]+U[1]*u+Vv[1]*v],Y=globalThis.__PLAZAY||29.4,fh=3.4,brk=[.60,.28,.22],con=[.70,.70,.68],gls=[.62,.74,.74],win=[.74,.80,.82];
   // 2026-12-02: 고층부 서쪽 면을 광장 가장자리(v −47)로 옮김(kim-tower/building.json 근거 참고)
   const wu=[-U[0],-U[1]];   // 광장(서) 쪽 면: 바깥 = −V
   BX(P(18,-47),wu[0],wu[1],36,.25,Y-.5,Y+7*fh,brk,0);for(let f=1;f<7;f++)BX(P(18,-47),wu[0],wu[1],36,.03,Y+f*fh-.05,Y+f*fh+.05,[.80,.62,.52],.25);
   for(let f=0;f<7;f++)for(const u of[20,23.6,27.2,30.8,34]){BX(P(u,-47),wu[0],wu[1],u>33?1.0:2.2,.05,Y+f*fh+1.0,Y+f*fh+2.5,win,.25)}
   const S0=bOf('S'),p15=S0&&S0.spec.parts.find(p=>p.floors===15&&!p.base),TT=p15?lvlOf(S0)+p15.height-1:Y+10*fh;BX(P(16,-47),wu[0],wu[1],2.6,.3,Y,TT,[.66,.66,.65],.02);for(let f=0;Y+f*fh+2.8<TT;f++)BX(P(16,-47),wu[0],wu[1],2.2,.05,Y+f*fh+1.0,Y+f*fh+2.6,win,.32);
   BX(P(7,-47),wu[0],wu[1],15,1.6,Y+7*fh,Y+8*fh,gls,0);BX(P(7,-47),wu[0],wu[1],15.4,1.8,Y+7*fh-.25,Y+7*fh,con,0);BX(P(7,-47),wu[0],wu[1],15.4,1.8,Y+8*fh,Y+8*fh+.2,con,0);for(let u=0;u<=14;u+=1.4)BX(P(u,-47),wu[0],wu[1],.08,.05,Y+7*fh,Y+8*fh,[.50,.56,.56],1.6);
   BX(P(9,-47),wu[0],wu[1],9,.05,Y+2.3,Y+2.9,[.86,.80,.66],.26);
   {const su=[-Vv[0],-Vv[1]];BX(P(36.5,-38),su[0],su[1],18,.25,Y-.5,Y+7*fh,brk,0)}   // 고층부 남쪽 면(광장에서 보이는 부분)
   {const u0=37,u1=57,n=6,w=(u1-u0)/n,yb=Y+3.2;BX(P((u0+u1)/2,0),wu[0],wu[1],u1-u0,.15,yb,yb+7*3.0,[.20,.24,.26],.02);
    for(let k=0;k<=n;k++)BX(P(u0+k*w,0),wu[0],wu[1],.3,1.5,yb-.2,yb+7*3.0,con,0);for(let f=0;f<=7;f++)BX(P((u0+u1)/2,0),wu[0],wu[1],u1-u0+.3,1.5,yb+f*3.0-.2,yb+f*3.0,con,0);
    for(let f=0;f<7;f++)BX(P((u0+u1)/2,0),wu[0],wu[1],u1-u0,.08,yb+f*3.0,yb+f*3.0+1.0,[.78,.79,.78],1.35);
    BX(P(48,0),wu[0],wu[1],9,2.6,Y-.3,Y+4.0,[.78,.78,.76],0);BX(P(49.5,0),wu[0],wu[1],1.8,.06,Y,Y+2.7,[.16,.20,.22],2.6)}
   for(let u=20;u<69;u+=2){if(u>=43&&u<54)continue;const d=u<36?-47:0;BX(P(u+1,d),wu[0],wu[1],2.02,.06,Y+.5,Y+1.7,[.72,.60,.22],u<36?1.6:1.4);BX(P(u+1,d),wu[0],wu[1],2.02,.3,Y-.2,Y+.5,con,u<36?1.4:1.2)}
   for(const [x,z] of [P(31,-67),P(36,-61),P(9,-58),P(38,-68)]){const wd=[.36,.28,.22],Yt=Y+.45;BX([x,z],U[0],U[1],1.8,.8,Yt+.72,Yt+.8,wd,-.4);for(const o of[-.9,.9])BX([x+Vv[0]*o,z+Vv[1]*o],U[0],U[1],1.8,.3,Yt+.42,Yt+.48,wd,-.15);BX([x,z],U[0],U[1],.15,.15,Yt,Yt+.72,wd,-.08)}
   const b=bOf('성당');if(b){const C=b.poly.reduce((s2,p)=>[s2[0]+p[0]/b.poly.length,s2[1]+p[1]/b.poly.length],[0,0]),g=lvlOf(b),P0=b.spec.parts[0],ye=g+P0.height-(P0.parapet||0),r0=Math.max(...b.poly.map(p=>Math.hypot(p[0]-C[0],p[1]-C[1]))),ri=r0*Math.cos(Math.PI/8),bw=[.74,.68,.60],dk=[.16,.17,.18];
    for(let k=0;k<8;k++){const m=(k+1)/8*6.283,c=[C[0]+Math.cos(m)*ri,C[1]+Math.sin(m)*ri],ux=-Math.sin(m),uz=Math.cos(m),w=2*r0*Math.sin(Math.PI/8);
      BX(c,ux,uz,w,.12,g,ye-.6,bw,.02);
      if(k===5){BX(c,ux,uz,7.4,2.4,g,g+3.9,bw,0);BX(c,ux,uz,5.2,.06,g,g+2.9,dk,2.4);BX(c,ux,uz,5.6,.9,g+2.9,g+3.15,[.30,.60,.56],2.4);for(const q of[-.25,.25])BX([c[0]+ux*q,c[1]+uz*q],ux,uz,.08,.05,g+1.0,g+1.6,[.80,.56,.24],2.47)}
      else for(const q of[-w*.28,0,w*.28]){const cc=[c[0]+ux*q,c[1]+uz*q];BX(cc,ux,uz,1.0,.05,g+.6,g+2.5,dk,.14);BX(cc,ux,uz,.7,.05,g+2.5,g+2.8,dk,.14);BX(cc,ux,uz,.36,.05,g+2.8,g+2.95,dk,.14)}}
    {const yt=ye+.5+(P0.roofTris?Math.max(...P0.roofTris.flat().map(v=>v[1])):3);CYL(C,2.6,yt-.6,yt+.3,[.30,.42,.40],8);for(let k=0;k<8;k++){const a0=k/8*6.283,a1=(k+1)/8*6.283;pushTri(mesh,[C[0]+Math.cos(a0)*2.9,yt+.3,C[1]+Math.sin(a0)*2.9],[C[0]+Math.cos(a1)*2.9,yt+.3,C[1]+Math.sin(a1)*2.9],[C[0],yt+1.4,C[1]],[.60,.72,.72]);pushTri(mesh,[C[0],yt+1.4,C[1]],[C[0]+Math.cos(a1)*2.9,yt+.3,C[1]+Math.sin(a1)*2.9],[C[0]+Math.cos(a0)*2.9,yt+.3,C[1]+Math.sin(a0)*2.9],[.60,.72,.72])}}
    for(let k=0;k<8;k++){const m=(k+1)/8*6.283;if(Math.sin(m)<-.3||Math.abs(Math.cos(m))<.5)continue;const rr=24*Math.cos(Math.PI/8)-.62,ux=-Math.sin(m),uz=Math.cos(m);for(const q of[-4,3]){const cc=[C[0]+Math.cos(m)*rr+ux*q,C[1]+Math.sin(m)*rr+uz*q];BX(cc,-ux,-uz,1.3,.06,g,g+2.3,dk,0);BX(cc,-ux,-uz,2.0,.7,g+2.3,g+2.45,[.20,.22,.24],0)}}}}

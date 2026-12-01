// 마루광장 앞 비탈 발치의 주차장 터널 입구(콘크리트 상자) + 북쪽 흰 옹벽 (사용자 2026-12-01, 카카오 로드뷰 2025-12 대조). 자리·크기는 10-terrain-edits.js 의 MARU.PORTAL
{const M=globalThis.__MARU;if(M&&M.PORTAL){const P=M.PORTAL,y0=P.y0,W=P.w/2,Hh=P.h,D=P.d,PIL=.9,SLAB=1.3,top=y0+Hh+SLAB,
  conc=[.80,.80,.77],concS=[.70,.70,.67],dark=[.07,.07,.08],inner=[.28,.28,.29],white=[.88,.88,.85],floor=[.22,.22,.23],blue=[.15,.38,.78];
  const q2=(A,B,C,D,c)=>{quad(mesh,A,B,C,D,c);quad(mesh,D,C,B,A,c)};
  const L=(a,b,y)=>[P.cx+P.fx*a+P.sx*b,y,P.cz+P.fz*a+P.sz*b]; // a: 바깥(+)·안(-), b: 남(+)·북(-)
  const box=(a0,a1,b0,b1,yb,yt,col,sideCol)=>{const c=sideCol||col;
    quad(mesh,L(a1,b0,yb),L(a1,b1,yb),L(a1,b1,yt),L(a1,b0,yt),col);   // 앞(바깥)
    quad(mesh,L(a0,b1,yb),L(a0,b0,yb),L(a0,b0,yt),L(a0,b1,yt),c);     // 뒤
    quad(mesh,L(a0,b0,yb),L(a1,b0,yb),L(a1,b0,yt),L(a0,b0,yt),c);     // 북쪽 면
    quad(mesh,L(a1,b1,yb),L(a0,b1,yb),L(a0,b1,yt),L(a1,b1,yt),c);     // 남쪽 면
    quad(mesh,L(a0,b0,yt),L(a0,b1,yt),L(a1,b1,yt),L(a1,b0,yt),col)};  // 윗면
  // 기둥 두 개 + 두꺼운 지붕판(앞으로 조금 내밂) + 옆벽(비탈 속으로)
  box(-D,0,-W-PIL,-W,y0-.5,y0+Hh,conc,concS);box(-D,0,W,W+PIL,y0-.5,y0+Hh,conc,concS);
  box(-D-7,.6,-W-PIL,W+PIL,y0+Hh,top,conc,concS);box(-D-7,-D,-W-PIL,W+PIL,y0-.5,y0+Hh,concS);
  // 옆 날개벽(비탈을 받치는 콘크리트): 기둥 바깥 4 m, 위는 지붕 높이에서 앞으로 갈수록 낮아짐
  for(const sg of [-1,1]){const b0=sg<0?-W-PIL-4:W+PIL,b1=sg<0?-W-PIL:W+PIL+4;box(-D-7,-3,b0,b1,y0-.5,top,concS);box(-3,-.5,b0,b1,y0-.5,top-1.6,concS)}
  // 안쪽: 어두운 터널(안벽·천장·바닥·끝)
  q2(L(-D,-W,y0),L(0,-W,y0),L(0,-W,y0+Hh),L(-D,-W,y0+Hh),inner);q2(L(0,W,y0),L(-D,W,y0),L(-D,W,y0+Hh),L(0,W,y0+Hh),inner);
  q2(L(-D,-W,y0+Hh-.01),L(0,-W,y0+Hh-.01),L(0,W,y0+Hh-.01),L(-D,W,y0+Hh-.01),dark);
  q2(L(-D,W,y0+.02),L(0,W,y0+.02),L(0,-W,y0+.02),L(-D,-W,y0+.02),floor);
  q2(L(-D+.05,W,y0),L(-D+.05,-W,y0),L(-D+.05,-W,y0+Hh),L(-D+.05,W,y0+Hh),dark);
  // 높이 제한 띠(노랑·검정)
  for(let k=0;k<8;k++){const b0=-W+k*(2*W/8),b1=b0+2*W/8;quad(mesh,L(.62,b0,y0+Hh+.15),L(.62,b1,y0+Hh+.15),L(.62,b1,y0+Hh+.55),L(.62,b0,y0+Hh+.55),k%2?[.12,.12,.12]:[.92,.76,.18])}
  // 북쪽 흰 옹벽: 입구 북쪽 끝에서 길을 따라 바깥으로, 위는 뒤 비탈 높이에 맞춰 계단처럼
  const wb=-W-PIL;for(let a=0;a<16;a+=2){const hb=Math.max(y0+1,H(...[P.cx+P.fx*(a+1)+P.sx*(wb-2.5),P.cz+P.fz*(a+1)+P.sz*(wb-2.5)])+.7),t=Math.min(top,Math.max(hb,y0+1.2));box(a,a+2,wb-.45,wb,y0-.6,t,white,[.80,.80,.77])}
  // 파란 P 표지판(옹벽 위)
  quad(mesh,L(3.2,wb+.02,y0+2.2),L(3.2,wb+.02,y0+2.2),L(4.2,wb+.02,y0+2.2),L(4.2,wb+.02,y0+2.2),blue);
  {const a0=2.6,a1=3.6,b=wb+.03;quad(mesh,L(a1,b,y0+1.8),L(a0,b,y0+1.8),L(a0,b,y0+2.8),L(a1,b,y0+2.8),blue)}
  // 걷기 막기: 기둥·옆벽, 안쪽 1.5 m부터는 막힘(터널 안은 비어 있으므로)
  const ob=(a0,a1,b0,b1,yt)=>({cx:P.cx+P.fx*(a0+a1)/2+P.sx*(b0+b1)/2,cz:P.cz+P.fz*(a0+a1)/2+P.sz*(b0+b1)/2,ux:P.fx,uz:P.fz,hd:(a1-a0)/2,hw:(b1-b0)/2,y0:y0-5,y1:yt});
  globalThis.__SOLIDX=(globalThis.__SOLIDX||[]).concat([ob(-D-7,0,-W-PIL-4,-W,top),ob(-D-7,0,W,W+PIL+4,top),ob(-D,-1.5,-W,W,y0+Hh),ob(0,16,wb-.45,wb,top)])}}

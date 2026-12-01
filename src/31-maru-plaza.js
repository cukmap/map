// 안드레아 마루광장 앞 옹벽(절벽)·주차장 입구 2곳·옹벽 위 덮개와 난간 (사용자 2026-12-01). 높이·자리는 10-terrain-edits.js 의 MARU
{const M=globalThis.__MARU;if(M){const X=M.WX,Y=M.Y,B0=M.ROADY-.6,TOP=Y+1.05,z0=M.Z0,z1=M.Z1,wall=[.60,.60,.57],dark=[.10,.10,.11],frame=[.72,.72,.69],deck=[.47,.27,.19];
  // 옹벽(앞·뒤·윗면) — 앞면은 진입로 쪽(+x)
  quad(mesh,[X,B0,z1],[X,B0,z0],[X,TOP,z0],[X,TOP,z1],wall);quad(mesh,[X-.35,B0,z0],[X-.35,B0,z1],[X-.35,TOP,z1],[X-.35,TOP,z0],wall);
  quad(mesh,[X-.35,TOP,z0],[X-.35,TOP,z1],[X,TOP,z1],[X,TOP,z0],frame);
  for(const zz of [z0,z1])quad(mesh,[X-.35,B0,zz],[X,B0,zz],[X,TOP,zz],[X-.35,TOP,zz],wall);
  // 옹벽 뒤 비탈을 덮는 광장 끝 데크(4 m)
  quad(mesh,[X-4.2,Y+.03,z0],[X-4.2,Y+.03,z1],[X-.35,Y+.03,z1],[X-.35,Y+.03,z0],deck);
  // 주차장 입구 2곳(북: 안드레아관, 남: 김수환관) — 어두운 입구 + 테두리
  for(const [za,zb] of [[55,62],[71,78]]){const y0=M.ROADY,y1=M.ROADY+3.4;quad(mesh,[X+.02,y0,zb],[X+.02,y0,za],[X+.02,y1,za],[X+.02,y1,zb],dark);
    quad(mesh,[X+.04,y1,zb+.4],[X+.04,y1,za-.4],[X+.04,y1+.5,za-.4],[X+.04,y1+.5,zb+.4],frame);
    for(const zz of [za-.4,zb])quad(mesh,[X+.04,y0,zz+.4],[X+.04,y0,zz],[X+.04,y1,zz],[X+.04,y1,zz+.4],frame)}
  // 진입로 포장(큰길 끝에서 두 입구까지) — 바닥 그림이 잔디라 아스팔트 판을 깐다
  {const asp=[.36,.37,.37],line=[.85,.78,.35],P=[[X+.05,53],[200,53],[206,57.5],[206,63],[199,80],[X+.05,80]],y=x=>M.ROADY+.04;
   for(let i=1;i+1<P.length;i++){const a=P[0],b=P[i],c=P[i+1];pushTri(mesh,[a[0],y(),a[1]],[c[0],y(),c[1]],[b[0],y(),b[1]],asp)}
   // 입구로 가는 노란 가운데 선
   for(const [za,zb] of [[58.5,60],[74.5,70]]){const ax=X+1,bx=203,dz=zb-za,l=Math.hypot(bx-ax,dz);for(let t=0;t<l;t+=3){const u0=t/l,u1=Math.min(1,(t+1.5)/l);const p0=[ax+(bx-ax)*u0,za+dz*u0],p1=[ax+(bx-ax)*u1,za+dz*u1],nx=-(p1[1]-p0[1]),nz=p1[0]-p0[0],nl=Math.hypot(nx,nz)||1,w=.08;
     quad(mesh,[p0[0]-nx/nl*w,y()+.01,p0[1]-nz/nl*w],[p1[0]-nx/nl*w,y()+.01,p1[1]-nz/nl*w],[p1[0]+nx/nl*w,y()+.01,p1[1]+nz/nl*w],[p0[0]+nx/nl*w,y()+.01,p0[1]+nz/nl*w],line)}}}
  globalThis.__SOLIDX=(globalThis.__SOLIDX||[]).concat([{x0:X-.4,x1:X+.05,z0,z1,y0:-50,y1:TOP}])}}

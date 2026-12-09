// ===== 블록 쌓기 (지도 부품용) — 2026-11-26 =====
// 지도 위에 25cm 블록을 쌓고·지우고·칠한다. 기본 지도 데이터는 바꾸지 않고 위에 얹기만 한다.
// 칸 좌표: i = floor(x/0.25), j = floor(y/0.25), k = floor(z/0.25). y는 지도 높이(m) 그대로.
// 명령: voxelMode({tool:'add'|'remove'|'paint'|'stamp'|null, color, size, stamp:[[di,dj,dk,'#hex'],…]}),
//       voxelApply([[i,j,k,'#hex'|null],…]), voxelReset([[i,j,k,'#hex'],…]), voxelInfo()
// 이벤트: 'voxel' {cells:[[i,j,k,c|null]], before:[[i,j,k,c|null]]} — 사람이 직접 바꾼 것만. 받은 쪽이 서버에 올린다.
if(globalThis.CUK_MODE!=='edit'){(()=>{ /* 2026-12-04: 본 지도(cukmap.com)의 지상 시점도 이 걷기를 씀(97-free-walk.js) */
const S=.25,CH=32,MAX=250000;
const VOX=new Map(),CHUNK=new Map(),DIRTY=new Set(),MESH=new Map();
const key=(i,j,k)=>i+','+j+','+k,ck=(i,j,k)=>Math.floor(i/CH)+','+Math.floor(j/CH)+','+Math.floor(k/CH);
const hex=c=>{const n=parseInt(c.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
const post=m=>{try{parent.postMessage(Object.assign({cukmap:1},m),'*')}catch(e){}};
// 격자 방향(2026-11-27): 학교 건물 벽이 가장 많이 향한 방향에 바둑판을 맞춘다(마인크래프트처럼 벽이 대각선 계단이 되지 않게)
const angOf=P=>{let sx=0,sy=0;for(let a=0;a<P.length;a++){const p=P[a],q=P[(a+1)%P.length],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz),t=Math.atan2(dz,dx)*4;sx+=Math.cos(t)*L;sy+=Math.sin(t)*L}return [sx,sy]};
const TH=(()=>{let sx=0,sy=0;for(const b of B)if(b.poly&&b.poly.length>2){const [a,c]=angOf(b.poly);sx+=a;sy+=c}return Math.atan2(sy,sx)/4})(),CO=Math.cos(TH),SI=Math.sin(TH);
const G=(x,z)=>[x*CO+z*SI,-x*SI+z*CO],W=(gx,gz)=>[gx*CO-gz*SI,gx*SI+gz*CO];
// 격자 좌표의 점 하나를 지도 좌표로 바꿔 메시에 넣기
globalThis.__VGRID={G,W,CO,SI,TH};
function pv(m,gx,y,gz,nx,ny,nz,c){m.push(gx*CO-gz*SI,y,gx*SI+gz*CO,nx*CO-nz*SI,ny,nx*SI+nz*CO,c[0],c[1],c[2],0,0)}
function setCell(i,j,k,c){const K=key(i,j,k),C=ck(i,j,k);if(c){if(!VOX.has(K)&&VOX.size>=MAX)return false;VOX.set(K,c==='air'?{i,j,k,c,air:true}:{i,j,k,c,rgb:hex(c)});if(!CHUNK.has(C))CHUNK.set(C,new Set());CHUNK.get(C).add(K)}else{VOX.delete(K);const s=CHUNK.get(C);if(s)s.delete(K)}
  DIRTY.add(C);// 이웃 덩어리의 맞닿은 면도 다시
  for(const [a,b,d] of [[i-1,j,k],[i+1,j,k],[i,j-1,k],[i,j+1,k],[i,j,k-1],[i,j,k+1]]){const C2=ck(a,b,d);if(C2!==C)DIRTY.add(C2)}return true}
const F=[[1,0,0,[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]],[-1,0,0,[[0,0,1],[0,1,1],[0,1,0],[0,0,0]]],[0,1,0,[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]],[0,-1,0,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[0,0,1,[[1,0,1],[1,1,1],[0,1,1],[0,0,1]]],[0,0,-1,[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]]];
function cube(m,i,j,k,rgb,all,grow){const g=grow||0;for(const [nx,ny,nz,q] of F){if(!all&&VOX.has(key(i+nx,j+ny,k+nz)))continue;const v=q.map(([a,b,d])=>[(i+a)*S+(a?g:-g),(j+b)*S+(b?g:-g),(k+d)*S+(d?g:-g)]);
  for(const t of [0,1,2,0,2,3])pv(m,v[t][0],v[t][1],v[t][2],nx,ny,nz,rgb)}}
// ===== 건물도 블록으로 (2026-11-27) =====
// 1인칭에서 가까운 건물부터 25cm 블록으로 바꿔 그린다: 외벽 한 겹 + 지붕 + 바닥, 출입구는 뚫어 둔다.
// 실내 도면이 있는 건물은 층마다 바닥판과 벽을 도면대로 세우고, 없는 건물은 속이 빈 공간이다.
// 건물 블록은 계산으로 만들고 저장하지 않는다. 사람이 부수거나 칠한 칸만 VOX에 남는다('air' = 부순 건물 칸).
const BCOL={floor:'#cfc8b8',iwall:'#efeae0',roof:'#bdb8ad',wall:'#e8e2d4'};
let BIDX=null;const VSKIP=globalThis.__VSKIP=[];
function rasterPoly(rings){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const r of rings)for(const p of r){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])}
  const i0=Math.floor(x0/S)-1,k0=Math.floor(z0/S)-1,ni=Math.floor(x1/S)+2-i0,nk=Math.floor(z1/S)+2-k0,m=new Uint8Array(ni*nk);
  for(let r=0;r<nk;r++){const zc=(k0+r+.5)*S,xs=[];for(const R of rings)for(let a=0,b=R.length-1;a<R.length;b=a++){const p=R[a],q=R[b];if((p[1]>zc)!==(q[1]>zc))xs.push(p[0]+(zc-p[1])*(q[0]-p[0])/(q[1]-p[1]))}xs.sort((a,b)=>a-b);
    for(let t=0;t+1<xs.length;t+=2){const ia=Math.ceil(xs[t]/S-.5)-i0,ib=Math.floor(xs[t+1]/S-.5)-i0;for(let c=Math.max(0,ia);c<=Math.min(ni-1,ib);c++)m[r*ni+c]=1}}
  for(let r=0;r<nk;r++)for(let c=0;c<ni;c++){const q=r*ni+c;if(!m[q])continue;if(c===0||r===0||c===ni-1||r===nk-1||!m[q-1]||!m[q+1]||!m[q-ni]||!m[q+ni])m[q]=2}
  return {i0,k0,ni,nk,m}}
function rasterSegs(w){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let t=0;t+3<w.length;t+=4){x0=Math.min(x0,w[t],w[t+2]);x1=Math.max(x1,w[t],w[t+2]);z0=Math.min(z0,w[t+1],w[t+3]);z1=Math.max(z1,w[t+1],w[t+3])}
  const i0=Math.floor(x0/S)-1,k0=Math.floor(z0/S)-1,ni=Math.floor(x1/S)+2-i0,nk=Math.floor(z1/S)+2-k0,m=new Uint8Array(ni*nk);
  for(let t=0;t+3<w.length;t+=4){const L=Math.hypot(w[t+2]-w[t],w[t+3]-w[t+1]),n=Math.max(1,Math.ceil(L/(S/3)));for(let q=0;q<=n;q++){const x=w[t]+(w[t+2]-w[t])*q/n,z=w[t+1]+(w[t+3]-w[t+1])*q/n;m[(Math.floor(z/S)-k0)*ni+Math.floor(x/S)-i0]=2}}
  return {i0,k0,ni,nk,m}}
function bvAll(){if(BIDX)return;BIDX=new Map();
  const put=e=>{for(let a=Math.floor(e.i0/32);a<=Math.floor((e.i0+e.ni)/32);a++)for(let c=Math.floor(e.k0/32);c<=Math.floor((e.k0+e.nk)/32);c++){const K=a+','+c;if(!BIDX.has(K))BIDX.set(K,[]);BIDX.get(K).push(e)}};
  for(const b of B){if(!b.poly||b.poly.length<3)continue;const ents=[],parts=[];b._bents=ents;b._door=new Set();const sp=b.spec;
    // 건물마다 바둑판 방향에 맞게 중심을 축으로 살짝 돌린다(실내 도면·출입구도 같이)
    const [sx2,sy2]=angOf(b.poly);let d=Math.atan2(sy2,sx2)/4-TH;d-=Math.PI/2*Math.round(d/(Math.PI/2));const cd=Math.cos(-d),sd=Math.sin(-d),cx=b.cx,cz=b.cz;
    const sn=p=>[cx+(p[0]-cx)*cd-(p[1]-cz)*sd,cz+(p[0]-cx)*sd+(p[1]-cz)*cd];b._sn=sn;const gp=p=>G(...sn(p));
    try{if(sp&&sp.parts&&sp.parts.length){const lvl1=sp.datum!=null?sp.datum:Math.min(...b.poly.map(p=>H(p[0],p[1])))+(sp.lift||0);
      for(const pt of sp.parts){const base=lvl1+(pt.base||0),top=base+pt.height,fh=Math.max(2.8,(pt.height-(pt.parapet>0?pt.parapet:0))/Math.max(1,pt.floors||1)),bot=pt.bottom>0?base+pt.bottom:(pt.pilotis?base+pt.pilotis*fh:base);
        parts.push({rings:[pt.poly,...(pt.holes||[])],bot,top,wall:typeof pt.wall==='string'?pt.wall:BCOL.wall,roof:typeof pt.roofColor==='string'?pt.roofColor:BCOL.roof})}}
     else if(isFinite(b.roof)){parts.push({rings:[b.poly,...(b.holes||[])],bot:Math.min(...b.poly.map(p=>H(p[0],p[1]))),top:b.roof,wall:BCOL.wall,roof:BCOL.roof})}}catch(e){continue}
    const pe=parts.map(p=>Object.assign(rasterPoly(p.rings.map(r=>r.map(gp))),{b,t:'p',jb:Math.floor(p.bot/S),jt:Math.ceil(p.top/S)-1,wall:p.wall,roof:p.roof}));
    const insideP=(i,k)=>pe.some(e=>{const c=i-e.i0,r=k-e.k0;return c>=0&&r>=0&&c<e.ni&&r<e.nk&&e.m[r*e.ni+c]});
    // 실내 도면
    const ib=typeof IB!=='undefined'&&IB.find(q=>q.bv===b);let fl=[];
    if(ib)try{const dd=ib.d,lv=b.lv,top=Math.max(b.floors||0,...dd.floors.map(f=>{const m=/^(\d+)F$/.exec(f.id);return m?+m[1]:0}));
      fl=dd.floors.map(f=>({f,y:lv?lvFloorY(lv,f.id,top):ib.base+f.y})).filter(q=>isFinite(q.y)).sort((a,c)=>a.y-c.y);
      fl.forEach((q,n)=>{q.sj=Math.floor(q.y/S)-1;q.nj=n+1<fl.length?Math.floor(fl[n+1].y/S)-1:q.sj+Math.round(4.2/S);q.slabs=[];
        for(const sl of q.f.slabs||[])if(sl&&sl.length>2)q.slabs.push(Object.assign(rasterPoly([sl.map(gp)]),{b,t:'s',j:q.sj,col:BCOL.floor}));
        if(q.f.walls&&q.f.walls.length>=4){const w=[];for(let t=0;t+3<q.f.walls.length;t+=4){const a=gp([q.f.walls[t],q.f.walls[t+1]]),c=gp([q.f.walls[t+2],q.f.walls[t+3]]);w.push(a[0],a[1],c[0],c[1])}q.walls=Object.assign(rasterSegs(w),{b,t:'w',j0:q.sj+1,j1:q.nj-1,col:BCOL.iwall})}});
      // 높이 다시 맞추기: 겉모양을 도면의 가장 낮은 층 바닥 ~ 가장 높은 층 천장에 맞춘다
      for(const e of pe){let lo=null,hi=null;for(const q of fl)for(const sl of q.slabs)if(sl.i0<e.i0+e.ni&&sl.i0+sl.ni>e.i0&&sl.k0<e.k0+e.nk&&sl.k0+sl.nk>e.k0){lo=lo==null?q.sj:Math.min(lo,q.sj);hi=hi==null?q.nj:Math.max(hi,q.nj)}
        if(hi!=null){e.jt=hi;e.jb=Math.min(e.jb,lo)}}
      // 계단: 도면의 「올라감」 표시마다 다음 층까지 이어지는 곧은 블록 계단(폭 5칸). 위층 바닥은 머리 닿는 곳만 뚫고, 계단 자리의 실내 벽은 지운다
      fl.forEach((q,n)=>{if(n+1>=fl.length)return;const L=q.nj-q.sj;if(L<2||L>40)return;
        for(const st of q.f.stairs||[]){if(st.t!=='UP')continue;const g=gp([st.x,st.z]),ci=Math.floor(g[0]/S),ck2=Math.floor(g[1]/S);let best=null;
          for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let ok=0;for(let s2=0;s2<L;s2++)for(let w=-2;w<=2;w++){const i=ci+dx*s2+(dz?w:0),k=ck2+dz*s2+(dx?w:0),wm=q.walls,c=wm?i-wm.i0:-1,r=wm?k-wm.k0:-1,isW=wm&&c>=0&&r>=0&&c<wm.ni&&r<wm.nk&&wm.m[r*wm.ni+c];if(!isW&&insideP(i,k))ok++}if(!best||ok>best.ok)best={ok,dx,dz}}
          const {dx,dz}=best,cells=[];for(let s2=0;s2<L;s2++)for(let w=-2;w<=2;w++)cells.push([ci+dx*s2+(dz?w:0),ck2+dz*s2+(dx?w:0),s2]);
          let i0=1e9,k0=1e9,i1=-1e9,k1=-1e9;for(const [i,k] of cells){i0=Math.min(i0,i);k0=Math.min(k0,k);i1=Math.max(i1,i);k1=Math.max(k1,k)}
          const ni=i1-i0+1,nk=k1-k0+1,m=new Uint8Array(ni*nk),top=new Int16Array(ni*nk);for(const [i,k,s2] of cells){m[(k-k0)*ni+i-i0]=1;top[(k-k0)*ni+i-i0]=q.sj+1+s2}
          const e={b,t:'st',i0,k0,ni,nk,m,top,j0:q.sj+1,jz:q.sj+L,col:'#a39887'};ents.push(e);put(e);
          const up=fl[n+1];for(const [i,k,s2] of cells){if(s2>=L-9)for(const sl of up.slabs){const c=i-sl.i0,r=k-sl.k0;if(c>=0&&r>=0&&c<sl.ni&&r<sl.nk)sl.m[r*sl.ni+c]=0}const wm=q.walls;if(wm){const c=i-wm.i0,r=k-wm.k0;if(c>=0&&r>=0&&c<wm.ni&&r<wm.nk)wm.m[r*wm.ni+c]=0}}}})}catch(e){console.warn('실내 블록',e)}
    for(const e of pe){ents.push(e);put(e)}
    for(const q of fl){for(const sl of q.slabs){ents.push(sl);put(sl);
        // 도면이 겉모양 밖으로 튀어나온 곳: 그 층 높이만큼 벽을 두르고 위를 지붕으로 덮는다
        const m=new Uint8Array(sl.ni*sl.nk);let n=0;for(let r=0;r<sl.nk;r++)for(let c=0;c<sl.ni;c++){if(sl.m[r*sl.ni+c]&&!insideP(sl.i0+c,sl.k0+r)){m[r*sl.ni+c]=1;n++}}
        if(n>8){for(let r=0;r<sl.nk;r++)for(let c=0;c<sl.ni;c++){const t=r*sl.ni+c;if(!m[t])continue;const nb=(cc,rr)=>cc>=0&&rr>=0&&cc<sl.ni&&rr<sl.nk&&(m[rr*sl.ni+cc]||insideP(sl.i0+cc,sl.k0+rr));if(!nb(c-1,r)||!nb(c+1,r)||!nb(c,r-1)||!nb(c,r+1))m[t]=2}
          const e={b,t:'p',i0:sl.i0,k0:sl.k0,ni:sl.ni,nk:sl.nk,m,jb:q.sj,jt:q.nj,wall:(parts[0]||{}).wall||BCOL.wall,roof:(parts[0]||{}).roof||BCOL.roof};ents.push(e);put(e)}}
      if(q.walls){ents.push(q.walls);put(q.walls)}}}}
// 건물이 그 칸에 두는 블록 색(없으면 null). 켜진(가까이 간) 건물만
function bcell(i,j,k){if(!BIDX)return null;const L=BIDX.get(Math.floor(i/32)+','+Math.floor(k/32));if(!L)return null;let out=null;
  for(const e of L){if(!e.b._act)continue;const c=i-e.i0,r=k-e.k0;if(c<0||r<0||c>=e.ni||r>=e.nk)continue;const m=e.m[r*e.ni+c];if(!m)continue;
    if(e.t==='p'){if(j<e.jb||j>e.jt)continue;if(m===2||j===e.jt||j===e.jb){if(e.b._door.size&&e.b._door.has(key(i,j,k)))continue;return j===e.jt?e.roof:(m===2?e.wall:BCOL.floor)}}
    else if(e.t==='s'){if(j===e.j&&!out)out=e.col}
    else if(e.t==='st'){if(j>=e.j0&&j<=e.top[r*e.ni+c])return e.col}
    else if(e.j0<=j&&j<=e.j1&&!out&&!(e.b._door.size&&e.b._door.has(key(i,j,k))))out=e.col}
  return out}
const eff=(i,j,k)=>{const u=VOX.get(key(i,j,k));if(u)return u.air?null:u.c;return bcell(i,j,k)};
// 출입구 뚫기(경로망 출입구 자료). 폭 약 2.5m, 높이 2.4m
let DOORS=false;
async function loadDoors(){if(DOORS)return;DOORS=true;try{const d=await (await fetch('/data/v1/entrances.json')).json();
  for(const e of d.entrances||[]){const b=B.find(q=>q.code&&q.code===e.buildingCode&&q._bents)||B.find(q=>q._bents&&q.name&&e.building&&q.name.startsWith(e.building));if(!b)continue;
    const x0=(e.at[1]-126.8013923)*88270,z0=(37.4867837-e.at[0])*110950;let y=null;try{y=CUKPICK.floorY(b,e.floor)}catch(_){}if(!isFinite(y))y=H(x0,z0);const [x,z]=G(...b._sn([x0,z0]));
    const ci=Math.floor(x/S),ck2=Math.floor(z/S),j0=Math.floor((y+.01)/S),j1=Math.floor((y+2.4)/S);
    for(let a=-5;a<=5;a++)for(let c=-5;c<=5;c++){if(a*a+c*c>25)continue;for(let j=j0;j<=j1;j++){b._door.add(key(ci+a,j,ck2+c));if(b._act)DIRTY.add(ck(ci+a,j,ck2+c))}}}}catch(e){console.warn('출입구',e)}}
// 켜기: 그 건물이 걸친 덩어리들을 가까운 것부터 만들고, 다 만들면 원래 건물 모양은 숨긴다
const BQ=[];let BQh=0;
function activate(b,px,pz){if(b._act||!b._bents||!b._bents.length)return;b._act=true;const cs=new Set();
  for(const e of b._bents){const J=e.t==='p'?[e.jb,e.jt]:e.t==='s'?[e.j,e.j]:e.t==='st'?[e.j0,e.jz]:[e.j0,e.j1];
    for(let r=0;r<e.nk;r++)for(let c=0;c<e.ni;c++){const m=e.m[r*e.ni+c];if(!m)continue;const i=e.i0+c,k=e.k0+r;
      if(e.t==='p'&&m===1){cs.add(ck(i,J[0],k));cs.add(ck(i,J[1],k))}else{for(let j=J[0];j<=J[1];j+=CH)cs.add(ck(i,j,k));cs.add(ck(i,J[1],k))}}}
  const L=[...cs].map(C=>{const p=C.split(',').map(Number);const w=W((p[0]+.5)*CH*S,(p[2]+.5)*CH*S);return {C,b,d:Math.hypot(w[0]-px,w[1]-pz)}}).sort((a,c)=>a.d-c.d);
  b._chunks=[...cs];b._pending=L.length;for(const q of L)BQ.push(q);if(!L.length)VSKIP.push(b)}
function release(b){if(!b._act)return;b._act=false;const i=VSKIP.indexOf(b);if(i>=0)VSKIP.splice(i,1);for(const C of b._chunks||[])DIRTY.add(C);b._chunks=null}
function nearBuildings(wx,wz,R){bvAll();const [px,pz]=G(wx,wz);
  for(const b of B){if(!b._act||!b._bents||!b._bents[0])continue;const e=b._bents[0],dx=Math.max(e.i0*S-px,0,px-(e.i0+e.ni)*S),dz=Math.max(e.k0*S-pz,0,pz-(e.k0+e.nk)*S);if(Math.hypot(dx,dz)>R*2.2)release(b)}
  for(const b of B){if(!b._bents||b._act)continue;const e=b._bents[0];if(!e)continue;const x0=e.i0*S,z0=e.k0*S,x1=(e.i0+e.ni)*S,z1=(e.k0+e.nk)*S;
  const dx=Math.max(x0-px,0,px-x1),dz=Math.max(z0-pz,0,pz-z1);if(Math.hypot(dx,dz)<R)activate(b,wx,wz)}}
const N1=CH+2,GC=new Array(N1*N1*N1),GK=new Uint8Array(N1*N1*N1),RGB=new Map();
const rgbOf=c=>{let v=RGB.get(c);if(!v){v=hex(c);RGB.set(c,v)}return v};
function rebuild(C){const p=C.split(',').map(Number),i0=p[0]*CH,j0=p[1]*CH,k0=p[2]*CH;
  let hasU=false;for(const [a,b,c] of [[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const s2=CHUNK.get((p[0]+a)+','+(p[1]+b)+','+(p[2]+c));if(s2&&s2.size){hasU=true;break}}
  // 이 덩어리에 걸친 건물 조각만 미리 추림(칸마다 문자열 키를 만들지 않게)
  const E=[];if(BIDX){const seen=new Set();for(let a=Math.floor((i0-1)/32);a<=Math.floor((i0+CH)/32);a++)for(let c=Math.floor((k0-1)/32);c<=Math.floor((k0+CH)/32);c++){const L=BIDX.get(a+','+c);if(L)for(const e of L){if(seen.has(e)||!e.b._act)continue;seen.add(e);
    const ja=e.t==='p'?e.jb:e.t==='s'?e.j:e.j0,jz=e.t==='p'?e.jt:e.t==='s'?e.j:e.t==='st'?e.jz:e.j1;if(jz<j0-1||ja>j0+CH||e.i0>i0+CH||e.i0+e.ni<i0-1||e.k0>k0+CH||e.k0+e.nk<k0-1)continue;E.push(e)}}}
  const old=MESH.get(C);if(old){if(old.b)gl.deleteBuffer(old.b.buffer);if(old.u)gl.deleteBuffer(old.u.buffer);MESH.delete(C)}
  if(!E.length&&!hasU)return;
  let any=false;
  for(let a=0;a<N1;a++){const i=i0+a-1;for(let b2=0;b2<N1;b2++){const j=j0+b2-1;for(let c=0;c<N1;c++){const k=k0+c-1,q=(a*N1+b2)*N1+c;let v=null,kd=0;
    const u=hasU?VOX.get(key(i,j,k)):null;
    if(u){if(!u.air){v=u.c;kd=1}}
    else if(E.length){let o=null;for(const e of E){const cc=i-e.i0,r=k-e.k0;if(cc<0||r<0||cc>=e.ni||r>=e.nk)continue;const m=e.m[r*e.ni+cc];if(!m)continue;
        if(e.t==='p'){if(j<e.jb||j>e.jt)continue;if(m===2||j===e.jt||j===e.jb){if(e.b._door.size&&e.b._door.has(key(i,j,k)))continue;o=j===e.jt?e.roof:(m===2?e.wall:BCOL.floor);break}}
        else if(e.t==='s'){if(j===e.j&&!o)o=e.col}else if(e.t==='st'){if(j>=e.j0&&j<=e.top[r*e.ni+cc]){o=e.col;break}}else if(e.j0<=j&&j<=e.j1&&!o&&!(e.b._door.size&&e.b._door.has(key(i,j,k))))o=e.col}
      if(o){v=o;kd=2}}
    GC[q]=v;GK[q]=kd;if(kd&&a&&b2&&c&&a<N1-1&&b2<N1-1&&c<N1-1)any=true}}}
  if(!any)return;const mb=[],mu=[],base=[i0,j0,k0],mask=new Array(CH*CH),ST=[N1*N1,N1,1],B0=N1*N1+N1+1;
  for(let d=0;d<3;d++){const u=(d+1)%3,v=(d+2)%3,su=ST[u],sv=ST[v],sd=ST[d];for(const sg of [1,-1]){const nrm=[0,0,0];nrm[d]=sg;
    for(let x=0;x<CH;x++){let has=false;const bx=B0+x*sd;
      for(let a=0;a<CH;a++)for(let b2=0;b2<CH;b2++){const q=bx+a*su+b2*sv,mi=a*CH+b2;if(!GK[q]||GK[q+sg*sd]){mask[mi]=null;continue}mask[mi]=GK[q]+GC[q];has=true}
      if(!has)continue;const pl=x+(sg>0?1:0);
      for(let a=0;a<CH;a++)for(let b2=0;b2<CH;){const m=mask[a*CH+b2];if(!m){b2++;continue}let w=1;while(b2+w<CH&&mask[a*CH+b2+w]===m)w++;let h=1;grow:while(a+h<CH){for(let t=0;t<w;t++)if(mask[(a+h)*CH+b2+t]!==m)break grow;h++}
        for(let y=0;y<h;y++)for(let t=0;t<w;t++)mask[(a+y)*CH+b2+t]=null;
        const cor=(au,bv)=>{const P=[0,0,0];P[d]=pl;P[u]=au;P[v]=bv;return [(base[0]+P[0])*S,(base[1]+P[1])*S,(base[2]+P[2])*S]};
        const c0=cor(a,b2),c1=cor(a+h,b2),c2=cor(a+h,b2+w),c3=cor(a,b2+w),rgb=rgbOf(m.slice(1)),arr=m[0]==='1'?mu:mb;
        for(const V of [c0,c1,c2,c0,c2,c3])pv(arr,V[0],V[1],V[2],nrm[0],nrm[1],nrm[2],rgb);b2+=w}}}}
  const o={b:null,u:null};if(mb.length){o.b=upload(mb);o.b.src=undefined}if(mu.length){o.u=upload(mu);o.u.src=undefined;o.u.__keep=1}MESH.set(C,o)}
// ---- 누른 곳 찾기: 화면의 한 점에서 카메라 방향으로 조금씩 나아가며 블록·땅·건물에 처음 닿는 곳
function inv(a){const o=new Float32Array(16);const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return null;det=1/det;
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*det;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*det;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*det;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*det;o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*det;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*det;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*det;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*det;o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*det;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*det;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*det;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*det;o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*det;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*det;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*det;o[15]=(a[8]*b03-a[9]*b01+a[11]*b00)*det;return o}
const tr=(m,x,y,z)=>{const w=m[3]*x+m[7]*y+m[11]*z+m[15];return [(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,(m[2]*x+m[6]*y+m[10]*z+m[14])/w]};
let BB=null;
function solidB(x,y,z){if(!BB)BB=B.filter(b=>b.poly&&b.poly.length>2&&b.roof>-1e8).map(b=>{const xs=b.poly.map(q=>q[0]),zs=b.poly.map(q=>q[1]);return {b,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}});
  for(const o of BB){if(x<o.x0||x>o.x1||z<o.z0||z>o.z1||y>o.b.roof)continue;const P=o.b.poly;let c=false;for(let a=0,d=P.length-1;a<P.length;d=a++){const p=P[a],q=P[d];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}if(c)return true}return false}
let WP=null;
function solidW(x,y,z){if(!WP){WP=[];for(const b of B){if(!b.poly||b.poly.length<3)continue;const sp=b.spec;try{
    if(sp&&sp.parts&&sp.parts.length){const lvl1=sp.datum!=null?sp.datum:Math.min(...b.poly.map(p=>H(p[0],p[1])))+(sp.lift||0);
      for(const pt of sp.parts){const base=lvl1+(pt.base||0),top=base+pt.height,fh=Math.max(2.8,(pt.height-(pt.parapet>0?pt.parapet:0))/Math.max(1,pt.floors||1)),bot=pt.bottom>0?base+pt.bottom:(pt.pilotis?base+pt.pilotis*fh:-1e9);WP.push({P:pt.poly,bot,top})}}
    else if(isFinite(b.roof))WP.push({P:b.poly,bot:-1e9,top:b.roof})}catch(e){}}
    for(const w of WP){const xs=w.P.map(p=>p[0]),zs=w.P.map(p=>p[1]);w.x0=Math.min(...xs);w.x1=Math.max(...xs);w.z0=Math.min(...zs);w.z1=Math.max(...zs)}}
  for(const w of WP){if(x<w.x0||x>w.x1||z<w.z0||z>w.z1||y>w.top||y<w.bot)continue;const P=w.P;let c=false;for(let a=0,d=P.length-1;a<P.length;d=a++){const p=P[a],q=P[d];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}if(c)return true}return false}
function pickAt(cx,cy,o){o=o||{};const r=canvas.getBoundingClientRect(),nx=(cx-r.left)/r.width*2-1,ny=1-(cy-r.top)/r.height*2,I=camera.mvp&&inv(camera.mvp);if(!I)return null;
  const a=tr(I,nx,ny,-1),b=tr(I,nx,ny,1);let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const L=Math.hypot(dx,dy,dz);dx/=L;dy/=L;dz/=L;
  const st=.04,max=Math.min(L,o.max||600);let prev=null;
  for(let t=0;t<max;t+=t<80?st:st*3){const x=a[0]+dx*t,y=a[1]+dy*t,z=a[2]+dz*t,gg=G(x,z),c=[Math.floor(gg[0]/S),Math.floor(y/S),Math.floor(gg[1]/S)];
    if(prev&&c[0]===prev[0]&&c[1]===prev[1]&&c[2]===prev[2])continue;
    if(FL?eff(c[0],c[1],c[2])!=null:VOX.has(key(c[0],c[1],c[2])))return {hit:'vox',cell:c,prev};
    if(y<H(x,z)-.02||(!FL&&solidB(x,y,z))||(o.surf&&t<60&&onSurf(x,y,z)))return prev?{hit:'ground',cell:null,prev}:null;
    prev=c}
  return null}
// ---- 도구
let MODE={tool:null,color:'#e8552e',size:1,stamp:null},ghost=null,ghostKey='';
function targets(p){if(!p)return [];const t=MODE.tool,n=Math.max(1,Math.min(4,MODE.size|0)),o=-Math.floor((n-1)/2),out=[];
  if(t==='stamp'){if(!p.prev||!MODE.stamp)return [];const [i,j,k]=p.prev;for(const [a,b,d,c] of MODE.stamp)out.push([i+a,j+b,k+d,c]);return out}
  const base=t==='add'?p.prev:(p.hit==='vox'?p.cell:null);if(!base)return [];
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)for(let d=0;d<n;d++){const i=base[0]+o+a,j=base[1]+(t==='add'?a*0+b:o+b),k=base[2]+o+d;out.push([i,j,k])}return out}
function act(p){const ts=targets(p);if(!ts.length)return;const cells=[],before=[];
  for(const q of ts){const [i,j,k]=q,K=key(i,j,k),had=VOX.get(K),was=had?had.c:null;let c;
    if(MODE.tool==='add'){if(had)continue;c=MODE.color}else if(MODE.tool==='stamp'){c=q[3]}else if(MODE.tool==='remove'){if(!had)continue;c=null}else if(MODE.tool==='paint'){if(!had||had.c===MODE.color)continue;c=MODE.color}else continue;
    if(c===was)continue;if(!setCell(i,j,k,c))break;cells.push([i,j,k,c]);before.push([i,j,k,was])}
  if(cells.length)post({event:'voxel',cells,before})}
function setGhost(p){const ts=targets(p),K=ts.map(t=>t.join()).join('|')+MODE.tool+MODE.color;if(K===ghostKey)return;ghostKey=K;if(ghost){gl.deleteBuffer(ghost.buffer);ghost=null}if(!ts.length)return;
  const m=[],rgb=MODE.tool==='remove'?[.9,.25,.2]:MODE.tool==='stamp'?null:hex(MODE.color);for(const q of ts)cube(m,q[0],q[1],q[2],rgb||hex(q[3]),true,.012);ghost=upload(m);ghost.__keep=1}
let down=null,mt=0;
canvas.addEventListener('pointerdown',e=>{if(MODE.tool&&e.button===0)down=[e.clientX,e.clientY]},true);
canvas.addEventListener('pointerup',e=>{if(!MODE.tool||!down)return;const moved=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(moved<6){act(pickAt(e.clientX,e.clientY));ghostKey='';setGhost(pickAt(e.clientX,e.clientY))}},true);
canvas.addEventListener('pointermove',e=>{if(!MODE.tool||e.buttons)return;const now=performance.now();if(now-mt<45)return;mt=now;setGhost(pickAt(e.clientX,e.clientY))});
canvas.addEventListener('pointerleave',()=>{ghostKey='';if(ghost){gl.deleteBuffer(ghost.buffer);ghost=null}});
// ---- 그리기: 프레임마다 바뀐 덩어리만 다시 만들고 전부 그린다
const prevC=globalThis.__CAN;globalThis.__CAN=()=>{prevC&&prevC();const t0=performance.now();for(const C of DIRTY){rebuild(C);DIRTY.delete(C);if(performance.now()-t0>6)break}
  while(BQh<BQ.length&&performance.now()-t0<8){const q=BQ[BQh++];if(!q.b._act)continue;rebuild(q.C);if(--q.b._pending===0&&!VSKIP.includes(q.b))VSKIP.push(q.b)}if(BQh>=BQ.length&&BQh){BQ.length=0;BQh=0}
  const ey=camera.eye||[0,0,0],eg=G(ey[0],ey[2]);for(const [C,o] of MESH){if(o.cx===undefined){const q=C.split(',').map(Number);o.cx=(q[0]+.5)*CH*S;o.cz=(q[2]+.5)*CH*S}if(Math.abs(o.cx-eg[0])>170||Math.abs(o.cz-eg[1])>170)continue;if(o.b)renderObj(o.b,camera.mvp,0);if(o.u)renderObj(o.u,camera.mvp,0)}
  if(ghost){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-1,-2);renderObj(ghost,camera.mvp,0);gl.disable(gl.POLYGON_OFFSET_FILL)}
  if(outline)renderObj(outline,camera.mvp,0);
  if(FL&&TP&&!FL.ins&&catObj&&catObj.n&&(FL.camT||1)>.5)renderObj(catObj,camera.mvp,0);
  if(FL&&WALK&&doorObj)renderObj(doorObj,camera.mvp,0)};
function voxelMode(o){o=o||{};MODE=Object.assign({},MODE,o);if(o.stamp)MODE.stamp=o.stamp.filter(q=>Array.isArray(q)&&q.length>=4).slice(0,4000);ghostKey='';if(ghost){gl.deleteBuffer(ghost.buffer);ghost=null}
  if(MODE.tool)globalThis.__NOPICK=true;canvas.style.cursor=MODE.tool?'crosshair':'';return {tool:MODE.tool}}
const okC=c=>c===null||c==='air'||/^#[0-9a-f]{6}$/i.test(c);

// ===== 1인칭 만들기 모드 (마인크래프트 크리에이티브처럼) =====
// WASD 이동 · 마우스 시점 · 스페이스 점프(두 번 누르면 날기, 날 때 스페이스 위/쉬프트 아래) · Ctrl 달리기
// 왼쪽 클릭 부수기 · 오른쪽 클릭 놓기 · 휠 클릭 색 집기 · 1~9/휠 손에 든 것 바꾸기 · E 색 고르기 · Esc 메뉴
// 발밑: 등고선 땅만이 아니라 계단·옥상·턱·캐노피 같은 실제로 그려진 윗면과 블록 위를 밟는다
const STEP=.6,REACH=8;
// 몸: 사람(기본) 또는 고양이(body:'cat' — 눈높이 30cm, 몸이 작아 낮은 틈도 지나가고, 점프가 높고 빠름)
const BODIES={person:{eye:1.62,rad:.28,hs:[.3,1,1.7],jump:7.7,walk:4.3,run:5.6},cat:{eye:.32,rad:.16,hs:[.1,.28],jump:9.2,walk:4,run:7.2,step:.45}};
let BD=BODIES.person,EYE=BD.eye,RAD=BD.rad;
let SURF=null;const BKT=4;
// ---- 세로 벽 격자(2026-12-05 사용자: 벽·구조물을 통과하고 낀다)
// 지금까지 충돌은 '위를 향한 면(윗면)'만 봤다 → 윗면이 없는 것(나무 기둥, 옹벽·담의 세로면, 기둥, 유리 난간)은 그냥 통과했다.
// 세로로 선 면을 20 cm 칸에 [아래, 위] 높이 구간으로 적어 두고, 몸 높이와 겹치면 벽으로 친다.
const VC=.2;let VW=null,TRUNK=null;const vkey=(i,k)=>(i+20000)*65536+(k+20000);
function vwAdd(x,z,lo,hi){const K=vkey(Math.floor(x/VC),Math.floor(z/VC));const a=VW.get(K);if(!a){VW.set(K,[lo,hi]);return}for(let i=0;i<a.length;i+=2)if(lo<=a[i+1]+.05&&hi>=a[i]-.05){if(lo<a[i])a[i]=lo;if(hi>a[i+1])a[i+1]=hi;return}a.push(lo,hi)}
// 2026-12-07: 걷기 시작할 때 멈칫하는 시간의 절반이 여기였음 → 배열을 만들지 않고, 15 cm 간격(칸 20 cm보다 촘촘)으로
function vwTri(a,t){const x0=a[t],y0=a[t+1],z0=a[t+2],x1=a[t+11],y1=a[t+12],z1=a[t+13],x2=a[t+22],y2=a[t+23],z2=a[t+24];
  let ux=x1-x0,uz=z1-z0,h=ux*ux+uz*uz,e=x2-x1,f=z2-z1,g=e*e+f*f;if(g>h){ux=e;uz=f;h=g}e=x0-x2;f=z0-z2;g=e*e+f*f;if(g>h){ux=e;uz=f;h=g}
  if(h<4e-4){vwAdd(x0,z0,Math.min(y0,y1,y2),Math.max(y0,y1,y2));return}
  h=Math.sqrt(h);ux/=h;uz/=h;const s0=x0*ux+z0*uz,s1=x1*ux+z1*uz,s2=x2*ux+z2*uz,smin=Math.min(s0,s1,s2),smax=Math.max(s0,s1,s2);
  for(let s=smin;;s+=.15){const ss=s<smax?s:smax;let lo=1e9,hi=-1e9,px=0,pz=0,n=0,u,y;
    if(s0!==s1&&(s0-ss)*(s1-ss)<=0){u=(ss-s0)/(s1-s0);y=y0+(y1-y0)*u;if(y<lo)lo=y;if(y>hi)hi=y;px+=x0+(x1-x0)*u;pz+=z0+(z1-z0)*u;n++}
    if(s1!==s2&&(s1-ss)*(s2-ss)<=0){u=(ss-s1)/(s2-s1);y=y1+(y2-y1)*u;if(y<lo)lo=y;if(y>hi)hi=y;px+=x1+(x2-x1)*u;pz+=z1+(z2-z1)*u;n++}
    if(s2!==s0&&(s2-ss)*(s0-ss)<=0){u=(ss-s2)/(s0-s2);y=y2+(y0-y2)*u;if(y<lo)lo=y;if(y>hi)hi=y;px+=x2+(x0-x2)*u;pz+=z2+(z0-z2)*u;n++}
    if(n&&hi-lo>=.04)vwAdd(px/n,pz/n,lo,hi);if(ss>=smax)break}} /* 끝점은 꼭 포함 */
// 나무 기둥만 따로 떼어 둠(나무 모양 자료는 8초 뒤 메모리에서 지우므로)
function trunkTris(){if(TRUNK)return TRUNK;TRUNK=[];const f=typeof forest!=='undefined'?forest:null,a=f&&f.src;if(!a)return TRUNK;for(let t=0;t+32<a.length;t+=33)if(Math.abs(a[t+6]-.36)<.01&&Math.abs(a[t+7]-.30)<.01&&Math.abs(a[t+8]-.24)<.01)for(let k=0;k<33;k++)TRUNK.push(a[t+k]);return TRUNK}
// st: 저절로 올라설 수 있는 높이, top: 몸 꼭대기 — 벽 윗끝이 st보다 높고 아랫끝이 top보다 낮으면 막힘(고양이는 몸이 낮아 st>top일 수 있음)
function vwHit(x,z,st,top){const a=VW&&VW.get(vkey(Math.floor(x/VC),Math.floor(z/VC)));if(!a)return false;for(let i=0;i<a.length;i+=2)if(a[i]<top&&a[i+1]>st)return true;return false}
function surfBuild(){SURF=new Map();VW=new Map();const objs=[typeof build!=='undefined'?build:null,typeof roofObj!=='undefined'?roofObj:null,typeof extObj!=='undefined'?extObj:null,typeof cadObj!=='undefined'?cadObj:null].filter(o=>o&&o.src);for(const o of globalThis.__SHX||[])if(o&&o.src)objs.push(o);
  const inB=(x,z)=>{for(const b of B){const P=b.poly;if(!P||P.length<3)continue;let c=false;for(let a=0,d=P.length-1;a<P.length;d=a++){const p=P[a],q=P[d];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}if(c)return true}return false};
  for(const o of objs){const a=o.src,bl=(typeof build!=='undefined'&&o===build)||(typeof roofObj!=='undefined'&&o===roofObj);for(let t=0;t+32<a.length;t+=33){const x0=a[t],y0=a[t+1],z0=a[t+2],x1=a[t+11],y1=a[t+12],z1=a[t+13],x2=a[t+22],y2=a[t+23],z2=a[t+24];
    const ux=x1-x0,uy=y1-y0,uz=z1-z0,vx=x2-x0,vy=y2-y0,vz=z2-z0,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz);if(!l)continue;if(Math.abs(ny)/l<.55){if(Math.min(y0,y1,y2)<H((x0+x1+x2)/3,(z0+z1+z2)/3)+14)vwTri(a,t);continue}if(bl&&!WALK&&inB((x0+x1+x2)/3,(z0+z1+z2)/3))continue;
    const T=[x0,y0,z0,x1,y1,z1,x2,y2,z2,1],bx0=Math.floor(Math.min(x0,x1,x2)/BKT),bx1=Math.floor(Math.max(x0,x1,x2)/BKT),bz0=Math.floor(Math.min(z0,z1,z2)/BKT),bz1=Math.floor(Math.max(z0,z1,z2)/BKT);
    if((bx1-bx0+1)*(bz1-bz0+1)>400)continue;for(let bx=bx0;bx<=bx1;bx++)for(let bz=bz0;bz<=bz1;bz++){const K=bx+','+bz;if(!SURF.has(K))SURF.set(K,[]);SURF.get(K).push(T)}}}
  const tr=trunkTris();for(let t=0;t+32<tr.length;t+=33)vwTri(tr,t)}
// (x,z)에서 높이 yMax 이하에 있는 가장 높은 디딤면
function freeSrc(all){trunkTris();for(const o of [typeof ter!=='undefined'?ter:null,typeof forest!=='undefined'?forest:null,typeof contour!=='undefined'?contour:null,typeof steepObj!=='undefined'?steepObj:null])if(o)o.src=undefined;
  if(all)for(const o of [typeof build!=='undefined'?build:null,typeof roofObj!=='undefined'?roofObj:null,typeof extObj!=='undefined'?extObj:null,typeof cadObj!=='undefined'?cadObj:null,...(globalThis.__SHX||[])])if(o)o.src=undefined}
setTimeout(()=>freeSrc(false),8000);
function surfAt(x,z,yMax){if(WALK&&FL&&!NOIN){const o=inSurf(x,z,yMax);if(o!=null)return o}const BW=globalThis.__BW;let h;if(BW){h=BW.top(x,z,yMax)}else{if(!SURF){surfBuild();setTimeout(()=>freeSrc(true),0)}h=H(x,z);const L=SURF.get(Math.floor(x/BKT)+','+Math.floor(z/BKT));
  if(L)for(const T of L){const d=(T[5]-T[8])*(T[0]-T[6])+(T[6]-T[3])*(T[2]-T[8]);if(!d)continue;const a=((T[5]-T[8])*(x-T[6])+(T[6]-T[3])*(z-T[8]))/d,b=((T[8]-T[2])*(x-T[6])+(T[0]-T[6])*(z-T[8]))/d,c=1-a-b;if(a<-1e-4||b<-1e-4||c<-1e-4)continue;const y=a*T[1]+b*T[4]+c*T[7];if(y<=yMax+.002&&y>h)h=y}}
  const gg=G(x,z),i=Math.floor(gg[0]/S),k=Math.floor(gg[1]/S);for(let j=Math.floor((yMax+.002)/S),n=0;n<64;j--,n++){if(eff(i,j,k)!=null){const top=(j+1)*S;if(top<=yMax+.002&&top>h)h=top;break}}
  return h}
function onSurf(x,y,z){const g=surfAt(x,z,y+.02);return y<=g+.02&&y>g-.35}
// 몸이 들어갈 수 없는 곳(건물 안, 블록)
// 걷기에서 계단 옆면·옹벽·담·벤치처럼 '저절로 올라설 수 있는 높이'보다 높은 윗면이 몸 높이 안에 있으면 벽으로 친다(2026-12-02: 구조물 통과 막기)
function lowTop(x,z,yMax){let h=-1e9;const L=SURF.get(Math.floor(x/BKT)+','+Math.floor(z/BKT));if(L)for(const T of L){if(!T[9])continue;const d=(T[5]-T[8])*(T[0]-T[6])+(T[6]-T[3])*(T[2]-T[8]);if(!d)continue;const a=((T[5]-T[8])*(x-T[6])+(T[6]-T[3])*(z-T[8]))/d,b=((T[8]-T[2])*(x-T[6])+(T[0]-T[6])*(z-T[8]))/d,c=1-a-b;if(a<-1e-4||b<-1e-4||c<-1e-4)continue;const y=a*T[1]+b*T[4]+c*T[7];if(y<=yMax+.002&&y>h)h=y}return h}
// 몸 높이 안의 높은 윗면 또는 2.2 m 안의 낮은 구조물 윗면(담·옹벽·계단·벤치·생울타리·차 등 모두. 2.2 m보다 높은 다리·캐노피 밑은 지나감) — 저절로 올라설 수 있는 높이보다 높으면 벽
function tallStep(x,y,z){if(!SURF||FL.fly)return false;const st=y+(BD.step||STEP)+.03,top=y+(BD===BODIES.cat?.42:1.75);if(surfAt(x,z,top)>st)return true;return lowTop(x,z,y+2.2)>st}
// 건물 벽은 몸 둘레보다 15 cm 더 떨어져서 봄(2026-12-07): 건물 두 채·건물 부분 사이 60 cm 안쪽 좁은 틈(자료상 생긴 틈, 캠퍼스에 100곳 넘게 있음)에 고양이가 비집고 들어가 끼이던 것
const ringP=()=>{const d=RAD*.71;return [[0,0],[RAD,0],[-RAD,0],[0,RAD],[0,-RAD],[d,d],[d,-d],[-d,d],[-d,-d]]};
function blocked(x,y,z){const PT=ringP();if(WALK&&FL){const r=inBlocked(x,y,z);if(r!==undefined)return r;if(!FL.ins&&!FL.fly){const st=y+(BD.step||STEP)+.03,top=y+(BD===BODIES.cat?.42:1.75);for(const [ox,oz] of PT)if(tallStep(x+ox,y,z+oz)||vwHit(x+ox,z+oz,st,top))return true}}for(const [dx,dz] of PT){const px=x+dx,pz=z+dz;
    const gg=G(px,pz),gi=Math.floor(gg[0]/S),gk=Math.floor(gg[1]/S);for(const hy of BD.hs){const py=y+hy;if(eff(gi,Math.floor(py/S),gk)!=null)return true;const BW=globalThis.__BW;if(BW){if(BW.solid(px,py,pz))return true}else if(WALK&&solidW(x+dx*(1+.15/RAD),py,z+dz*(1+.15/RAD)))return true;if(WALK)for(const q of globalThis.__SOLIDX||[]){if(py<=q.y0||py>=q.y1)continue;if(q.ux!=null){const dx=px-q.cx,dz=pz-q.cz;if(Math.abs(dx*q.ux+dz*q.uz)<q.hd&&Math.abs(-dx*q.uz+dz*q.ux)<q.hw)return true}else if(px>q.x0&&px<q.x1&&pz>q.z0&&pz<q.z1)return true}}}return false}
let FL=null,WALK=false;const held={};
function slotItem(){return FL&&FL.slots[FL.slot]||{color:'#c0392b'}}
function center(){const r=canvas.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}
function aim(){const [cx,cy]=center();return pickAt(cx,cy,{max:REACH,surf:true})}
function bodyHits(c){if(!FL)return false;const x0=c[0]*S,y0=c[1]*S,z0=c[2]*S,[fx,fz]=G(FL.x,FL.z);return x0<fx+RAD&&x0+S>fx-RAD&&z0<fz+RAD&&z0+S>fz-RAD&&y0<FL.y+1.8&&y0+S>FL.y}
function doBreak(){const p=aim();if(!p||p.hit!=='vox')return;const [i,j,k]=p.cell,u=VOX.get(key(i,j,k)),was=u?u.c:null,c=bcell(i,j,k)?'air':null;if(c===was)return;setCell(i,j,k,c);post({event:'voxel',cells:[[i,j,k,c]],before:[[i,j,k,was]]})}
function doPlace(){const p=aim();if(!p||!p.prev)return;const it=slotItem(),cells=[],before=[];
  if(it.stamp){const [i,j,k]=p.prev;for(const [a,b,d,c] of it.stamp){const q=[i+a,j+b,k+d],h=VOX.get(key(...q));if(h&&h.c===c)continue;if(!setCell(q[0],q[1],q[2],c))break;cells.push([...q,c]);before.push([...q,h?h.c:null])}}
  else{const q=p.prev;if(bodyHits(q)||eff(...q)!=null)return;const u=VOX.get(key(...q));setCell(q[0],q[1],q[2],it.color);cells.push([...q,it.color]);before.push([...q,u?u.c:null])}
  if(cells.length)post({event:'voxel',cells,before})}
function doPick(){const p=aim();if(!p||p.hit!=='vox')return;const c=eff(...p.cell);if(!c)return;FL.slots[FL.slot]={color:c};post({event:'fly',slot:FL.slot,slots:FL.slots.map(s=>s.color?{color:s.color}:{stamp:true,name:s.name})})}
let outline=null,outKey='',aimT=0;
function box(m,x0,y0,z0,x1,y1,z1,rgb){for(const [nx,ny,nz,q] of F){const v=q.map(([a,b,d])=>[a?x1:x0,b?y1:y0,d?z1:z0]);for(const t of [0,1,2,0,2,3])pv(m,v[t][0],v[t][1],v[t][2],nx,ny,nz,rgb)}}
function setOutline(c,rgb){const K=c?c.join()+rgb.join():'';if(K===outKey)return;outKey=K;if(outline){gl.deleteBuffer(outline.buffer);outline=null}if(!c)return;const m=[],e=.012,x0=c[0]*S-e,y0=c[1]*S-e,z0=c[2]*S-e,x1=x0+S+2*e,y1=y0+S+2*e,z1=z0+S+2*e,w=.014;
  for(const [a,b] of [[y0,z0],[y1,z0],[y0,z1],[y1,z1]])box(m,x0,a-w,b-w,x1,a+w,b+w,rgb);for(const [a,b] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]])box(m,a-w,y0,b-w,a+w,y1,b+w,rgb);for(const [a,b] of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]])box(m,a-w,b-w,z0,a+w,b+w,z1,rgb);
  outline=upload(m);outline.__keep=1}
const locked=()=>document.pointerLockElement===canvas||!!globalThis.__FLYTEST; // __FLYTEST: 자동 시험용
let lastSpace=0,hold=null,holdT=0;
function step(now){if(!FL)return;const dt=Math.min(.1,(now-(FL.t||now))/1000);FL.t=now;requestAnimationFrame(step);
  const L=locked()||FL.active,J=L&&FL.joy?FL.joy:[0,0],f=L?((held.w?1:0)-(held.s?1:0))+J[1]:0,sd=L?((held.d?1:0)-(held.a?1:0))+J[0]:0,run=FL.sprint||FL.touchRun||(J[0]||J[1]?Math.hypot(J[0],J[1])>.95:FL.autoRun?!held.shift:(WALK?held.shift:held.control)),sp=FL.fly?(run?21:10.9):(run?BD.run:BD.walk);
  const fx=Math.sin(FL.yaw),fz=-Math.cos(FL.yaw),rx=Math.cos(FL.yaw),rz=Math.sin(FL.yaw);let mx=(fx*f+rx*sd),mz=(fz*f+rz*sd);const ml=Math.hypot(mx,mz);if(ml){mx=mx/ml*sp*dt;mz=mz/ml*sp*dt}
  // 옆으로: 막히면 그 축만 멈춤. 걷는 중엔 STEP 높이까지는 올라섬(계단)
  // 끼임 풀기(2026-12-03): 이미 차·수풀·계단 같은 구조물 안에 들어가 있으면 그 구조물은 무시하고 빠져나가게 하고, 0.4초 넘게 끼어 있으면 그 위로 올려 준다
  // 끼임 풀기(2026-12-05 다시): 구조물 안에 들어가 있으면 충돌을 끄던 방식(그 사이 벽을 통과함)을 버리고, 가장 가까운 빈자리로 살짝 밀어낸다. 주변 2 m에 빈자리가 없으면 0.4초 뒤 그 위로 올림
  if(WALK&&!FL.ins&&!FL.fly&&blocked(FL.x,FL.y,FL.z)){FL.stuckT=(FL.stuckT||0)+dt;let fr=null;
    /* 2026-12-09(사용자 피드백 '치삼이가 계단에 빠져 다 못 올라감'): 계단 디딤판 밑으로 파고들어 끼인 경우, 옆으로 밀기보다 바로 위 디딤판(점프로 닿는 높이)으로 올려 줌 */
    {const up=surfAt(FL.x,FL.z,FL.y+BD.jump*BD.jump/50*.9);if(up>FL.y+.02&&!blocked(FL.x,up,FL.z))fr=[FL.x,up,FL.z]}
    if(!fr)
    for(let r=.1;r<=2.01&&!fr;r+=.1)for(let k=0;k<16;k++){const a=k/16*6.2832+(FL.yaw||0),nx=FL.x+Math.sin(a)*r,nz=FL.z-Math.cos(a)*r;let ny=surfAt(nx,nz,FL.y+(BD.step||STEP));if(ny<FL.y-1)ny=FL.y;if(!blocked(nx,ny,nz)){fr=[nx,ny,nz];break}}
    if(fr){FL.x=fr[0];FL.y=fr[1];FL.z=fr[2];FL.vy=0;FL.stuckT=0}
    else if(FL.stuckT>.4){const up=surfAt(FL.x,FL.z,FL.y+3);if(up>FL.y){FL.y=up;FL.vy=0;FL.cy=null}FL.stuckT=0}}else FL.stuckT=0
  // 한 번에 10 cm 넘게 움직이지 않게 나눠서(얇은 담·옹벽을 건너뛰지 않게, 2026-12-03)
  FL.mx0=FL.x;FL.mz0=FL.z;const nsub=Math.max(1,Math.ceil(Math.hypot(mx,mz)/.1));for(let sub=0;sub<nsub;sub++)for(const [ax,az] of [[mx/nsub,0],[0,mz/nsub]]){if(!ax&&!az)continue;const nx=FL.x+ax,nz=FL.z+az;let ny=FL.y;
    if(!FL.fly){const g=surfAt(nx,nz,FL.y+(globalThis.__BW?1.05:(BD.step||STEP)));if(g>FL.y&&FL.ground)ny=g}
    if(!blocked(nx,ny,nz)){FL.x=nx;FL.z=nz;FL.y=ny}}
  // 자동 뛰어오르기(2026-12-03 사용자: 자꾸 낀다): 걸으려는데 앞이 턱·담·벤치처럼 점프로 넘을 수 있는 높이에 막혀 거의 못 움직이면 저절로 점프
  if(WALK&&!FL.fly&&FL.ground&&ml&&!FL.ins){const moved=((FL.x-FL.mx0)*mx+(FL.z-FL.mz0)*mz)/Math.hypot(mx,mz); /* 가려는 방향으로 나아간 만큼(2026-12-09): 계단 턱에 비스듬히 대면 옆으로 미끄러져 '움직인 것'으로 쳐서 안 뛰던 것 */if(moved<sp*dt*.3){FL.blk=(FL.blk||0)+dt;if(FL.blk>.12&&SURF){/* 2026-12-07: 0.35 m 앞 한 점만 보면 둥근 수풀처럼 옆면이 먼저 닿는 것은 윗면을 못 찾아 못 넘었다 → 0.3~1 m 앞 여러 점의 가장 높은 윗면 *//* 2026-12-09(사용자 피드백 '계단에 빠져 못 올라감'): 가장 높은 곳이 아니라 앞에서 처음 만나는 턱을 봄 — 전에는 1 m 안에 난간·벽 같은 높은 것이 하나라도 있으면 바로 앞 50 cm 계단도 안 뛰었음 */const st0=(BD.step||STEP),jh=BD.jump*BD.jump/50*.9;let top=null;for(const d of [.2,.3,.45,.6,.75,.9,1.05]){const hx=FL.x+mx/ml*d,hz=FL.z+mz/ml*d,t=Math.max(surfAt(hx,hz,FL.y+jh),lowTop(hx,hz,FL.y+jh))-FL.y;if(t>st0){top=t;break}}if(top!=null&&top<jh){FL.vy=BD.jump;FL.blk=0}}}else FL.blk=0}
  const g=surfAt(FL.x,FL.z,FL.y+.05);
  if(FL.fly){const v=L?((held[' ']?1:0)-(held.shift?1:0)):0;const ny=FL.y+v*8*dt;if(!blocked(FL.x,Math.max(ny,g),FL.z))FL.y=Math.max(ny,g);if(FL.y<=g+.001&&held.shift)FL.fly=false;FL.vy=0;FL.ground=FL.y<=g+.001}
  else{if(FL.y>g+.001||FL.vy>0){FL.vy-=25*dt;const ny=FL.y+FL.vy*dt;if(FL.vy>0&&blocked(FL.x,ny,FL.z))FL.vy=0;else FL.y=ny;if(FL.y<=g){FL.y=g;FL.vy=0}}else{FL.y=g;FL.vy=0}FL.ground=FL.y<=g+.001}
  // 점프(2026-12-09): 달리면 비탈·턱에서 잠깐씩 떠서(약 4번에 1번) 그 순간 누른 점프가 무시됐다 → 땅에서 떨어진 지 0.15초 안이면 뛰고, 내려앉기 직전에 누른 것도 0.15초 동안 기억했다가 닿자마자 뜀
  if(FL.ground)FL.gT=now;if(FL.jq){if(FL.fly||now-FL.jq>150)FL.jq=0;else if(FL.vy<=0&&now-(FL.gT??-1e9)<150){FL.vy=BD.jump;FL.jq=0;FL.gT=-1e9}}
  if(FL.y<-200){FL.y=H(FL.x,FL.z);FL.vy=0}
  if(!WALK&&(!FL.nb||now-FL.nb>700)){FL.nb=now;nearBuildings(FL.x,FL.z,40)}
  if(WALK&&(!FL.pt||now-FL.pt>50)){FL.pt=now; /* 50ms(2026-12-09: 150 → 50, 츄르 대작전이 먹은 시각을 0.01초까지 재서) */post({event:'fly',pos:[+FL.x.toFixed(2),+FL.y.toFixed(2),+FL.z.toFixed(2)],yaw:+FL.yaw.toFixed(3)})}
  if(WALK)inUpdate();
  if(TP&&!FL.ins){FL.pitch=Math.max(-1.2,Math.min(.45,FL.pitch));catPose(dt,ml);thirdCam()}else{camera.mode='walk';camera.pos=[FL.x,0,FL.z];camera.yaw=FL.yaw;camera.pitch=FL.pitch;globalThis.__FLY.y=FL.y+EYE}
  // 턱·연석을 오르내릴 때 화면이 덜컥이지 않게 눈높이를 부드럽게 따라감(크게 바뀌면 바로)
  {const ty=globalThis.__FLY.y;if(FL.cy==null||Math.abs(ty-FL.cy)>1.5||FL.fly)FL.cy=ty;else FL.cy+=(ty-FL.cy)*Math.min(1,dt*9);globalThis.__FLY.y=FL.cy}
  if(hold&&now-holdT>220){holdT=now;hold==='break'?doBreak():doPlace()}
  if(!WALK&&now-aimT>60){aimT=now;const p=L?aim():null;if(p&&p.hit==='vox')setOutline(p.cell,[.1,.12,.14]);else if(p&&p.prev)setOutline(p.prev,[.95,.95,.95]);else setOutline(null)}}
// 키 이름(2026-12-09): e.key 대신 자판 위치(e.code)로. 한글 입력 상태면 W가 'ㅈ', 한/영 전환에 쓰이는 Shift+Space는 'Process'로 와서
// 달리면서(Shift) 점프(Space)가 안 되고 WASD도 안 먹었다. 위치로 보면 입력기 상태와 상관없이 같은 키
const KEYC={Space:' ',ShiftLeft:'shift',ShiftRight:'shift',ControlLeft:'control',ControlRight:'control'};
const keyOf=e=>KEYC[e.code]||(/^Key[A-Z]$/.test(e.code)?e.code.slice(3).toLowerCase():/^Digit[0-9]$/.test(e.code)?e.code.slice(5):String(e.key||'').toLowerCase());
addEventListener('keydown',e=>{if(!FL||!(locked()||FL.active))return;const k=keyOf(e);e.preventDefault();e.stopImmediatePropagation();
  if(k===' '&&!e.repeat){const now=performance.now();if(now-lastSpace<300&&!WALK){FL.fly=!FL.fly;FL.vy=0;post({event:'fly',flying:FL.fly})}else if(!FL.fly)FL.jq=now;lastSpace=now}
  // 달리기: W를 빠르게 두 번(마인크래프트처럼). 걷기 모드는 Shift도. Ctrl+W는 브라우저가 창을 닫아 버려서 쓰지 않게 한다
  if(k==='w'&&!e.repeat){const now=e.timeStamp;if(now-(FL.lastW||-1e9)<350)FL.sprint=true;FL.lastW=now}
  if(FL.ins&&(k==='r'||k==='f')&&!e.repeat)inFloor(k==='r'?1:-1);
  if(k==='v'&&!e.repeat&&BD===BODIES.cat){TP=!TP;post({event:'fly',view:TP?'third':'first'})}
  if(/^[1-9]$/.test(k)&&!WALK){FL.slot=+k-1;post({event:'fly',slot:FL.slot})}
  if(k==='e'&&!WALK){document.exitPointerLock();post({event:'fly',menu:'palette'})}
  held[k]=true},true);
addEventListener('keyup',e=>{if(!FL)return;const ku=keyOf(e);held[ku]=false;if(ku==='w')FL.sprint=false;if(locked()){e.stopImmediatePropagation()}},true);
addEventListener('blur',()=>{for(const k in held)held[k]=false;if(FL)FL.sprint=false});
for(const t of ['pointerdown','pointerup','pointermove','click','dblclick'])canvas.addEventListener(t,e=>{if(!FL)return;e.stopImmediatePropagation();e.preventDefault();
  if(t==='pointerdown'){try{window.focus()}catch(_){}if(!locked()&&(!FL.active||e.pointerType==='mouse')&&e.pointerType!=='touch'&&e.pointerType!=='pen'){try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(_){}return}if(WALK)return;if(e.button===0){doBreak();hold='break';holdT=performance.now()}else if(e.button===2){doPlace();hold='place';holdT=performance.now()}else if(e.button===1)doPick()}
  if(t==='pointerup')hold=null},true);
// 화면을 누르면 '들어가 있음'. 마우스 잠금이 막혀도 키보드로 움직이고, 마우스는 끌어서 둘러볼 수 있게
canvas.addEventListener('pointerdown',()=>{if(FL&&!FL.active){FL.active=true;post({event:'fly',locked:true})}},true);
let drag=null;canvas.addEventListener('pointermove',e=>{if(!FL||locked())return;if(e.buttons&1){if(drag){FL.yaw+=(e.clientX-drag[0])*.004;FL.pitch=Math.max(-1.55,Math.min(1.55,FL.pitch-(e.clientY-drag[1])*.004))}drag=[e.clientX,e.clientY]}else drag=null},true);
canvas.addEventListener('mousemove',e=>{if(!FL||!locked())return;FL.yaw+=e.movementX*.0024;FL.pitch=Math.max(-1.55,Math.min(1.55,FL.pitch-e.movementY*.0024))},true);
canvas.addEventListener('wheel',e=>{if(!FL||!locked()||WALK)return;e.preventDefault();e.stopImmediatePropagation();FL.slot=(FL.slot+(e.deltaY>0?1:-1)+FL.slots.length)%FL.slots.length;post({event:'fly',slot:FL.slot})},{capture:true,passive:false});
document.addEventListener('pointerlockchange',()=>{if(!FL)return;for(const k in held)held[k]=false;hold=null;if(!locked()){FL.active=false;setOutline(null)}post({event:'fly',locked:locked()||FL.active})});
addEventListener('keydown',e=>{if(FL&&e.key==='Escape'&&FL.active&&!locked()){FL.active=false;for(const k in held)held[k]=false;setOutline(null);post({event:'fly',locked:false})}},true);
function spawn(o){let x=+o.x,z=+o.z,b=null;if(!(isFinite(x)&&isFinite(z))){b=CUKPICK.findB(o.building||'니콜스관');x=b?b.cx:0;z=b?b.cz:0}
  // 탁 트인 곳 찾기: 반지름 3m 안에 벽·블록이 없고, 머리 위가 비어 있고, 평평한 곳
  const open=(px,pz)=>{const g=surfAt(px,pz,H(px,pz)+.2);if(surfAt(px,pz,g+30)>g+.6)return false;for(let a=0;a<8;a++){const qx=px+Math.cos(a*.785)*3,qz=pz+Math.sin(a*.785)*3;if(blocked(qx,g,qz)||Math.abs(surfAt(qx,qz,g+.6)-g)>.6)return false}return !blocked(px,g,pz)};
  // 자리를 직접 준 경우(x, z)엔 그 자리부터, 건물로 준 경우엔 건물에서 16m 떨어진 곳부터 찾는다
  let fx=x,fz=z;search:for(let r=b?16:0;r<160;r+=b?2:1)for(let a=0;a<16;a++){const px=x+Math.cos(a*.3927)*r,pz=z+Math.sin(a*.3927)*r;if(open(px,pz)){fx=px;fz=pz;break search}}
  const yaw=b?Math.atan2(b.cx-fx,-(b.cz-fz)):0;return [fx,fz,yaw]}
// 1인칭일 땐 지도 화면의 버튼·작은 지도·속도 막대를 숨긴다(건물 이름표만 남김)
let HID=[];const cst=document.createElement('style');cst.textContent='body.cukfly #wspd,body.cukfly #mode,body.cukfly #intro,body.cukfly #vjoy{display:none!important}html:has(body.cukfly),body.cukfly{overscroll-behavior:none}body.cukfly{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}body.cukfly #cukcredit{left:50%!important;right:auto!important;bottom:4px!important;transform:translateX(-50%);font-size:10px!important;padding:2px 7px!important;opacity:.8;white-space:normal;text-align:center;width:max-content!important;max-width:calc(100% - 16px)!important}' /* #vjoy: 예전 지상 시점의 터치 조이스틱(겹쳐 보였음) */;document.head.appendChild(cst);
function chrome(hide){document.body.classList.toggle('cukfly',hide);if(hide){HID=[];for(const el of document.body.querySelectorAll('*')){if(el===canvas||el.contains(canvas)||el.closest('#pins,#kpins,#cukcredit')||HID.some(h=>h[0].contains(el)))continue;const cs=getComputedStyle(el);if((cs.position==='absolute'||cs.position==='fixed')&&cs.display!=='none'){HID.push([el,el.style.display]);el.style.display='none'}}}else{for(const [el,d] of HID)el.style.display=d;HID=[]}}
// ---- 3인칭(고양이 몸): 뒤에서 따라가는 카메라 + 블록 치삼이(걷기·달리기·점프 동작). V로 1인칭과 바꿈
let TP=false,catObj=null;
function thirdCam(){const hx=FL.x,hy=FL.y+.58,hz=FL.z,cp=Math.cos(FL.pitch),dx=Math.sin(FL.yaw)*cp,dy=Math.sin(FL.pitch),dz=-Math.cos(FL.yaw)*cp;let t=.08,lift=0;
  // 건물·블록에 닿기 전까지만 물러나고, 땅(언덕·턱)에 묻히면 카메라를 그만큼 올린다
  const hit=(x,y,z)=>(WALK&&(solidW(x,y,z)||vwHit(x,z,y-.12,y+.12)))||eff(...(g=>[Math.floor(g[0]/S),Math.floor(y/S),Math.floor(g[1]/S)])(G(x,z)))!=null;
  for(;t<1.9;t+=.08){const x=hx-dx*t,z=hz-dz*t,y=hy-dy*t+lift;if(hit(x,y,z)){t=Math.max(.08,t-.18);break}const g=Math.max(H(x,z),surfAt(x,z,y+1.5));if(g>y-.15)lift+=g-(y-.15)}
  if(lift>2.5)lift=2.5;camera.mode='walk';camera.pos=[hx-dx*t,0,hz-dz*t];camera.yaw=FL.yaw;camera.pitch=FL.pitch-(lift>.05?Math.atan2(lift,Math.max(t,.3))*.6:0);globalThis.__FLY.y=hy-dy*t+lift;FL.camT=t}
const CC={base:[.95,.7,.33],str:[.85,.52,.22],cream:[1,.94,.82],dark:[.12,.1,.09],pink:[1,.6,.7]};
function catPose(dt,moving){const sp=Math.hypot(FL.x-(FL.px??FL.x),FL.z-(FL.pz??FL.z))/Math.max(dt,1e-3);FL.px=FL.x;FL.pz=FL.z;
  if(moving&&sp>.3){const a=Math.atan2(FL.x-(FL.qx??FL.x),-(FL.z-(FL.qz??FL.z)));if(isFinite(a)&&(FL.x!==FL.qx||FL.z!==FL.qz)){let d=a-(FL.hd??a);d=Math.atan2(Math.sin(d),Math.cos(d));FL.hd=(FL.hd??a)+d*Math.min(1,dt*12)}}
  FL.qx=FL.x;FL.qz=FL.z;if(FL.hd==null)FL.hd=FL.yaw;
  FL.ph=(FL.ph||0)+Math.min(sp,8)*dt*7;FL.mv=(FL.mv||0)+((sp>.3?1:0)-(FL.mv||0))*Math.min(1,dt*8);FL.tt=(FL.tt||0)+dt;
  const m=[],h=FL.hd,fx=Math.sin(h),fz=-Math.cos(h),rx=Math.cos(h),rz=Math.sin(h),air=!FL.ground,bob=FL.mv*Math.abs(Math.sin(FL.ph))*.02;
  const W=(lx,ly,lz)=>[FL.x+rx*lx+fx*lz,FL.y+ly,FL.z+rz*lx+fz*lz];
  // 상자: 고양이 기준(x 오른쪽, y 위, z 앞). piv=[y,z,각]이면 그 점을 축으로 앞뒤로 돌림
  const bx=(x0,x1,y0,y1,z0,z1,c,piv)=>{const P=(x,y,z)=>{if(piv){const [py,pz,a]=piv,cy=y-py,cz=z-pz,co=Math.cos(a),si=Math.sin(a);y=py+cy*co-cz*si;z=pz+cy*si+cz*co}return [x,y,z]};
    for(const [nx,ny,nz,q] of F){const v=q.map(([a,b,d])=>P(a?x1:x0,b?y1:y0,d?z1:z0)),n0=P(nx,ny,nz),o=P(0,0,0),n=[n0[0]-o[0],n0[1]-o[1],n0[2]-o[2]];
      const wn=[rx*n[0]+fx*n[2],n[1],rz*n[0]+fz*n[2]];for(const t of [0,1,2,0,2,3]){const w=W(...v[t]);m.push(w[0],w[1],w[2],wn[0],wn[1],wn[2],c[0],c[1],c[2],0,0)}}};
  const sw=a=>air?a:Math.sin(FL.ph+a)*.7*FL.mv,b=.13+bob,lean=air?(FL.vy>0?-.25:.15):0;
  // 다리(대각선끼리 같이)
  bx(.04,.1,0,b+.02,.11,.17,CC.cream,[b,.14,air?.9:sw(0)]);bx(-.1,-.04,0,b+.02,.11,.17,CC.cream,[b,.14,air?.9:sw(Math.PI)]);
  bx(.04,.1,0,b+.02,-.17,-.11,CC.base,[b,-.14,air?-.9:sw(Math.PI)]);bx(-.1,-.04,0,b+.02,-.17,-.11,CC.base,[b,-.14,air?-.9:sw(0)]);
  // 몸(줄무늬), 배
  for(let k=0;k<4;k++)bx(-.11,.11,b+.04,b+.21,-.22+k*.11,-.11+k*.11,k%2?CC.str:CC.base,[b+.12,0,lean]);
  bx(-.1,.1,b+.02,b+.05,-.2,.2,CC.cream,[b+.12,0,lean]);
  // 머리·귀·주둥이·눈·코
  const hp=[b+.12,0,lean];bx(-.11,.11,b+.12,b+.32,.18,.38,CC.base,hp);bx(-.06,.06,b+.13,b+.2,.38,.43,CC.cream,hp);bx(-.02,.02,b+.19,b+.22,.43,.44,CC.pink,hp);
  bx(.04,.08,b+.23,b+.27,.38,.39,CC.dark,hp);bx(-.08,-.04,b+.23,b+.27,.38,.39,CC.dark,hp);
  bx(.04,.1,b+.32,b+.39,.26,.31,CC.str,hp);bx(-.1,-.04,b+.32,b+.39,.26,.31,CC.str,hp);
  // 꼬리: 위로 들고 살랑
  const ta=-.9+Math.sin(FL.tt*3)*.18-FL.mv*.3;bx(-.025,.025,b+.17,b+.22,-.5,-.21,CC.str,[b+.2,-.21,ta]);
  if(!catObj)catObj={buffer:gl.createBuffer(),n:0,__keep:1};gl.bindBuffer(gl.ARRAY_BUFFER,catObj.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m),gl.DYNAMIC_DRAW);catObj.n=m.length/11}
// ---- 건물 출입구 = 투명 유리문(2026-12-02): 걷기 모드에서 도면이 있는 건물은 출입구로만 들어가고 나온다(스페이스 없이 걸어서).
// 안에서는 그 층 도면의 걸을 수 있는 곳(pmask)만 다니고, 계단 근처에서 R(위층)·F(아래층). 안에 있는 동안은 1인칭 + 그 건물 실내 표시.
let GDOORS=null,doorObj=null,NOIN=false;const inP2=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])c=!c}return c};
function inBuild(){if(GDOORS||typeof IB==='undefined')return;if(!IB.length||IB.some(ib=>ib.ents&&ib.ents.length&&!ib.rt)){if(typeof iwPrepare==='function')iwPrepare();return}GDOORS=[];const m=[],fr=[.17,.19,.21],gl2=[.62,.78,.86];
  for(const ib of IB){const rt=ib.rt,b=ib.bv;if(!rt||!b||!b.poly)continue;for(const a of rt.att){const n=[a.n.x,a.n.z],p=a.p,dx=p[0]-n[0],dz=p[1]-n[1],L=Math.hypot(dx,dz);if(L<.3)continue;const ux=dx/L,uz=dz/L,fy=rt.floors[a.fi].y;
    // 바깥 → 안 선이 외벽을 지나는 곳
    let tc=null;const P=b.poly;for(let i=0;i<P.length;i++){const q0=P[i],q1=P[(i+1)%P.length],ex=q1[0]-q0[0],ez=q1[1]-q0[1],den=ux*ez-uz*ex;if(Math.abs(den)<1e-6)continue;const t=((q0[0]-n[0])*ez-(q0[1]-n[1])*ex)/den,u=((q0[0]-n[0])*uz-(q0[1]-n[1])*ux)/den;if(t>=-2&&t<=L+2&&u>=0&&u<=1&&(tc==null||t<tc))tc=t}
    if(tc==null)tc=Math.min(L,1.5);NOIN=true;const hn=surfAt(n[0],n[1],fy+3);NOIN=false;
    const D={ib,fi:a.fi,y:fy,n,ux,uz,L:Math.max(L,tc+1.5),tc,hn,b};GDOORS.push(D);
    // 문틀(짙은 금속) + 양쪽 유리 띠 — 벽을 지나는 자리
    const c=[n[0]+ux*tc,n[1]+uz*tc],sx=-uz,sz=ux,W2=1.05,y0=fy,y1=fy+2.4;const post=(o,w,col)=>{const a0=[c[0]+sx*(o-w),c[1]+sz*(o-w)],a1=[c[0]+sx*(o+w),c[1]+sz*(o+w)];for(const e of [-.09,.09]){const A=[a0[0]-ux*e,a0[1]-uz*e],B2=[a1[0]-ux*e,a1[1]-uz*e];quad(m,[A[0],y0,A[1]],[B2[0],y0,B2[1]],[B2[0],y1,B2[1]],[A[0],y1,A[1]],col);quad(m,[B2[0],y0,B2[1]],[A[0],y0,A[1]],[A[0],y1,A[1]],[B2[0],y1,B2[1]],col)}};
    post(-W2,.07,fr);post(W2,.07,fr);post(-W2+.25,.15,gl2);post(W2-.25,.15,gl2);
    for(const e of [-.1,.1]){const A=[c[0]-sx*W2-ux*e,c[1]-sz*W2-uz*e],B2=[c[0]+sx*W2-ux*e,c[1]+sz*W2-uz*e];quad(m,[A[0],y1,A[1]],[B2[0],y1,B2[1]],[B2[0],y1+.18,B2[1]],[A[0],y1+.18,A[1]],fr);quad(m,[B2[0],y1,B2[1]],[A[0],y1,A[1]],[A[0],y1+.18,A[1]],[B2[0],y1+.18,B2[1]],fr)}}}
  if(m.length){doorObj=upload(m);doorObj.__keep=1}}
function inDoor(x,z){if(!GDOORS)return null;for(const D of GDOORS){const dx=x-D.n[0],dz=z-D.n[1],t=dx*D.ux+dz*D.uz;if(t<-1.5||t>D.L)continue;if(Math.abs(-dx*D.uz+dz*D.ux)<=1.0)return {D,t}}return null}
const rampY=(D,t)=>t>=D.tc?D.y:D.hn+(D.y-D.hn)*Math.max(0,t)/Math.max(.5,D.tc);
function inWalk(x,z){const I=FL.ins,rt=I.ib.rt;return iwPM(rt,I.fi,x,z)}
function inSurf(x,z,yMax){if(!GDOORS)return null;const I=FL.ins;if(I&&inP2(x,z,I.b.poly)){const dd=inDoor(x,z);return dd&&dd.D.ib===I.ib&&dd.t<dd.D.tc?rampY(dd.D,dd.t):I.y}
  const dd=inDoor(x,z);if(dd){const y=rampY(dd.D,dd.t);if(y<=yMax+1.2&&y>yMax-4)return y}return null}
function inBlocked(x,y,z){if(!GDOORS)return undefined;const I=FL.ins,dd=inDoor(x,z);
  if(I){if(dd&&dd.D.ib===I.ib)return false;if(!inP2(x,z,I.b.poly))return true;for(const [ox,oz] of [[0,0],[RAD,0],[-RAD,0],[0,RAD],[0,-RAD]])if(!inWalk(x+ox,z+oz))return true;return false}
  if(dd&&Math.abs(y-rampY(dd.D,dd.t))<1.5)return false;return undefined}
let inHint=null;
function inUpdate(){inBuild();if(!GDOORS)return;const I=FL.ins;
  if(!I){const dd=inDoor(FL.x,FL.z);if(dd&&inP2(FL.x,FL.z,dd.D.b.poly)&&dd.t>=dd.D.tc-.05){FL.ins={ib:dd.D.ib,fi:dd.D.fi,y:dd.D.y,b:dd.D.b};globalThis.__FLYIN=dd.D.b;post({event:'fly',inside:dd.D.b.name,floor:dd.D.ib.d.floors[dd.D.fi].id})}}
  else if(!inP2(FL.x,FL.z,I.b.poly)){FL.ins=null;globalThis.__FLYIN=null;post({event:'fly',inside:null})}
  // 계단 안내
  let txt='';if(FL.ins){const L=inLinks();if(L[1])txt+=`R ↑ ${L[1].id}  `;if(L[-1])txt+=`F ↓ ${L[-1].id}`}
  if(!inHint){inHint=document.createElement('div');inHint.style.cssText='position:fixed;left:50%;bottom:64px;transform:translateX(-50%);background:#1f3b2ce6;color:#fff;border-radius:10px;padding:7px 14px;font:700 13px system-ui,sans-serif;z-index:40;pointer-events:none;display:none';document.body.appendChild(inHint)}
  if(inHint._t!==txt){inHint._t=txt;inHint.textContent=txt;inHint.style.display=txt?'block':'none'}}
function inLinks(){const I=FL.ins,ib=I.ib,rt=ib.rt,out={};for(const x of ib.d.xlinks||[])for(const [fa,na,fb,nb] of [[x.fa,x.na,x.fb,x.nb],[x.fb,x.nb,x.fa,x.na]]){if(fa!==I.fi)continue;const p=rt.NP[rt.OFF[fa]+na],d=Math.hypot(p[0]-FL.x,p[1]-FL.z);if(d>2.6)continue;const k=fb>fa?1:-1;if(!out[k]||d<out[k].d)out[k]={d,fi:fb,p:rt.NP[rt.OFF[fb]+nb],id:ib.d.floors[fb].id}}return out}
function inFloor(dir){const L=inLinks()[dir];if(!L)return;const I=FL.ins,fp=typeof iwFix==='function'?iwFix(I.ib,L.fi,L.p):L.p;I.fi=L.fi;I.y=I.ib.rt.floors[L.fi].y;FL.x=fp[0];FL.z=fp[1];FL.y=I.y;FL.vy=0;FL.cy=null;post({event:'fly',inside:I.b.name,floor:L.id})}
// ---- 터치(패드·폰, 2026-12-04, 12-05 다듬음): 화면을 누르지 않아도 바로 걷기.
// 왼쪽 아래 고정 조이스틱으로 걷고(끝까지 밀면 달리기), 나머지 화면을 끌면 둘러보기 — 두 손가락을 동시에 쓸 수 있다.
// 오른쪽 아래: 점프·시점·멈춤(Ⅱ) 버튼
let TUI=null;const isTouch=()=>matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
function touchUI(on){if(!on){if(TUI){TUI.remove();TUI=null}return}if(TUI||!isTouch())return;
  TUI=document.createElement('div');TUI.style.cssText='position:fixed;inset:0;z-index:50;font-family:system-ui,sans-serif;pointer-events:none';
  // 휴대폰(짧은 변 500px 미만)은 조금 작게
  const SM=Math.min(innerWidth,innerHeight)<500,BS=SM?116:140,KS=SM?44:52,ZN=SM?210:270,KO=(BS-KS)/2,JR=SM?48:58,KT=SM?38:46;
  // 조이스틱은 왼쪽 아래 제자리에 고정. 그 둘레(260px)만 걷기, 나머지 화면은 모두 둘러보기
  TUI.innerHTML='<div data-r style="position:absolute;inset:0;pointer-events:auto;touch-action:none"></div>'+
   '<div data-l style="position:absolute;left:0;bottom:0;width:'+ZN+'px;height:'+ZN+'px;pointer-events:auto;touch-action:none"></div>'+
   '<div data-base style="position:absolute;left:'+ZN/2+'px;bottom:'+ZN/2+'px;width:'+BS+'px;height:'+BS+'px;margin:0 0 -'+BS/2+'px -'+BS/2+'px;border-radius:50%;background:rgba(255,255,255,.16);border:2px solid rgba(255,255,255,.55);pointer-events:none;opacity:.6;transition:opacity .15s">'+
   '<div data-k style="position:absolute;left:'+KO+'px;top:'+KO+'px;width:'+KS+'px;height:'+KS+'px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 2px 10px rgba(0,0,0,.35)"></div></div>'+
   '<div data-tip style="position:absolute;left:24px;bottom:'+(ZN+16)+'px;color:#fff;font-size:12.5px;font-weight:700;text-shadow:0 1px 3px #000a;pointer-events:none">조이스틱으로 걷고 · 화면을 끌어 둘러보기</div>'+
   '<div style="position:absolute;right:'+(SM?14:22)+'px;bottom:'+(SM?28:40)+'px;display:flex;flex-direction:column;gap:'+(SM?10:12)+'px;align-items:center;pointer-events:none">'+
   [['menu',SM?44:52,14,'Ⅱ','잠깐 멈춤·메뉴'],['view',SM?48:56,12.5,'시점','시점 바꾸기'],['jump',SM?72:84,16,'점프','점프']].map(([k,w,f,t,a])=>'<button data-b="'+k+'" aria-label="'+a+'" style="width:'+w+'px;height:'+w+'px;font-size:'+f+'px">'+t+'</button>').join('')+'</div>';
  for(const b of TUI.querySelectorAll('button'))b.style.cssText+=';border-radius:50%;border:2px solid rgba(255,255,255,.7);background:rgba(15,26,20,.62);color:#fff;font-weight:800;padding:0;white-space:nowrap;pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent';
  document.body.appendChild(TUI);
  const Lz=TUI.querySelector('[data-l]'),Rz=TUI.querySelector('[data-r]'),base=TUI.querySelector('[data-base]'),Kn=TUI.querySelector('[data-k]'),tip=TUI.querySelector('[data-tip]');
  try{if(window.top!==window)tip.style.display='none'}catch(_){tip.style.display='none'} // 다른 페이지에 끼워 쓸 땐 그 페이지가 안내함
  const wake=()=>{if(FL&&!FL.active){FL.active=true;post({event:'fly',locked:true})}};
  // 걷기: 고정된 조이스틱 중심 기준(끝까지 밀면 달리기)
  let jid=null;const ctr=()=>{const r=base.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
  const knob=(dx,dy)=>{Kn.style.left=(KO+dx*KT)+'px';Kn.style.top=(KO+dy*KT)+'px'};
  const jmove=e=>{const c=ctr();let dx=(e.clientX-c[0])/JR,dy=(e.clientY-c[1])/JR;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}if(FL)FL.joy=[dx,-dy];knob(dx,dy)};
  Lz.addEventListener('pointerdown',e=>{if(jid!==null)return;e.preventDefault();jid=e.pointerId;try{Lz.setPointerCapture(jid)}catch(_){}base.style.opacity='1';tip.style.display='none';wake();jmove(e)});
  Lz.addEventListener('pointermove',e=>{if(e.pointerId!==jid)return;e.preventDefault();jmove(e)});
  const jend=e=>{if(e.pointerId!==jid)return;jid=null;if(FL)FL.joy=null;knob(0,0);base.style.opacity='.6'};Lz.addEventListener('pointerup',jend);Lz.addEventListener('pointercancel',jend);
  // 다른 앱으로 넘어갔다 오면 손가락을 뗀 소식이 안 올 수 있음 → 조이스틱이 눌린 채 굳거나(저절로 걸음) 다시 안 눌리던 것 막기
  const vreset=()=>{if(!document.hidden||!TUI)return;jid=null;if(FL)FL.joy=null;knob(0,0);base.style.opacity='.6';looks.clear()};document.addEventListener('visibilitychange',vreset);
  // 둘러보기: 손가락마다 따로(걷는 손가락과 동시에)
  const looks=new Map();
  Rz.addEventListener('pointerdown',e=>{e.preventDefault();try{Rz.setPointerCapture(e.pointerId)}catch(_){}looks.set(e.pointerId,[e.clientX,e.clientY]);tip.style.display='none';wake()});
  Rz.addEventListener('pointermove',e=>{const q=looks.get(e.pointerId);if(!q||!FL)return;e.preventDefault();const sx=e.clientX-q[0],sy=e.clientY-q[1];looks.set(e.pointerId,[e.clientX,e.clientY]);
    const k=.0065;FL.yaw+=sx*k;FL.pitch=Math.max(TP?-1.2:-1.55,Math.min(TP?.45:1.55,FL.pitch-sy*k))});
  const lend=e=>looks.delete(e.pointerId);Rz.addEventListener('pointerup',lend);Rz.addEventListener('pointercancel',lend);
  const btn=(k,f)=>TUI.querySelector('[data-b='+k+']').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f()});
  btn('jump',()=>{wake();if(FL&&!FL.fly)FL.jq=performance.now()});
  btn('view',()=>{if(FL&&BD===BODIES.cat){TP=!TP;post({event:'fly',view:TP?'third':'first'})}});
  btn('menu',()=>{if(FL){FL.active=false;FL.joy=null;post({event:'fly',locked:false})}})}
const STAMPS=new Map();
function voxelStamp(o){o=o||{};const id=String(o.id||'s'+STAMPS.size);voxelUnstamp(id);const x=+o.x,z=+o.z;if(!isFinite(x)||!isFinite(z))throw new Error('위치(x, z)를 알려 주세요.');
  const y=isFinite(+o.y)?+o.y:surfAt(x,z,H(x,z)+(+o.above||3)),g=G(x,z),i0=Math.floor(g[0]/S),j0=Math.floor((y+.001)/S),k0=Math.floor(g[1]/S),put=[];
  // 방향(0~3): 90도씩 돌림
  const r=(o.rot|0)&3;for(const q of o.cells||[]){if(!Array.isArray(q)||!okC(q[3])||q[3]==='air'||!q[3])continue;let a=q[0]|0,c=q[2]|0;for(let t=0;t<r;t++){const tmp=a;a=-c;c=tmp}const cell=[i0+a,j0+(q[1]|0),k0+c];if(VOX.has(key(...cell)))continue;setCell(cell[0],cell[1],cell[2],q[3]);put.push(cell)}
  STAMPS.set(id,put);return {id,count:put.length,y}}
function voxelUnstamp(id){const put=STAMPS.get(String(id));if(!put)return false;for(const c of put)setCell(c[0],c[1],c[2],null);STAMPS.delete(String(id));return true}
function voxelFly(o){o=o||{};if(o.activate&&FL){try{window.focus()}catch(_){}FL.active=true;post({event:'fly',locked:true});return {on:true,locked:true}}
  if(o.unlock&&FL){FL.active=false;FL.joy=null;for(const k in held)held[k]=false;if(locked())document.exitPointerLock();return {on:true,locked:false}}
  if(o.on===false){if(FL){touchUI(false);FL=null;chrome(false);globalThis.__FLY=null;if(locked())document.exitPointerLock();setOutline(null);const ob=document.getElementById('orbitBtn');if(ob)ob.click()}return {on:false}}
  if(o.view)TP=o.view==='third'&&(BD===BODIES.cat||o.body==='cat');
  if(o.on&&!FL){WALK=!!o.walk;BD=BODIES[o.body]||BODIES.person;EYE=BD.eye;RAD=BD.rad;if(!WALK){bvAll();loadDoors();let bx=+o.x,bz=+o.z;if(!(isFinite(bx)&&isFinite(bz))){const b=CUKPICK.findB(o.building||'니콜스관');bx=b?b.cx:0;bz=b?b.cz:0}nearBuildings(bx,bz,30)}const [x,z,yw]=spawn(o);chrome(true);FL={x,z,y:surfAt(x,z,H(x,z)+.1),vy:0,yaw:isFinite(+o.yaw)?+o.yaw:yw,pitch:-.15,fly:false,ground:true,slot:0,slots:[{color:'#c0392b'}],t:0};globalThis.__FLY={y:FL.y+EYE};MODE.tool=null;FL.active=true;setTimeout(()=>post({event:'fly',locked:true}),0);touchUI(true);if(ghost){gl.deleteBuffer(ghost.buffer);ghost=null}requestAnimationFrame(step)}
  // 늘 달리기(2026-12-09 츄르 대작전): Shift를 누른 채 Space가 안 먹는 키보드·입력기(Shift+Space 한/영 전환, 키 세 개 동시 입력 한계)가 있어
  // 달리면서 점프하려면 Shift를 뗐다 다시 눌러야 했다 → 기본이 달리기, Shift를 누르면 천천히 걷기. 조이스틱은 그대로(끝까지 밀면 달리기)
  if(FL&&o.autoRun!=null)FL.autoRun=!!o.autoRun;
  if(FL&&o.slots)FL.slots=o.slots.map(s=>s.stamp?{stamp:s.stamp.filter(q=>Array.isArray(q)&&q.length>=4&&okC(q[3])).slice(0,4000),name:s.name}:{color:okC(s.color)?s.color:'#c0392b'});
  if(FL&&isFinite(+o.slot))FL.slot=Math.max(0,Math.min(FL.slots.length-1,+o.slot|0));
  if(FL&&isFinite(+o.x)&&isFinite(+o.z)&&o.teleport){FL.x=+o.x;FL.z=+o.z;FL.y=surfAt(FL.x,FL.z,H(FL.x,FL.z)+.1);for(const up of [3,8,20])if(blocked(FL.x,FL.y,FL.z))FL.y=surfAt(FL.x,FL.z,FL.y+up); /* 계단·턱 아래로 떨어지지 않게 그 위로 */FL.vy=0;if(isFinite(+o.yaw))FL.yaw=+o.yaw;FL.pitch=-.05}
  return FL?{on:true,view:TP?'third':'first',x:FL.x,y:FL.y,z:FL.z,slot:FL.slot,flying:FL.fly,locked:locked()||!!FL.active}:{on:false}}

function voxelApply(cells){let n=0;for(const q of cells||[]){if(!Array.isArray(q)||!okC(q[3]))continue;const [i,j,k]=q.map(v=>v|0);if(setCell(i,j,k,q[3]))n++}return {count:VOX.size,applied:n}}
function voxelReset(cells){for(const C of CHUNK.keys())DIRTY.add(C);VOX.clear();CHUNK.clear();return voxelApply(cells)}
function voxelInfo(){return {count:VOX.size,size:S,max:MAX}}
Object.assign(globalThis.__KIT=globalThis.__KIT||{},{voxelMode,voxelApply,voxelReset,voxelInfo,voxelFly,voxelStamp,voxelUnstamp});
globalThis.__VOXDBG={tallStep,vwHit,VWsize:()=>VW?VW.size:0,solidW:(x,y,z)=>solidW(x,y,z),surfAt,blocked,get FL(){return FL},get GDOORS(){return GDOORS},aim,doPlace,doBreak,eff,bcell,VSKIP,MESH,BQ:()=>BQ.length-BQh,findB:n=>CUKPICK.findB(n),TH,srcMB:()=>{const o={};for(const [n,v] of [['ter',typeof ter!=='undefined'?ter:null],['build',typeof build!=='undefined'?build:null],['forest',typeof forest!=='undefined'?forest:null],['roofObj',typeof roofObj!=='undefined'?roofObj:null],['extObj',typeof extObj!=='undefined'?extObj:null],['cadObj',typeof cadObj!=='undefined'?cadObj:null],['contour',typeof contour!=='undefined'?contour:null]])o[n]=v&&v.src?Math.round(v.src.length*8/1e5)/10:0;return o},stats:()=>{bvAll();const o={};for(const b of B)for(const e of b._bents||[])o[e.t]=(o[e.t]||0)+1;return o}};
})()}

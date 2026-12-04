// ===== 본 지도(cukmap.com) 오른쪽 위 「지상 시점」 = 자유 탐방(2026-12-04 사용자) =====
// cats.cukmap.com 의 자유 탐방과 같은 걷기: 고양이가 되어 3인칭으로(V: 고양이 눈), 정문 앞에서 학교 쪽을 보고 시작.
// WASD 걷기 · 마우스 둘러보기 · 스페이스 점프 · Shift(또는 W 두 번) 달리기 · Esc 메뉴(계속 걷기 / 3D 지도로).
// 출입구로 걸어 들어가면 도면 있는 건물은 실내(R/F 층 이동). 지도 부품(embed)·편집 화면에는 쓰지 않음.
if(globalThis.CUK_MODE!=='edit'&&globalThis.CUK_MODE!=='embed'){(()=>{
const K=()=>globalThis.__KIT||{};
const st=document.createElement('style');st.textContent=`
#fwTag{position:fixed;left:14px;top:88px;z-index:60;background:#0f1a14d9;color:#fff;border-radius:12px;padding:9px 13px;font:700 13.5px system-ui,"Malgun Gothic",sans-serif;display:none;pointer-events:none}
#fwHint{position:fixed;left:50%;top:60%;transform:translateX(-50%);z-index:60;background:#000a;color:#fff;padding:10px 18px;border-radius:10px;font:600 15px system-ui,"Malgun Gothic",sans-serif;display:none;pointer-events:none}
#fwMenu{position:fixed;inset:0;z-index:70;background:#0c1510a6;display:none;align-items:center;justify-content:center;padding:16px;font-family:system-ui,"Malgun Gothic",sans-serif}
#fwMenu .b{width:min(460px,100%);background:#fff;border-radius:16px;padding:20px 22px;box-shadow:0 18px 50px #0005;color:#26392f}
#fwMenu h2{margin:0 0 6px;font-size:20px}#fwMenu p{margin:0 0 14px;color:#6b7a70;font-size:14px;line-height:1.6}
#fwMenu button{width:100%;font:inherit;font-size:15px;font-weight:800;padding:12px;border:0;border-radius:10px;cursor:pointer;margin-top:8px}
#fwMenu .go{background:#e8552e;color:#fff}#fwMenu .alt{background:#eef3ef;color:#244f3d}
#fwMenu .keys{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:13px;margin-top:14px;background:#f7faf7;border-radius:10px;padding:10px 12px}
#fwMenu .keys b{font-family:ui-monospace,monospace;font-size:12px;background:#fff;border:1px solid #d7e2db;border-radius:5px;padding:1px 6px;justify-self:start}`;
document.head.appendChild(st);
const tag=document.createElement('div');tag.id='fwTag';tag.textContent='🐾 자유 탐방 · Esc 메뉴';
const hint=document.createElement('div');hint.id='fwHint';hint.textContent='잠깐 멈췄어요';
const menu=document.createElement('div');menu.id='fwMenu';menu.innerHTML=`<div class="b"><h2>🐾 자유 탐방</h2><p>고양이가 되어 성심교정을 시간 제한 없이 걸어 다녀요.</p>
<button class="go" data-k="resume">▶ 계속 걷기</button><button class="alt" data-k="out">3D 지도로 나가기</button>
<div class="keys"><b>W A S D</b><span>걷기</span><b>마우스</b><span>둘러보기</span><b>스페이스</b><span>점프</span><b>Shift</b><span>달리기 (W를 빠르게 두 번 눌러도 돼요)</span><b>V</b><span>내 고양이 보기 ↔ 고양이 눈으로 보기</span><b>R / F</b><span>건물 안 계단에서 위층 / 아래층</span><b>Esc</b><span>이 메뉴</span></div></div>`;
// 터치 화면: 키보드 안내 대신 터치 안내
if(matchMedia('(pointer:coarse)').matches||'ontouchstart' in window){tag.textContent='🐾 자유 탐방 · Ⅱ 메뉴';menu.querySelector('.keys').innerHTML='<b>조이스틱</b><span>왼쪽 아래 — 걷기, 끝까지 밀면 달리기</span><b>화면 끌기</b><span>둘러보기 (걸으면서 같이 돼요)</span><b>점프</b><span>고양이라 높이 뛰어요</span><b>시점</b><span>내 고양이 보기 ↔ 고양이 눈으로 보기</span><b>Ⅱ</b><span>이 메뉴</span>'}
st.textContent+='@media (max-width:700px){#fwTag{left:10px;font-size:12.5px;padding:7px 10px}#fwMenu .b{padding:16px}}';
document.body.append(tag,hint,menu);
let on=false,menuOn=false;
const show=m=>{menuOn=m;menu.style.display=m?'flex':'none'};
// 걷는 동안 아래 출처 줄을 짧게(휴대폰에서 조이스틱을 가리지 않게)
let credSave=null;const cred=o=>{const c=document.getElementById('cukcredit');if(!c)return;if(o&&credSave==null){credSave=c.innerHTML;c.textContent='자료: 국토지리정보원, © OpenStreetMap contributors'}else if(!o&&credSave!=null){c.innerHTML=credSave;credSave=null}};
function start(){if(on)return;on=true;cred(true);try{K().voxelFly({on:true,walk:true,body:'cat',view:'third',x:298,z:89,yaw:-1.62})}catch(e){console.warn(e);on=false;return}tag.style.display='block';show(false)}
function stop(){if(!on)return;on=false;cred(false);show(false);tag.style.display='none';hint.style.display='none';try{K().voxelFly({on:false})}catch(e){}}
menu.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k==='resume'){show(false);try{K().voxelFly({activate:true})}catch(_){}}else if(k==='out')stop()});
// 잠금 상태 따라 안내·메뉴(마우스를 풀면 메뉴)
let wasLocked=false;setInterval(()=>{if(!on)return;let s;try{s=K().voxelFly({})}catch(e){return}if(!s||!s.on){on=false;cred(false);tag.style.display='none';hint.style.display='none';show(false);return}
 if(wasLocked&&!s.locked&&!menuOn)show(true);wasLocked=s.locked;hint.style.display=(!s.locked&&!menuOn)?'block':'none'},150);
// 「지상 시점」 버튼: 다른 스크립트가 바꿔 둔 동작보다 나중에 덮어씀
setTimeout(()=>{const wb=document.getElementById('walkBtn');if(!wb)return;wb.textContent=wb.textContent.includes('지상')?wb.textContent:wb.textContent;wb.title='고양이가 되어 걸어 다니기(자유 탐방)';wb.onclick=e=>{e&&e.preventDefault&&e.preventDefault();start()}},1500);
// 위쪽 「입체 지도」「평면 지도」 등 다른 보기 버튼을 누르면 탐방을 끝내고 그 보기로
for(const id of ['orbitBtn','northBtn','planBtn'])setTimeout(()=>{const b=document.getElementById(id);if(b)b.addEventListener('click',()=>{if(on){const t=id;stop();if(t!=='orbitBtn')setTimeout(()=>document.getElementById(t).click(),0)}},true)},1600);
setInterval(()=>{const wb=document.getElementById('walkBtn');if(!wb)return;if(on){wb.classList.add('on');for(const id of ['orbitBtn','northBtn','planBtn']){const b=document.getElementById(id);if(b)b.classList.remove('on')}}},300);
globalThis.__FREEWALK={start,stop};
})()}

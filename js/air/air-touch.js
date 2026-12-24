/* ---------- draw in the air: fingers and mouse ----------
   One finger draws (or spins, in Spin mode and in the viewer). Two fingers always spin and zoom. On a laptop: drag draws, right-drag spins,
   the wheel zooms. The camera draws through the same three steps: airBegin, airGo, airEnd. */
function airBegin(A,at){if(airFull(A))return;A.now={c:A.c,p:[at]};A.dirty=true}
function airGo(A,at){const s=A.now;if(!s)return;const l=s.p[s.p.length-1];if(airDist(at,l)<AIR_GAP*.8)return;s.p.push(at);A.dirty=true;if(airCount(A.lines)+s.p.length>=AIR_MAX)airEnd(A)}
function airEnd(A){const s=A.now;if(!s)return;A.now=null;s.p=airSmooth(s.p).slice(0,AIR_MAX-airCount(A.lines));if(s.p.length)A.lines.push(s);A.dirty=true;airBar()}
function airFull(A){if(airCount(A.lines)<AIR_MAX)return false;toast("That's all the light one drawing can hold. Undo a line or send it.");return true}
function airTouch(A){
  const cv=A.cv,on=new Map();let u=0,sm=null,spin=false,gap=0;
  const xy=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  const mid=()=>{const v=[...on.values()],n=v.length;return [v.reduce((s,p)=>s+p[0],0)/n,v.reduce((s,p)=>s+p[1],0)/n]};
  const wide=()=>{const v=[...on.values()];return v.length>1?Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1]):0};
  cv.addEventListener("contextmenu",e=>e.preventDefault());
  cv.addEventListener("pointerdown",e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}on.set(e.pointerId,xy(e));A.held=true;A.vx=A.vy=0;
    if(on.size>1){/* a second finger means spin, so the dot the first one just made goes away */if(A.now){if(A.now.p.length<8)A.now=null;else airEnd(A);A.dirty=true}spin=true;gap=wide();return}
    spin=A.view||A.spin||e.button===2;if(spin)return;
    u=0;sm=xy(e);airBegin(A,airSpot(A,...sm,airWave(0)))});
  cv.addEventListener("pointermove",e=>{if(!on.has(e.pointerId))return;
    if(spin){const a=mid();on.set(e.pointerId,xy(e));const b=mid(),dx=b[0]-a[0],dy=b[1]-a[1],w=wide();airMove(A,dx,dy);A.vx=dx*.6;A.vy=dy*.6;if(w&&gap)airZoom(A,w/gap);gap=w;return}
    for(const c of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]){if(!A.now)break;const p=xy(c),was=sm;sm=[sm[0]+(p[0]-sm[0])*.55,sm[1]+(p[1]-sm[1])*.55];
      u+=Math.hypot(sm[0]-was[0],sm[1]-was[1])*AIR_FAR/(Math.min(A.w,A.h)*A.zoom*AIR_LENS);airGo(A,airSpot(A,...sm,airWave(u)))}
    on.set(e.pointerId,xy(e))});
  const up=e=>{if(!on.delete(e.pointerId))return;if(!on.size){A.held=false;if(!spin)airEnd(A)}else gap=wide()};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{e.preventDefault();airZoom(A,Math.exp(-e.deltaY*.0012))},{passive:false})}

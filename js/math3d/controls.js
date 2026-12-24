/* See the math: the bottom controls' contents, the x y z handles on the shape, and touch, mouse and wheel. */
const m3At=s=>"xyz"[s.cut.ax]+" = "+m3Num(s.cutAt().v),m3Eq=s=>{const t=m3Now(s.eq,s.S);return t?`Now it's <b>${esc(t)}</b>`:"Pull x, y or z on the shape"};
function m3Options(s,mode){if(!s.eq)return "";
  if(mode==="Stretch")return `<p class="m3-now">${m3Eq(s)}</p><button data-reset="1">Reset</button>`;
  if(mode==="Slice")return `<span class="m3-pick" role="group" aria-label="Slice across">${["x","y","z"].map((k,i)=>`<button data-ax="${i}" aria-pressed="${s.cut.ax===i}">${k}</button>`).join("")}</span><input type="range" min="2" max="998" value="${Math.round(s.cut.t*1000)}" data-cut="1" aria-label="Where to slice"><output class="m3-at">${m3At(s)}</output><button data-flip="1">Flip</button>`;
  const flat=s.eq.kind==="flat"?`<span class="m3-pick" role="group" aria-label="Turn the curve into">${[["","Sheet"],["x","Spin around x"],["y","Spin around y"]].map(([k,t])=>`<button data-spin="${k}" aria-pressed="${s.spin===k}">${t}</button>`).join("")}</span>`:"";
  return `${flat}<span class="m3-view"><button data-zoom="-1" aria-label="Smaller view">−</button><span>${m3Num(-s.view)} to ${m3Num(s.view)}</span><button data-zoom="1" aria-label="Bigger view">+</button></span>`}
function m3Tips(el,s,mode){const T=s.tips();el.querySelectorAll(".m3-tips button").forEach((b,i)=>{const [x,y]=s.screen(T["xyz"[i]]);b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;const t="xyz"[i]+(mode==="Stretch"?" "+m3Num(s.S[i])+"×":"");if(b.textContent!==t)b.textContent=t;b.tabIndex=mode==="Stretch"?0:-1;b.setAttribute("aria-label",mode==="Stretch"?`Stretch ${t}, use the arrow keys`:t)})}
function m3Hands(el,cv,s,pulled){
  const P=new Map();let gap=0,t0=0;
  cv.addEventListener("pointerdown",e=>{document.activeElement&&document.activeElement.blur();cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);s.auto=false;s.held=true;s.vy=s.vp=0;gap=0;t0=e.timeStamp});
  cv.addEventListener("pointermove",e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1],dt=Math.max(4,e.timeStamp-t0)/1000;t0=e.timeStamp;P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size>1){const [a,b]=[...P.values()],g=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap)s.zoom=Math.max(.4,Math.min(4,s.zoom*g/gap));gap=g}
    else{s.yaw-=dx*.008;s.pitch+=dy*.008;const m=v=>Math.max(-7,Math.min(7,v));s.vy=m(-dx*.008/dt);s.vp=m(dy*.008/dt)}s.touch()});
  const up=e=>{P.delete(e.pointerId);gap=0;if(!P.size){s.held=false;if(e.timeStamp-t0>80||reduce)s.vy=s.vp=0}};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{e.preventDefault();s.zoom=Math.max(.4,Math.min(4,s.zoom*Math.exp(-e.deltaY*.0012)));s.touch()},{passive:false});
  el.querySelectorAll(".m3-tips button").forEach((b,i)=>{let o=null;b.addEventListener("pointerdown",e=>{if(!el.classList.contains("m3-pull"))return;b.setPointerCapture(e.pointerId);o=[e.clientX,e.clientY];s.auto=false});
    b.addEventListener("pointermove",e=>{if(!o)return;s.pull(i,e.clientX-o[0],e.clientY-o[1]);o=[e.clientX,e.clientY];pulled()});
    for(const k of ["pointerup","pointercancel"])b.addEventListener(k,()=>o=null);
    b.addEventListener("keydown",e=>{const d={ArrowUp:.1,ArrowRight:.1,ArrowDown:-.1,ArrowLeft:-.1}[e.key];if(d){e.preventDefault();s.nudge(i,d);pulled()}})})}

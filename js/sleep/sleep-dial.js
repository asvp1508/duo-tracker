/* ---------- sleep dial ----------
   A 24-hour clock above the sleep form: drag the moon (bed) and the sun (wake). It stays in step with the two time boxes. */
const sdA=m=>m/1440*Math.PI*2-Math.PI/2,sdXY=(m,r)=>[100+r*Math.cos(sdA(m)),100+r*Math.sin(sdA(m))],sdM=v=>{const[h,mm]=String(v||"0:0").split(":").map(Number);return (h*60+(mm||0))%1440},sdT=m=>pad(Math.floor(m/60)%24)+":"+pad(m%60);
function sdDraw(el,bed,wake){const dur=((wake-bed)+1440)%1440||1440,[bx,by]=sdXY(bed,78),[wx,wy]=sdXY(wake,78),big=dur>720?1:0;
  el.innerHTML=`<svg viewBox="0 0 200 200" role="group" aria-label="Sleep dial: bed ${sdT(bed)}, wake ${sdT(wake)}"><circle cx="100" cy="100" r="78" class="sdt"/>${[...Array(24)].map((_,h)=>{const[a,b]=sdXY(h*60,h%6?66:62),[c,d]=sdXY(h*60,70);return `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" class="sdk"/>`}).join("")}
   ${[["12a",0],["6a",360],["12p",720],["6p",1080]].map(([l,m])=>{const[x,y]=sdXY(m,52);return `<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" class="sdl">${l}</text>`}).join("")}
   <path d="M${bx.toFixed(1)} ${by.toFixed(1)} A78 78 0 ${big} 1 ${wx.toFixed(1)} ${wy.toFixed(1)}" class="sda"/>
   <text x="100" y="98" class="sdh">${Math.floor(dur/60)}h ${pad(dur%60)}m</text><text x="100" y="116" class="sds">${clock12(sdT(bed))} → ${clock12(sdT(wake))}</text>
   <g class="sdhand" data-h="bed" transform="translate(${bx.toFixed(1)} ${by.toFixed(1)})" tabindex="0" role="slider" aria-label="Bedtime" aria-valuetext="${clock12(sdT(bed))}"><circle r="13"/><text y="5">🌙</text></g>
   <g class="sdhand" data-h="wake" transform="translate(${wx.toFixed(1)} ${wy.toFixed(1)})" tabindex="0" role="slider" aria-label="Wake time" aria-valuetext="${clock12(sdT(wake))}"><circle r="13"/><text y="5">☀️</text></g></svg>`}
/* counts as typing in the time box, so the dial redraws and the time is kept if the page does */
const sdTell=el=>el.dispatchEvent(new Event("input",{bubbles:true}));
function sdInit(){const f=document.getElementById("sleepForm"),el=document.getElementById("sdial");if(!f||!el||el.dataset.on)return;el.dataset.on=1;
  const get=()=>[sdM(f.bed.value),sdM(f.wake.value)],paint=()=>{const[b,w]=get();sdDraw(el,b,w)};paint();f.bed.addEventListener("input",paint);f.wake.addEventListener("input",paint);
  let drag=null;const at=e=>{const r=el.querySelector("svg").getBoundingClientRect(),x=(e.clientX-r.left)/r.width*200-100,y=(e.clientY-r.top)/r.height*200-100;let a=Math.atan2(y,x)+Math.PI/2;if(a<0)a+=Math.PI*2;return Math.round(a/(Math.PI*2)*1440/5)*5%1440};
  el.addEventListener("pointerdown",e=>{const h=e.target.closest(".sdhand");if(!h)return;drag=h.dataset.h;el.setPointerCapture(e.pointerId);e.preventDefault()});
  el.addEventListener("pointermove",e=>{if(!drag)return;f[drag].value=sdT(at(e));sdTell(f[drag])});
  const up=()=>{drag=null};el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
  el.addEventListener("keydown",e=>{const h=e.target.closest&&e.target.closest(".sdhand");if(!h)return;const d=e.key==="ArrowRight"||e.key==="ArrowUp"?5:e.key==="ArrowLeft"||e.key==="ArrowDown"?-5:0;if(!d)return;e.preventDefault();const k=h.dataset.h;f[k].value=sdT((sdM(f[k].value)+d+1440)%1440);sdTell(f[k]);el.querySelector(`[data-h="${k}"]`)?.focus()})}

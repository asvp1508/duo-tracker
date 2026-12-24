/* ---------- page scanner: one page up close ----------
   Drag the four corners on the photo (a magnifier shows what's under your finger), turn the page, or change its look. */
const scPage=()=>SC&&SC.pages.find(p=>p.id===SC.id);
function scEditView(p){const n=SC.pages.indexOf(p)+1;
  return `<div class="sctop"><button type="button" data-sc="back">‹ Pages</button><b class="grow">Page ${n}</b><button type="button" data-sc="del" data-id="${p.id}">Delete</button></div>
  <div class="scstage"><div class="scphoto" id="scPhoto" style="aspect-ratio:${p.sw}/${p.sh};--ar:${p.sw/p.sh}"><img src="${SC.srcU}" alt="Your photo of page ${n}" draggable="false"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path id="scShade" fill-rule="evenodd"/><polygon id="scPoly"/></svg>
   ${p.q.map((_,i)=>`<button type="button" class="scdot" data-corner="${i}" aria-label="Corner ${i+1} of 4. Move it with the arrow keys"></button>`).join("")}<div class="scloupe" id="scLoupe" hidden></div></div>
   <figure class="scresult"><img src="${p.u}" alt="Page ${n}, cleaned up"><figcaption class="mute">${SC.busy?esc(SC.busy):"How it will look"}</figcaption></figure></div>
  <div class="scbar">${scLookChips(p.look,"look1")}<div class="row"><button type="button" data-sc="seek">Find edges</button><button type="button" data-sc="whole">Whole photo</button><button type="button" data-sc="turn" data-id="${p.id}">Turn</button></div></div>`}
function scEditOpen(id){const p=SC.pages.find(x=>x.id===id);if(!p)return;scSrcFree();SC.id=id;SC.view="edit";SC.srcU=URL.createObjectURL(p.src);scPaint()}
function scSrcFree(){if(SC&&SC.srcU){URL.revokeObjectURL(SC.srcU);SC.srcU=""}}
function scCornersPaint(){const p=scPage();if(!p)return;const P=p.q.map(z=>z.map(v=>(v*100).toFixed(2)).join(" "));
  document.getElementById("scPoly").setAttribute("points",P.join(" "));document.getElementById("scShade").setAttribute("d","M0 0H100V100H0Z M"+P.join(" L")+"Z");
  document.querySelectorAll("#scan [data-corner]").forEach(b=>{const z=p.q[+b.dataset.corner];b.style.left=z[0]*100+"%";b.style.top=z[1]*100+"%"})}
function scLoupe(z){const l=document.getElementById("scLoupe"),b=document.getElementById("scPhoto").getBoundingClientRect(),K=3,R=55;l.hidden=!z;if(!z)return;
  l.style.backgroundImage=`url("${SC.srcU}")`;l.style.backgroundSize=`${b.width*K}px ${b.height*K}px`;l.style.backgroundPosition=`${R-z[0]*b.width*K}px ${R-z[1]*b.height*K}px`;
  /* in the top corner away from your finger */
  l.classList.toggle("right",z[0]<.5)}
const scOk=q=>[1,-1].some(s=>q.every((p,i)=>{const a=q[(i+1)%4],b=q[(i+2)%4];return s*((a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0]))>.004}));
/* a corner never crosses the others: a move that would fold the page over is ignored */
function scMove(p,i,z){const q=p.q.slice();q[i]=z.map(v=>Math.min(1,Math.max(0,v)));if(!scOk(q))return false;p.q=q;scCornersPaint();return true}
function scCornerDown(e){const b=e.target.closest("[data-corner]"),p=scPage();if(!b||!p||SC.busy)return;e.preventDefault();b.focus({preventScroll:true});
  const i=+b.dataset.corner,box=document.getElementById("scPhoto").getBoundingClientRect(),z0=p.q[i],x0=e.clientX,y0=e.clientY;let moved=false;b.setPointerCapture(e.pointerId);scLoupe(z0);
  const mv=v=>{if(scMove(p,i,[z0[0]+(v.clientX-x0)/box.width,z0[1]+(v.clientY-y0)/box.height]))moved=true;scLoupe(p.q[i])};
  const up=()=>{b.removeEventListener("pointermove",mv);b.removeEventListener("pointerup",up);b.removeEventListener("pointercancel",up);if(!document.getElementById("scLoupe"))return;scLoupe(null);if(moved)scAgain([p],"Flattening again…")};
  b.addEventListener("pointermove",mv);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up)}
let scKeyT=0;
function scCornerKey(e){const b=e.target.closest&&e.target.closest("[data-corner]"),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],p=scPage();if(!b||!d||!p||SC.busy)return;e.preventDefault();
  const i=+b.dataset.corner,s=e.shiftKey?.02:.004;scMove(p,i,[p.q[i][0]+d[0]*s,p.q[i][1]+d[1]*s]);
  clearTimeout(scKeyT);scKeyT=setTimeout(async()=>{if(scPage()!==p)return;await scAgain([p],"Flattening again…");document.querySelector(`#scan [data-corner="${i}"]`)?.focus()},700)}
/* look for the edges again, keeping the way the page is turned */
async function scReseek(p){const X=SC,im=await scOpenPic(p.src),c=scShrink(im),q=scSeek(c);if(SC!==X)return;if(!q){X.msg="Couldn't find the edges. Drag the corners onto the page.";scPaint();return}scPut(p,q)}
function scPut(p,q){let i=0;p.q.forEach((z,k)=>{if(z[0]+z[1]<p.q[i][0]+p.q[i][1])i=k});const n=(4-i)%4;p.q=q.map((_,k)=>q[(k+n)%4]);p.seen=true;scAgain([p],"Flattening again…")}
/* a quarter turn to the right */
const scTurn=p=>{p.q=[p.q[3],p.q[0],p.q[1],p.q[2]];scAgain([p],"Turning…")};

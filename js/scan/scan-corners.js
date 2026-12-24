/* ---------- page scanner: one page up close ----------
   Drag the four corners on the photo (a magnifier shows what's under your finger), turn the page, or change its look. */
const scnPage=()=>SCN&&SCN.pages.find(p=>p.id===SCN.id);
function scnEditView(p){const n=SCN.pages.indexOf(p)+1;
  return `<div class="scntop"><button type="button" data-sc="back">‹ Pages</button><b class="grow">Page ${n}</b><button type="button" data-sc="del" data-id="${p.id}">Delete</button></div>
  <div class="scnstage"><div class="scnphoto" id="scnPhoto" style="aspect-ratio:${p.sw}/${p.sh};--ar:${p.sw/p.sh}"><img src="${SCN.srcU}" alt="Your photo of page ${n}" draggable="false"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path id="scnShade" fill-rule="evenodd"/><polygon id="scnPoly"/></svg>
   ${p.q.map((_,i)=>`<button type="button" class="scndot" data-corner="${i}" aria-label="Corner ${i+1} of 4. Move it with the arrow keys"></button>`).join("")}<div class="scnloupe" id="scnLoupe" hidden></div></div>
   <figure class="scnresult"><img src="${p.u}" alt="Page ${n}, cleaned up"><figcaption class="mute">${SCN.busy?esc(SCN.busy):"How it will look"}</figcaption></figure></div>
  <div class="scnbar">${scnLookChips(p.look,"look1")}<div class="row"><button type="button" data-sc="seek">Find edges</button><button type="button" data-sc="whole">Whole photo</button><button type="button" data-sc="turn" data-id="${p.id}">Turn</button></div></div>`}
function scnEditOpen(id){const p=SCN.pages.find(x=>x.id===id);if(!p)return;scnSrcFree();SCN.id=id;SCN.view="edit";SCN.srcU=URL.createObjectURL(p.src);scnPaint()}
function scnSrcFree(){if(SCN&&SCN.srcU){URL.revokeObjectURL(SCN.srcU);SCN.srcU=""}}
function scnCornersPaint(){const p=scnPage();if(!p)return;const P=p.q.map(z=>z.map(v=>(v*100).toFixed(2)).join(" "));
  document.getElementById("scnPoly").setAttribute("points",P.join(" "));document.getElementById("scnShade").setAttribute("d","M0 0H100V100H0Z M"+P.join(" L")+"Z");
  document.querySelectorAll("#scan [data-corner]").forEach(b=>{const z=p.q[+b.dataset.corner];b.style.left=z[0]*100+"%";b.style.top=z[1]*100+"%"})}
function scnLoupe(z){const l=document.getElementById("scnLoupe"),b=document.getElementById("scnPhoto").getBoundingClientRect(),K=3,R=55;l.hidden=!z;if(!z)return;
  l.style.backgroundImage=`url("${SCN.srcU}")`;l.style.backgroundSize=`${b.width*K}px ${b.height*K}px`;l.style.backgroundPosition=`${R-z[0]*b.width*K}px ${R-z[1]*b.height*K}px`;
  /* in the top corner away from your finger */
  l.classList.toggle("right",z[0]<.5)}
const scnOk=q=>[1,-1].some(s=>q.every((p,i)=>{const a=q[(i+1)%4],b=q[(i+2)%4];return s*((a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0]))>.004}));
/* a corner never crosses the others: a move that would fold the page over is ignored */
function scnMove(p,i,z){const q=p.q.slice();q[i]=z.map(v=>Math.min(1,Math.max(0,v)));if(!scnOk(q))return false;p.q=q;scnCornersPaint();return true}
function scnCornerDown(e){const b=e.target.closest("[data-corner]"),p=scnPage();if(!b||!p||SCN.busy)return;e.preventDefault();b.focus({preventScroll:true});
  const i=+b.dataset.corner,box=document.getElementById("scnPhoto").getBoundingClientRect(),z0=p.q[i],x0=e.clientX,y0=e.clientY;let moved=false;b.setPointerCapture(e.pointerId);scnLoupe(z0);
  const mv=v=>{if(scnMove(p,i,[z0[0]+(v.clientX-x0)/box.width,z0[1]+(v.clientY-y0)/box.height]))moved=true;scnLoupe(p.q[i])};
  const up=()=>{b.removeEventListener("pointermove",mv);b.removeEventListener("pointerup",up);b.removeEventListener("pointercancel",up);if(!document.getElementById("scnLoupe"))return;scnLoupe(null);if(moved)scnAgain([p],"Flattening again…")};
  b.addEventListener("pointermove",mv);b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up)}
let scnKeyT=0;
function scnCornerKey(e){const b=e.target.closest&&e.target.closest("[data-corner]"),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key],p=scnPage();if(!b||!d||!p||SCN.busy)return;e.preventDefault();
  const i=+b.dataset.corner,s=e.shiftKey?.02:.004;scnMove(p,i,[p.q[i][0]+d[0]*s,p.q[i][1]+d[1]*s]);
  clearTimeout(scnKeyT);scnKeyT=setTimeout(async()=>{if(scnPage()!==p)return;await scnAgain([p],"Flattening again…");document.querySelector(`#scan [data-corner="${i}"]`)?.focus()},700)}
/* look for the edges again, keeping the way the page is turned */
async function scnReseek(p){const X=SCN,im=await scnOpenPic(p.src),c=scnShrink(im),q=scnSeek(c);if(SCN!==X)return;if(!q){X.msg="Couldn't find the edges. Drag the corners onto the page.";scnPaint();return}scnPut(p,q)}
function scnPut(p,q){let i=0;p.q.forEach((z,k)=>{if(z[0]+z[1]<p.q[i][0]+p.q[i][1])i=k});const n=(4-i)%4;p.q=q.map((_,k)=>q[(k+n)%4]);p.seen=true;scnAgain([p],"Flattening again…")}
/* a quarter turn to the right */
const scnTurn=p=>{p.q=[p.q[3],p.q[0],p.q[1],p.q[2]];scnAgain([p],"Turning…")};

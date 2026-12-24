/* ---------- wiring: page scanner ---------- */
/* The file box sits outside the page content, so nothing can redraw it away while the photo picker is open. */
const scnFile=document.createElement("input");
Object.assign(scnFile,{type:"file",accept:"image/*",multiple:true,hidden:true,id:"scnFile"});document.body.appendChild(scnFile);
scnFile.addEventListener("change",()=>{const L=[...scnFile.files];scnFile.value="";scnFiles(L)});
const SCN_ACT={
  close:()=>{if(SCN.pages.length&&!SCN.saved){SCN.quit=true;scnPaint()}else scnClose()},
  quit:()=>scnClose(),
  stay:()=>{SCN.quit=false;scnGo(SCN.view)},
  cam:()=>{if(!SCN.busy)scnGo("cam")},
  list:()=>{if(!(scnCam&&scnCam.shot))scnGo("list")},
  back:()=>{if(!SCN.busy)scnGo("list")},
  files:()=>{if(!SCN.busy)scnFile.click()},
  snap:()=>scnSnap(),
  auto:b=>{SCN.auto=!SCN.auto;lsSet(".scnAuto",SCN.auto?"1":"0");if(scnCam)scnCam.hold=0;b.setAttribute("aria-pressed",SCN.auto);b.textContent="Auto snap "+(SCN.auto?"on":"off")},
  edit:(b,id)=>{if(!SCN.busy)scnEditOpen(id)},
  look:(b,k)=>{if(SCN.busy)return;SCN.look=k;const L=SCN.pages.filter(p=>p.look!==k);L.forEach(p=>p.look=k);if(L.length)scnAgain(L,"Changing the look…")},
  look1:(b,k)=>{const p=scnPage();if(p&&!SCN.busy&&p.look!==k){p.look=k;scnAgain([p],"Changing the look…")}},
  turn:(b,id)=>{const p=SCN.pages.find(x=>x.id===id);if(p&&!SCN.busy)scnTurn(p)},
  seek:()=>{const p=scnPage();if(p&&!SCN.busy)scnReseek(p).catch(()=>{})},
  whole:()=>{const p=scnPage();if(p&&!SCN.busy)scnPut(p,[[0,0],[1,0],[1,1],[0,1]])},
  del:(b,id)=>{if(SCN.busy)return;const i=SCN.pages.findIndex(p=>p.id===id);if(i<0)return;const [p]=SCN.pages.splice(i,1);SCN.gone={p,i};SCN.saved=false;scnGo("list");scnUndoBar(i+1)},
  undel:()=>{const g=SCN.gone;if(!g||SCN.busy)return;SCN.gone=null;SCN.pages.splice(g.i,0,g.p);scnGo("list")},
  left:(b,id)=>scnShift(id,-1),right:(b,id)=>scnShift(id,1),
  share:()=>scnShare(),got:()=>{SCN.saved=true},
};
function scnShift(id,d){const L=SCN.pages,i=L.findIndex(p=>p.id===id),j=i+d;if(SCN.busy||i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];SCN.saved=false;scnPaint();
  const b=document.querySelector(`#scan [data-sc="${d<0?"left":"right"}"][data-id="${id}"]`);if(b)b.focus()}
function scnUndoBar(n){const h=document.querySelector("#scan .scnbody");if(!h)return;h.insertAdjacentHTML("afterbegin",`<p class="scnmsg" role="status">Page ${n} deleted. <button type="button" class="linkb" data-sc="undel">Undo</button></p>`)}
document.addEventListener("click",e=>{if(!SCN)return;const b=e.target.closest&&e.target.closest("#scan [data-sc]");if(b)SCN_ACT[b.dataset.sc](b,b.dataset.id)});
document.addEventListener("pointerdown",e=>{if(SCN&&e.target.closest&&e.target.closest("#scan"))scnCornerDown(e)});
document.addEventListener("keydown",e=>{if(!SCN||!rlOpen)return;e.stopPropagation(); /* the app's own keyboard shortcuts rest while you scan */
  scnCornerKey(e);if(e.key==="Escape"){e.preventDefault();if(SCN.quit)SCN_ACT.stay();else if(SCN.view==="edit")SCN_ACT.back();else SCN_ACT.close()}},true);
document.addEventListener("submit",e=>{if(e.target.id==="scnForm"){e.preventDefault();e.stopPropagation();SCN.name=e.target.name.value.trim();scnPdf()}},true);
document.addEventListener("input",e=>{const f=e.target.form;if(!SCN||!f||f.id!=="scnForm")return;const n=f.elements.name;
  if(e.target.name==="ev"){const own=SCN.name;SCN.ev=e.target.value;if(!own)n.value=scnAuto()}else SCN.name=n.value.trim()});
/* coming back to the app: phones switch the camera off while you're away */
document.addEventListener("visibilitychange",()=>{if(!SCN||SCN.view!=="cam")return;if(document.hidden)scnCamStop();else if(rlOpen)scnGo("cam")});
/* a reload for an update waits until you're done, and another account never sees your pages */
{const was=liveSafe;liveSafe=()=>!SCN&&was()}
{const _r=render;let who="";render=function(){if(me!==who){who=me;scnClose()}_r.apply(this,arguments)}}
/* unlocked again with the camera view still up */
setInterval(()=>{if(SCN&&SCN.view==="cam"&&rlOpen&&!scnCam&&!document.hidden&&!SCN.camErr)scnGo("cam")},1500);
const scnCard=()=>`<section class="card wide rpcard scncard"><div class="grow"><h2>Scan papers</h2><p class="mute">Snap your pages and get one clean PDF to turn in on Canvas.</p></div><button class="go" data-act="scan">Scan</button></section>`;
Object.assign(ACT,{scan:id=>scnOpen(id)});
for(const k of ["todo","study"]){const v=V[k];V[k]=()=>{const h=v();return peek?h:h+scnCard()}}

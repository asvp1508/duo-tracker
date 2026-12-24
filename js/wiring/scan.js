/* ---------- wiring: page scanner ---------- */
/* The file box sits outside the page content, so nothing can redraw it away while the photo picker is open. */
const scFile=document.createElement("input");
Object.assign(scFile,{type:"file",accept:"image/*",multiple:true,hidden:true,id:"scFile"});document.body.appendChild(scFile);
scFile.addEventListener("change",()=>{const L=[...scFile.files];scFile.value="";scFiles(L)});
const SC_ACT={
  close:()=>{if(SC.pages.length&&!SC.saved){SC.quit=true;scPaint()}else scClose()},
  quit:()=>scClose(),
  stay:()=>{SC.quit=false;scGo(SC.view)},
  cam:()=>{if(!SC.busy)scGo("cam")},
  list:()=>{if(!(scCam&&scCam.shot))scGo("list")},
  back:()=>{if(!SC.busy)scGo("list")},
  files:()=>{if(!SC.busy)scFile.click()},
  snap:()=>scSnap(),
  auto:b=>{SC.auto=!SC.auto;lsSet(".scAuto",SC.auto?"1":"0");if(scCam)scCam.hold=0;b.setAttribute("aria-pressed",SC.auto);b.textContent="Auto snap "+(SC.auto?"on":"off")},
  edit:(b,id)=>{if(!SC.busy)scEditOpen(id)},
  look:(b,k)=>{if(SC.busy)return;SC.look=k;const L=SC.pages.filter(p=>p.look!==k);L.forEach(p=>p.look=k);if(L.length)scAgain(L,"Changing the look…")},
  look1:(b,k)=>{const p=scPage();if(p&&!SC.busy&&p.look!==k){p.look=k;scAgain([p],"Changing the look…")}},
  turn:(b,id)=>{const p=SC.pages.find(x=>x.id===id);if(p&&!SC.busy)scTurn(p)},
  seek:()=>{const p=scPage();if(p&&!SC.busy)scReseek(p).catch(()=>{})},
  whole:()=>{const p=scPage();if(p&&!SC.busy)scPut(p,[[0,0],[1,0],[1,1],[0,1]])},
  del:(b,id)=>{if(SC.busy)return;const i=SC.pages.findIndex(p=>p.id===id);if(i<0)return;const [p]=SC.pages.splice(i,1);SC.gone={p,i};SC.saved=false;scGo("list");scUndoBar(i+1)},
  undel:()=>{const g=SC.gone;if(!g||SC.busy)return;SC.gone=null;SC.pages.splice(g.i,0,g.p);scGo("list")},
  left:(b,id)=>scShift(id,-1),right:(b,id)=>scShift(id,1),
  share:()=>scShare(),got:()=>{SC.saved=true},
};
function scShift(id,d){const L=SC.pages,i=L.findIndex(p=>p.id===id),j=i+d;if(SC.busy||i<0||j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];SC.saved=false;scPaint();
  const b=document.querySelector(`#scan [data-sc="${d<0?"left":"right"}"][data-id="${id}"]`);if(b)b.focus()}
function scUndoBar(n){const h=document.querySelector("#scan .scbody");if(!h)return;h.insertAdjacentHTML("afterbegin",`<p class="scmsg" role="status">Page ${n} deleted. <button type="button" class="linkb" data-sc="undel">Undo</button></p>`)}
document.addEventListener("click",e=>{if(!SC)return;const b=e.target.closest&&e.target.closest("#scan [data-sc]");if(b)SC_ACT[b.dataset.sc](b,b.dataset.id)});
document.addEventListener("pointerdown",e=>{if(SC&&e.target.closest&&e.target.closest("#scan"))scCornerDown(e)});
document.addEventListener("keydown",e=>{if(!SC||!rlOpen)return;e.stopPropagation(); /* the app's own keyboard shortcuts rest while you scan */
  scCornerKey(e);if(e.key==="Escape"){e.preventDefault();if(SC.quit)SC_ACT.stay();else if(SC.view==="edit")SC_ACT.back();else SC_ACT.close()}},true);
document.addEventListener("submit",e=>{if(e.target.id==="scForm"){e.preventDefault();e.stopPropagation();SC.name=e.target.name.value.trim();scPdf()}},true);
document.addEventListener("input",e=>{const f=e.target.form;if(!SC||!f||f.id!=="scForm")return;const n=f.elements.name;
  if(e.target.name==="ev"){const own=SC.name;SC.ev=e.target.value;if(!own)n.value=scAuto()}else SC.name=n.value.trim()});
/* coming back to the app: phones switch the camera off while you're away */
document.addEventListener("visibilitychange",()=>{if(!SC||SC.view!=="cam")return;if(document.hidden)scCamStop();else if(rlOpen)scGo("cam")});
/* a reload for an update waits until you're done, and another account never sees your pages */
{const was=liveSafe;liveSafe=()=>!SC&&was()}
{const _r=render;let who="";render=function(){if(me!==who){who=me;scClose()}_r.apply(this,arguments)}}
/* unlocked again with the camera view still up */
setInterval(()=>{if(SC&&SC.view==="cam"&&rlOpen&&!scCam&&!document.hidden&&!SC.camErr)scGo("cam")},1500);
const scCard=()=>`<section class="card wide rpcard sccard"><div class="grow"><h2>Scan papers</h2><p class="mute">Snap your pages and get one clean PDF to turn in on Canvas.</p></div><button class="go" data-act="scan">Scan</button></section>`;
Object.assign(ACT,{scan:id=>scOpen(id)});
for(const k of ["todo","study"]){const v=V[k];V[k]=()=>{const h=v();return peek?h:h+scCard()}}

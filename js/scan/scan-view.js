/* ---------- page scanner: the screen ----------
   Sits outside the page content, so a sync or a redraw behind it never touches your pages. */
const scPl=n=>n+(n===1?" page":" pages");
const scLookChips=(on,act)=>`<div class="fchips sclooks" role="group" aria-label="Look">${SC_LOOKS.map(([k,n])=>`<button type="button" data-sc="${act}" data-id="${k}" class="${k===on?"on":""}" aria-pressed="${k===on}">${n}</button>`).join("")}</div>`;
function scCamView(){return `<div class="sccam"><video id="scVideo" playsinline muted autoplay></video><canvas id="scLines" aria-hidden="true"></canvas><div id="scFlash"></div><img id="scFlyer" alt="" hidden>
   <div class="sctop"><button type="button" data-sc="close" aria-label="Close the scanner">✕</button><span class="grow"></span><button type="button" data-sc="auto" aria-pressed="${SC.auto}">Auto snap ${SC.auto?"on":"off"}</button></div>
   ${SC.camErr?`<div class="scno"><p role="alert">${esc(SC.camErr)}</p><button type="button" class="go" data-sc="files">Pick photos</button></div>`:""}
   <p id="scHint" class="schint" role="status"${SC.camErr?" hidden":""}>Opening the camera…</p>
   <div class="scshoot"><button type="button" class="scpile" id="scPile" data-sc="list"></button>
    <button type="button" class="scsnap" data-sc="snap" aria-label="Snap the page"${SC.camErr?" disabled":""}><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32"/><circle id="scRing" cx="36" cy="36" r="32"/></svg></button>
    <div class="scside"><button type="button" data-sc="files">Photos</button><button type="button" class="go" data-sc="list" id="scDone">Done</button></div></div></div>`}
function scTray(){const b=document.getElementById("scPile"),n=SC.pages.length,d=document.getElementById("scDone");if(!b)return;b.style.visibility=n?"":"hidden";b.innerHTML=n?`<img src="${SC.pages[n-1].u}" alt=""><b>${n}</b>`:"";b.setAttribute("aria-label",scPl(n)+" so far. See them");d.style.display=n?"":"none"}
function scListView(){const L=SC.pages,B=SC.busy;
  return `<div class="sctop"><button type="button" data-sc="close" aria-label="Close the scanner">✕</button><h2 class="grow">Scan papers</h2><span class="mute">${L.length?scPl(L.length):""}</span></div>
  <div class="scbody">${L.length?scLookChips(L.every(p=>p.look===L[0].look)?L[0].look:"","look"):""}
   ${B?`<p class="scmsg" role="status">${esc(B)}</p>`:SC.msg?`<p class="scmsg" role="alert">${esc(SC.msg)}</p>`:""}
   <ul class="scgrid">${L.map((p,i)=>`<li><button type="button" class="scthumb" data-sc="edit" data-id="${p.id}" aria-label="Page ${i+1}. Fix its corners or look"><img src="${p.u}" alt=""></button>
     <div class="sctools"><button type="button" data-sc="left" data-id="${p.id}" aria-label="Move page ${i+1} earlier"${i?"":" disabled"}>←</button><b>${i+1}</b><button type="button" data-sc="right" data-id="${p.id}" aria-label="Move page ${i+1} later"${i<L.length-1?"":" disabled"}>→</button><button type="button" data-sc="turn" data-id="${p.id}" aria-label="Turn page ${i+1}">⟳</button><button type="button" data-sc="del" data-id="${p.id}" aria-label="Delete page ${i+1}">✕</button></div></li>`).join("")}
    <li class="scmore"><button type="button" data-sc="cam">📷<span>${L.length?"Add a page":"Use the camera"}</span></button><button type="button" data-sc="files">🖼<span>Pick photos</span></button></li></ul></div>
  ${L.length?`<div class="scbar">${scNameForm()}</div>`:""}`}
function scPaint(){const el=document.getElementById("scan");if(!el||!SC)return;const p=scPage();if(SC.view==="edit"&&!p)SC.view="list";
  const v=SC.view,was=el.querySelector(".scbody"),y=was?was.scrollTop:0;el.dataset.view=v;el.classList.toggle("scbusy",!!SC.busy);
  el.innerHTML=(v==="cam"?scCamView():v==="edit"?scEditView(p):v==="done"?scDoneView():scListView())+(SC.quit?`<div class="scquit" role="alertdialog" aria-label="Close the scanner?"><div><p>Close and lose ${SC.pages.length===1?"this page":"these "+scPl(SC.pages.length)}?</p><div class="row"><button type="button" class="go" data-sc="stay">Keep scanning</button><button type="button" data-sc="quit">Close</button></div></div></div>`:"");
  if(v==="cam")scTray();if(v==="edit")scCornersPaint();const b=el.querySelector(".scbody");if(b)b.scrollTop=y;if(SC.quit)el.querySelector('[data-sc="stay"]').focus()}
function scGo(v){SC.view=v;SC.msg="";if(v!=="edit")scSrcFree();if(v!=="cam")scCamStop();else SC.camErr="";scPaint();if(v==="cam")scCamStart()}
function scOpen(ev,view){if(!me||!rlOpen||loading||SC)return;const e=evOf(S,ev);SC={view:"list",pages:[],look:"clean",auto:lsGet(".scAuto")!=="0",name:"",ev:e?e.id:"",msg:"",busy:"",saved:true};
  const el=document.createElement("div");el.id="scan";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Scan papers");document.body.appendChild(el);document.body.classList.add("scanning");document.querySelector(".app").inert=true;scGo(view||"cam")}
function scClose(){if(!SC)return;scCamStop();scSrcFree();scFileFree();SC.pages.forEach(p=>URL.revokeObjectURL(p.u));SC=null;document.getElementById("scan")?.remove();document.body.classList.remove("scanning");document.querySelector(".app").inert=false}

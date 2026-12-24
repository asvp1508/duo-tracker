/* ---------- page scanner: the screen ----------
   Sits outside the page content, so a sync or a redraw behind it never touches your pages. */
const scnPl=n=>n+(n===1?" page":" pages");
const scnLookChips=(on,act)=>`<div class="fchips scnlooks" role="group" aria-label="Look">${SCN_LOOKS.map(([k,n])=>`<button type="button" data-sc="${act}" data-id="${k}" class="${k===on?"on":""}" aria-pressed="${k===on}">${n}</button>`).join("")}</div>`;
function scnCamView(){return `<div class="scncam"><video id="scnVideo" playsinline muted autoplay></video><canvas id="scnLines" aria-hidden="true"></canvas><div id="scnFlash"></div><img id="scnFlyer" alt="" hidden>
   <div class="scntop"><button type="button" data-sc="close" aria-label="Close the scanner">✕</button><span class="grow"></span><button type="button" data-sc="auto" aria-pressed="${SCN.auto}">Auto snap ${SCN.auto?"on":"off"}</button></div>
   ${SCN.camErr?`<div class="scnno"><p role="alert">${esc(SCN.camErr)}</p><button type="button" class="go" data-sc="files">Pick photos</button></div>`:""}
   <p id="scnHint" class="scnhint" role="status"${SCN.camErr?" hidden":""}>Opening the camera…</p>
   <div class="scnshoot"><button type="button" class="scnpile" id="scnPile" data-sc="list"></button>
    <button type="button" class="scnsnap" data-sc="snap" aria-label="Snap the page"${SCN.camErr?" disabled":""}><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32"/><circle id="scnRing" cx="36" cy="36" r="32"/></svg></button>
    <div class="scnside"><button type="button" data-sc="files">Photos</button><button type="button" class="go" data-sc="list" id="scnDone">Done</button></div></div></div>`}
function scnTray(){const b=document.getElementById("scnPile"),n=SCN.pages.length,d=document.getElementById("scnDone");if(!b)return;b.style.visibility=n?"":"hidden";b.innerHTML=n?`<img src="${SCN.pages[n-1].u}" alt=""><b>${n}</b>`:"";b.setAttribute("aria-label",scnPl(n)+" so far. See them");d.style.display=n?"":"none"}
function scnListView(){const L=SCN.pages,B=SCN.busy;
  return `<div class="scntop"><button type="button" data-sc="close" aria-label="Close the scanner">✕</button><h2 class="grow">Scan papers</h2><span class="mute">${L.length?scnPl(L.length):""}</span></div>
  <div class="scnbody">${L.length?scnLookChips(L.every(p=>p.look===L[0].look)?L[0].look:"","look"):""}
   ${B?`<p class="scnmsg" role="status">${esc(B)}</p>`:SCN.msg?`<p class="scnmsg" role="alert">${esc(SCN.msg)}</p>`:""}
   <ul class="scngrid">${L.map((p,i)=>`<li><button type="button" class="scnthumb" data-sc="edit" data-id="${p.id}" aria-label="Page ${i+1}. Fix its corners or look"><img src="${p.u}" alt=""></button>
     <div class="scntools"><button type="button" data-sc="left" data-id="${p.id}" aria-label="Move page ${i+1} earlier"${i?"":" disabled"}>←</button><b>${i+1}</b><button type="button" data-sc="right" data-id="${p.id}" aria-label="Move page ${i+1} later"${i<L.length-1?"":" disabled"}>→</button><button type="button" data-sc="turn" data-id="${p.id}" aria-label="Turn page ${i+1}">⟳</button><button type="button" data-sc="del" data-id="${p.id}" aria-label="Delete page ${i+1}">✕</button></div></li>`).join("")}
    <li class="scnmore"><button type="button" data-sc="cam">📷<span>${L.length?"Add a page":"Use the camera"}</span></button><button type="button" data-sc="files">🖼<span>Pick photos</span></button></li></ul></div>
  ${L.length?`<div class="scnbar">${scnNameForm()}</div>`:""}`}
function scnPaint(){const el=document.getElementById("scan");if(!el||!SCN)return;const p=scnPage();if(SCN.view==="edit"&&!p)SCN.view="list";
  const v=SCN.view,was=el.querySelector(".scnbody"),y=was?was.scrollTop:0;el.dataset.view=v;el.classList.toggle("scnbusy",!!SCN.busy);
  el.innerHTML=(v==="cam"?scnCamView():v==="edit"?scnEditView(p):v==="done"?scnDoneView():scnListView())+(SCN.quit?`<div class="scnquit" role="alertdialog" aria-label="Close the scanner?"><div><p>Close and lose ${SCN.pages.length===1?"this page":"these "+scnPl(SCN.pages.length)}?</p><div class="row"><button type="button" class="go" data-sc="stay">Keep scanning</button><button type="button" data-sc="quit">Close</button></div></div></div>`:"");
  if(v==="cam")scnTray();if(v==="edit")scnCornersPaint();const b=el.querySelector(".scnbody");if(b)b.scrollTop=y;if(SCN.quit)el.querySelector('[data-sc="stay"]').focus()}
function scnGo(v){SCN.view=v;SCN.msg="";if(v!=="edit")scnSrcFree();if(v!=="cam")scnCamStop();else SCN.camErr="";scnPaint();if(v==="cam")scnCamStart()}
function scnOpen(ev,view){if(!me||!rlOpen||loading||SCN)return;const e=evOf(S,ev);SCN={view:"list",pages:[],look:"clean",auto:lsGet(".scnAuto")!=="0",name:"",ev:e?e.id:"",msg:"",busy:"",saved:true};
  const el=document.createElement("div");el.id="scan";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Scan papers");document.body.appendChild(el);document.body.classList.add("scanning");document.querySelector(".app").inert=true;scnGo(view||"cam")}
function scnClose(){if(!SCN)return;scnCamStop();scnSrcFree();scnFileFree();SCN.pages.forEach(p=>URL.revokeObjectURL(p.u));SCN=null;document.getElementById("scan")?.remove();document.body.classList.remove("scanning");document.querySelector(".app").inert=false}

/* ---------- digital closet: the tab (outfit, saved outfits, your clothes, what you wore) ---------- */
TABS.splice(TABS.findIndex(t=>t[0]==="money"),0,["closet","Closet"]);
QGROUPS[4][1].splice(2,0,"closet");
if(location.hash==="#closet")tab="closet";
IC.closet='<path d="M12 8.5V8a2.2 2.2 0 1 1 1.6-2.1"/><path d="M12 8.5 3.4 14.6A1.6 1.6 0 0 0 4.3 17.5h15.4a1.6 1.6 0 0 0 .9-2.9z"/>';
PH_SECTIONS.closet=[["Outfits"],["My clothes",/clthings/],["Worn",/clworn/]];
const clShow=()=>{if(tab==="closet"&&!peek&&!clBusyDrag())render()};
const clPic=x=>CLP[x.id]?`<img src="${CLP[x.id].u}" alt="" draggable="false">`:`<span class="clwait"></span>`;
const clTimes=id=>clAll("w_").filter(w=>w.id<=today()&&(w.ids||[]).includes(id)).map(w=>w.id).sort();

function clSavedCard(){const L=clSaved();return L.length?`<section class="card wide clsaved"><h2>Saved outfits</h2><div class="clrow">${L.slice(0,30).map(f=>`<button type="button" class="clmini" data-act="clFront" data-id="${esc(f.id)}" aria-label="Show ${esc(f.ids.map(i=>clName(clItem(i))).join(", "))}">${clFit(f.ids)}</button>`).join("")}</div></section>`:""}
function clThings(){const A=clItems().sort((a,b)=>b.at-a.at);if(!A.length)return "";const has=CL_SLOTS.filter(([s])=>A.some(x=>clSlot(x)===s)),on=has.some(([s])=>s===ui.clTab)?ui.clTab:"",L=on?A.filter(x=>clSlot(x)===on):A,wash=A.filter(x=>x.wash).length;
  return `<section class="card wide clthings"><div class="row"><h2 class="grow" style="margin:0">My clothes <span class="mute">${A.length}</span></h2>${wash?clBtn("clClean",`${wash} washed, put back`):""}${clBtn("clAdd","📷 Add","go")}</div>
   <div class="fchips" style="margin-top:10px">${[["","All"],...has].map(([s,n])=>`<button type="button" class="${s===on?"on":""}" data-act="clTab" data-id="${s}" aria-pressed="${s===on}">${n}</button>`).join("")}</div>
   <div class="cltiles">${L.map(x=>`<button type="button" class="cltile${x.wash?" wash":""}" data-act="clItem" data-id="${esc(x.id)}">${clPic(x)}<span>${esc(clName(x))}</span>${x.wash?"<b>In the wash</b>":""}</button>`).join("")}</div>
   <p class="mute" style="margin:12px 0 0">${CL.off?"Some changes are only on this device. They reach your account once you're back online. ":""}Only you can see your closet.</p></section>`}
function clWornCard(){const L=clAll("w_").filter(w=>w.id<=today()&&(w.ids||[]).some(clItem)).sort((a,b)=>a.id<b.id?1:-1).slice(0,14);
  return L.length?`<section class="card wide clworn"><h2>What you wore</h2><div class="clrow">${L.map(w=>`<div class="clmini">${clFit(w.ids)}<small>${w.id===today()?"Today":esc(niceDate(w.id))}</small></div>`).join("")}</div></section>`:""}
V.closet=()=>{clLoad();setTimeout(clPull,0);return clOutfitCard()+clSavedCard()+clThings()+clWornCard()};

/* tapping a piece in My clothes */
function clItemSheet(id){const x=clItem(id);if(!x)return;const T=clTimes(id),last=T[T.length-1];
  const el=clSheet(clName(x),`<form autocomplete="off"><div class="row"><h2 class="grow">${esc(clName(x))}</h2><button type="button" class="x" data-x aria-label="Close">✕</button></div>
   <div class="clone">${clPic(x)}</div><p class="mute" style="margin:8px 0">${T.length?`Worn ${T.length===1?"once":T.length+" times"}, last ${last===today()?"today":esc(niceDate(last))}.`:"Not worn yet."}</p>
   <input name="n" maxlength="40" value="${esc(x.n||"")}" placeholder="${esc(clName({...x,n:""}))}" aria-label="Name">
   <div class="fchips clkinds" style="margin-top:10px">${clKindChips(x.k)}</div>
   <label class="row clwash"><input type="checkbox" name="wash"${x.wash?" checked":""}> In the wash, so leave it out of outfits</label>
   <div class="row clbtns"><button type="button" data-del>Remove</button><button class="go grow">Save</button></div></form>`),f=el.querySelector("form");let k=x.k;
  f.addEventListener("click",e=>{if(e.target.closest("[data-x]"))return clSheetClose();const b=e.target.closest("[data-k]");if(b){k=b.dataset.k;clPickKind(f,k)}
    if(e.target.closest("[data-del]")&&confirm("Remove "+clName(x).toLowerCase()+" from your closet? Its picture is deleted too.")){clDrop(id);clSheetClose();render();toast("Removed")}});
  f.addEventListener("submit",e=>{e.preventDefault();clEdit(id,{k,n:f.n.value.trim().replace(/\s+/g," "),wash:f.wash.checked?1:0});clSheetClose();render()})}

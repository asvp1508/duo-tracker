/* ---------- Search, Starred, Photos, Copy (copy-texts.js) and Look: one page with five tabs, behind the search button in the chat header ---------- */
const PANEL=[["search","Search"],["starred","Starred"],["photos","Photos"],["copy","Copy"],["look","Look"]];
let panelQ="",panelN=60;
function panelOpen(k){
  const el=chatSheet("chatPanel","Chat",`<div class="cptabs" role="tablist">${PANEL.map(([id,n])=>`<button type="button" role="tab" aria-selected="${id===k}" class="${id===k?"on":""}" data-act="chatPanel" data-id="${id}">${n}</button>`).join("")}</div><div id="cpBody"></div>`);
  panelN=60;if(k==="copy")ctxOff.clear();const b=el.querySelector("#cpBody");
  if(k==="search"){b.innerHTML=`<input id="cpQ" type="search" placeholder="Search your texts" aria-label="Search your texts" enterkeyhint="search" value="${esc(panelQ)}"><div id="cpOut"></div>`;searchPaint();b.querySelector("#cpQ").focus()}
  else b.innerHTML=k==="starred"?starredHTML():k==="photos"?galleryHTML():k==="copy"?ctxHTML():lookHTML()}
document.addEventListener("input",e=>{if(e.target.id==="cpQ"){panelQ=e.target.value;panelN=60;searchPaint()}});

/* the bit of a long text around the match */
function around(t,w){const i=t.toLowerCase().indexOf(w);return i>50?"…"+t.slice(i-40):t}
const panelRow=(x,txt,extra="")=>`<div class="cprow"><button type="button" class="grow" data-act="panelGo" data-id="${esc(x.id)}"><small>${esc(chatWhoIs(x.from))} · ${esc(niceDate(dk(new Date(x.t))))}, ${chatTime(x.t)}</small><span>${txt}</span></button>${extra}</div>`;
function searchPaint(){
  const out=document.getElementById("cpOut");if(!out)return;const w=panelQ.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!w.length){out.innerHTML=`<p class="mute">Type a word and tap a text to jump to it.</p>`;return}
  const hit=chatAll().filter(x=>!x.s&&!x.sk&&x.x&&w.every(q=>x.x.toLowerCase().includes(q))).reverse();
  out.innerHTML=(hit.length?`<p class="mute">${hit.length} text${hit.length===1?"":"s"}, newest first</p>`:`<p class="mute">No texts with “${esc(panelQ.trim())}”.</p>`)
    +hit.slice(0,panelN).map(x=>panelRow(x,srchMark(clip(around(x.x.replace(/\s+/g," "),w[0]),150),panelQ))).join("")+(hit.length>panelN?`<button type="button" data-act="panelMore">Show more</button>`:"")}

function starredHTML(){const L=starList();
  return L.length?L.map(x=>panelRow(x,x.sk?stickerHTML(x):esc(clip(msgTxt(x),400)),`<button type="button" class="x" data-act="panelUnstar" data-id="${esc(x.id)}" aria-label="Remove star" title="Remove star">★</button>`)).join("")
    :`<p class="mute">Nothing starred yet. Hold a text (or right-click it) and pick Star. Only you see this list.</p>`}

/* photos are deleted after 30 days unless one of you starred them, so older ones aren't listed */
const galleryPics=()=>{const keep=starKept();return chatAll().filter(x=>x.i&&!x.pend&&(Date.now()-x.t<30*864e5||keep.has("ph-"+x.id))&&(PIC[x.id]||{}).st!=="gone").reverse()};
function galleryHTML(){const L=galleryPics();if(!L.length)return `<p class="mute">No photos from the last 30 days.</p>`;
  let day="",h="";L.slice(0,panelN).forEach(x=>{const d=dk(new Date(x.t)).slice(0,7);if(d!==day){h+=(day?"</div>":"")+`<h3>${new Date(x.t).toLocaleDateString([],{month:"long",year:"numeric"})}</h3><div class="cpgrid">`;day=d}h+=picHTML(x)});
  return h+`</div>${L.length>panelN?`<button type="button" data-act="panelMore">Show more</button>`:""}<p class="mute">Photos stay for 30 days. Star one to keep it.</p>`}
function panelMore(){panelN+=60;if(document.getElementById("cpQ"))searchPaint();else{const b=document.getElementById("cpBody");if(b)b.innerHTML=galleryHTML()}}
function panelGo(id){if(!chatAll().some(x=>x.id===id))return toast("That one is only in your starred list now, the chat around it is gone.");sheetClose();chatJump(id)}

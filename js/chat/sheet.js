/* ---------- chat pop-up pages ----------
   chatSheet opens one page over the chat (send later, stickers and GIFs, search and the rest). Its buttons use data-act like
   everywhere else. Closes with ✕, Esc or a tap outside, and by itself when chat locks or you leave the tab. */
function chatSheet(id,title,html){
  sheetClose();popClose();const el=document.createElement("div");el.className="sheet csheet";el.id=id;el.setAttribute("role","dialog");el.setAttribute("aria-label",title);
  el.innerHTML=`<form autocomplete="off"><div class="row cshead"><h2 class="grow">${title}</h2><button type="button" class="x" data-act="sheetX" aria-label="Close">✕</button></div>${html}</form>`;
  document.body.appendChild(el);el.addEventListener("click",e=>{if(e.target===el)sheetClose()});el.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation()});return el}
const sheetClose=()=>document.querySelectorAll(".csheet").forEach(x=>x.remove());
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.querySelector(".csheet")&&!document.getElementById("picView")){e.preventDefault();e.stopPropagation();sheetClose()}},true);
/* chat isn't on screen (locked, signed out, another tab): nothing of it may stay up */
function sheetCheck(){if(!me||!rlOpen||tab!=="chat"||!ui.chatOpen||peek||chatOff()||myLock()){sheetClose();popClose();fxStop()}}

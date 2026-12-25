/* ---------- the little menu on a message, and the + menu ----------
   One floating panel next to whatever you held or tapped. Anything else closes it. */
function popMenu(at,html,cls=""){popClose();if(!at)return null;const el=document.createElement("div");el.className="cmenu "+cls;el.id="cMenu";
  el.innerHTML=`<div class="cmbox" role="menu">${html}</div>`;document.body.appendChild(el);
  el.addEventListener("click",e=>{if(e.target===el)popClose()});popMenu.at=at.getBoundingClientRect();popMenu.right=!!at.closest(".msg.me");popPlace();return el}
function popPlace(){const b=document.querySelector("#cMenu .cmbox"),r=popMenu.at;if(!b)return;const vv=window.visualViewport,top=vv?vv.offsetTop:0,H=top+(vv?vv.height:innerHeight),w=b.offsetWidth,h=b.offsetHeight;
  const y=r.bottom+6+h<H-8?r.bottom+6:r.top-6-h>top+8?r.top-6-h:Math.max(top+8,H-h-8),x=popMenu.right?r.right-w:r.left;
  b.style.top=y+"px";b.style.left=Math.max(8,Math.min(innerWidth-w-8,x))+"px"}
const popClose=()=>{const el=document.getElementById("cMenu");if(el)el.remove()};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("cMenu")){e.preventDefault();e.stopPropagation();popClose()}},true);
const popItem=(act,id,ic,txt,cls="")=>`<button type="button" role="menuitem" class="${cls}" data-act="${act}" data-id="${esc(id)}"><span aria-hidden="true">${ic}</span>${txt}</button>`;

function chatMenu(id){
  const x=chatAll().find(m=>m.id===id),m=document.querySelector(`#chatLog [data-mid="${CSS.escape(id)}"] .bub`);if(!x||x.s||!m)return;
  const my=myReact(id),pin=pinNow(),star=isStarred(id);
  popMenu(m,`<div class="cmre">${REACTS.map(e=>`<button type="button" class="${my===e?"on":""}" aria-pressed="${my===e}" data-act="chatReact" data-id="${esc(id)}|${e}" aria-label="React ${e}">${e}</button>`).join("")}<button type="button" data-act="chatReactMore" data-id="${esc(id)}" aria-label="More emojis">＋</button></div>`
    +popItem("cmReply",id,"↩","Reply")
    +(x.x&&!x.sk?popItem("cmCopy",id,"⧉","Copy"):"")
    +popItem("cmStar",id,star?"★":"☆",star?"Remove star":"Star")
    +(x.pend?"":pin&&pin.id===id?popItem("cmUnpin",id,"📌","Unpin"):popItem("cmPin",id,"📌","Pin to top"))
    +(canEdit(x)?popItem("cmEdit",id,"✎","Edit"):"")
    +(x.from===me&&!x.pend?popItem("cmUnsend",id,"🗑","Unsend","red"):""))}
function chatPlus(b){
  popMenu(b,popItem("trayOpen","stickers","😄","Stickers")+popItem("trayOpen","gifs","🎞","GIFs")+popItem("cpPhoto","","📷","Photo")
    +popItem("laterOpen","","🕐","Send later")
    +`<div class="cmfx"><small>Send with an effect</small>${Object.keys(FX).map(k=>`<button type="button" class="${ui.fx===k?"on":""}" data-act="fxPick" data-id="${k}">${FX_IC[k]} ${FX[k]}</button>`).join("")}</div>`)}
/* what the next message will do, shown above the box like a reply */
const xBar=(t,s,act)=>`<div class="rbar"><span class="grow"><b>${t}</b><span class="s">${s}</span></span><button type="button" data-act="${act}" aria-label="Cancel" title="Cancel">✕</button></div>`;
const extraBar=()=>(ui.fx?xBar(`${FX_IC[ui.fx]} ${FX[ui.fx]}`,"Plays when your next message lands","fxNone"):"")+(ui.at?xBar("🕐 Sends "+esc(laterTxt(ui.at)),"Write it, then hit Send","laterNone"):"");

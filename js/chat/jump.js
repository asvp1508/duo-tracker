/* ---------- jump buttons ----------
   ↓ shows when you've scrolled up, with how many new texts came in meanwhile. ↑ takes you to your first unread one: when you
   open chat with unread texts, a "New" line marks where they start (ui.un) until you leave the tab. */
let jumpFresh=0,jumpLow=0;
const jumpNear=el=>el.scrollHeight-el.scrollTop-el.clientHeight<120;
const fromDuo=()=>chatAll().filter(x=>x.from!==me);
/* id of the first unread text. Found once per visit, before opening the chat marks everything as read. */
function chatNewFrom(all){
  if(jumpFresh&&chatReady&&CHAT[me]){const r=CHAT[me].read||0,L=r?all.filter(x=>x.from!==me&&x.t>r):[];
    if(L.length){ui.un={id:L[0].id,n:L.length};jumpFresh=0}else if(Date.now()-jumpFresh>8e3)jumpFresh=0}
  return ui.un?ui.un.id:""}
function jumpPaint(){
  const el=document.getElementById("chatLog"),dn=document.getElementById("cjDown"),up=document.getElementById("cjUp");if(!el||!dn||!up)return;
  const L=fromDuo(),near=jumpNear(el);if(near||!jumpLow)jumpLow=L.length?L[L.length-1].t:1;
  const n=L.filter(x=>x.t>jumpLow).length;dn.hidden=near;dn.innerHTML=`↓${n?`<b>${n>99?"99+":n} new</b>`:""}`;
  const line=document.getElementById("chatNew"),above=ui.un&&(!line||line.getBoundingClientRect().bottom<el.getBoundingClientRect().top);
  up.hidden=!above;if(above)up.textContent="↑ "+(ui.un.n>99?"99+":ui.un.n)+" new"}
function jumpFirst(){const u=ui.un;if(!u)return;chatJump(u.id)}
function jumpDown(){const el=document.getElementById("chatLog");if(!el)return;const far=el.scrollHeight-el.scrollTop>6e3;el.scrollTo({top:el.scrollHeight,behavior:far?"instant":"smooth"})}
{let raf=0;document.addEventListener("scroll",e=>{if(e.target.id==="chatLog"&&!raf)raf=requestAnimationFrame(()=>{raf=0;jumpPaint()})},{passive:true,capture:true})}
/* a visit starts when you open the chat, or come back to the app with chat open */
let jumpTab="";
function jumpVisit(){const at=tab+!!ui.chatOpen;if(jumpTab===at)return;jumpTab=at;if(tab==="chat"&&ui.chatOpen){ui.un=null;jumpFresh=Date.now();jumpLow=0}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&tab==="chat"){ui.un=null;jumpFresh=Date.now()}
  else if(tab==="chat"&&document.getElementById("chatLog")){jumpFresh=jumpFresh&&Date.now();chatPaint()}},true);

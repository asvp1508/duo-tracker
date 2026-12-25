/* ---------- touching a message ----------
   tap: show its buttons · double-tap: heart · hold (or right-click): the menu · swipe right: reply */
const HOLD_MS=430,TAP2_MS=330;
{let tap={id:"",at:0},sw=null,hold=0,eat=0;
const msgAt=e=>e.target.closest&&e.target.closest(".chatlog .msg[data-mid]:not(.sys)");
const unpick=()=>document.querySelectorAll(".msg.sel").forEach(x=>x.classList.remove("sel"));
/* the click that follows a hold belongs to the hold */
document.addEventListener("click",e=>{if(eat&&Date.now()<eat){eat=0;e.preventDefault();e.stopPropagation()}},true);
document.addEventListener("click",e=>{const b=e.target.closest(".chatlog .msg:not(.sys) .bub"),m=b&&b.closest(".msg[data-mid]");
  if(!m||e.target.closest("a,button"))return;const id=m.dataset.mid,now=Date.now(),twice=tap.id===id&&now-tap.at<TAP2_MS;tap=twice?{id:"",at:0}:{id,at:now};
  if(twice){getSelection().removeAllRanges();unpick();react(id,"❤️");return}
  if(String(getSelection()||""))return;const on=m.classList.contains("sel");unpick();if(!on)m.classList.add("sel")});
document.addEventListener("contextmenu",e=>{const m=msgAt(e);if(!m||!e.target.closest(".brow"))return;
  if(sw||hold){e.preventDefault();return} /* a finger: our own hold timer opens it */
  if(e.target.closest("a,img")||String(getSelection()||""))return;e.preventDefault();chatMenu(m.dataset.mid)});
const drop=()=>{clearTimeout(hold);hold=0};
document.addEventListener("touchstart",e=>{drop();const m=msgAt(e);if(!m||e.touches.length!==1){sw=null;return}const t=e.touches[0];
  sw={m,row:m.querySelector(".brow"),x:t.clientX,y:t.clientY,dx:0,on:null};
  if(e.target.closest(".bub")&&!e.target.closest("a"))hold=setTimeout(()=>{hold=0;if(!sw||sw.on!==null)return;sw=null;eat=Date.now()+3e3;try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}chatMenu(m.dataset.mid)},HOLD_MS)},{passive:true});
document.addEventListener("touchmove",e=>{if(!sw||!sw.row)return;const t=e.touches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;
  if(sw.on===null&&(Math.abs(dx)>8||Math.abs(dy)>8)){sw.on=dx>0&&Math.abs(dx)>Math.abs(dy)*1.5;drop()}
  if(!sw.on)return;sw.dx=Math.max(0,Math.min(dx,90));sw.row.classList.add("drag");sw.row.style.transform=`translateX(${sw.dx}px)`},{passive:true});
const end=()=>{drop();if(eat)eat=Date.now()+350;if(!sw)return;const s=sw;sw=null;if(s.row){s.row.classList.remove("drag");s.row.style.transform=""}
  if(s.on&&s.dx>=60){ACT.chatReply(s.m.dataset.mid);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}};
document.addEventListener("touchend",end,{passive:true});document.addEventListener("touchcancel",end,{passive:true})}

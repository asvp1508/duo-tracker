const chatText=t=>esc(t).replace(/https:\/\/meet\.google\.com\/[a-z0-9-]{3,40}(?![\w-])/g,u=>`<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
const chatTime=t=>new Date(t).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
const RE_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const chatWhoIs=id=>id===me?"You":firstName(id)||"Them";
const clip=(t,n)=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1)+"…":t};
function chatQuote(r,byId){
  if(!r||typeof r!=="object"||typeof r.id!=="string")return "";
  const o=byId[r.id],who=o?o.from:typeof r.f==="string"&&r.f?chatFrom(r.f):"",gone=!o&&who&&CHAT[who]&&CHAT[who].uns&&+r.at<=CHAT[who].uns,txt=o?msgTxt(o):gone?"Unsent message":r.x;
  return `<button type="button" class="rq" data-act="chatJump" data-id="${esc(r.id)}" aria-label="Go to the message this replies to"><b>${esc(who?chatWhoIs(who):"Message")}</b><span>${esc(clip(txt||"Original message",140))}</span></button>`;
}
function chatReBar(){
  const r=ui.reply;if(!r)return "";
  return `<div class="rbar"><span class="grow"><b>Replying to ${esc(r.from===me?"yourself":firstName(r.from))}</b><span class="s">${esc(clip(r.x,120))}</span></span><button type="button" data-act="chatReplyX" aria-label="Cancel reply" title="Cancel reply">✕</button></div>`;
}
function chatRePaint(){const el=document.getElementById("chatRe");if(el)el.innerHTML=picBar()+chatReBar()}
function chatHTML(){
  if(!buddyIds().length)return `<p class="mute chatempty">Once your duo signs in, you can text each other here.</p>`;
  const all=chatAll();if(!all.length)return `<p class="mute chatempty">${!chatReady?"Loading messages…":chatClr()?"Chat cleared. New messages show up here.":"No messages yet. Say hi 👋"}</p>`;
  const list=ui.chatMore?all:all.slice(-CHAT_SHOW),multi=buddyIds().length>1;
  const lastMine=[...all].reverse().find(x=>x.from===me),seen=lastMine&&buddyIds().some(b=>CHAT[b]&&CHAT[b].read>=lastMine.t);
  const byId={};all.forEach(x=>{byId[x.id]=x});
  let out=all.length>list.length?`<button class="chatmore" data-act="chatMore">Show ${all.length-list.length} earlier</button>`:"",day="",prev=null;
  list.forEach(x=>{
    const d=dk(new Date(x.t));if(d!==day){day=d;prev=null;out+=`<div class="chatday">${d===calToday()?"Today":d===addDays(calToday(),-1)?"Yesterday":esc(niceDate(d))}</div>`}
    const mine=x.from===me,join=prev&&prev.from===x.from&&x.t-prev.t<3e5;
    if(x.s){out+=`<div class="msg sys"><span class="bub">${esc(mine?"You":firstName(x.from))} ${chatText(mine?x.x.replace(/\btheir messages\b/,"your messages"):x.x)}</span><small class="mt">${chatTime(x.t)}</small></div>`;prev=null;return}
    out+=`<div class="msg${mine?" me":""}${join?" join":""}${x.i?" pm":""}" data-mid="${esc(x.id)}">${!mine&&multi&&!join?`<small class="who2">${esc(firstName(x.from))}</small>`:""}<div class="brow"><span class="bub${x.i?" hp":""}${x.i&&!x.x&&!x.r&&!x.u?" po":""}">${chatQuote(x.r&&{...x.r,at:x.t},byId)}${x.u?`<span class="urg">❗ Important</span>`:""}${x.i?picHTML(x):""}${x.v&&x.v.id?vnHTML(x):""}${x.x?`<span class="bt">${chatText(x.x)}</span>`:""}</span><button type="button" class="rbtn" data-act="chatReply" data-id="${esc(x.id)}" aria-label="Reply" title="Reply">${RE_IC}</button>${mine&&!x.v&&!x.u&&!x.pend&&!(x.i&&!x.x)?`<button type="button" class="rbtn ebtn" data-act="chatEdit" data-id="${esc(x.id)}" aria-label="Edit" title="Edit">✎</button>`:""}</div><small class="mt">${chatTime(x.t)}${x.e?" · edited":""}${mine&&x===lastMine?(x.pend?" · Sending photo…":CHAT[me]&&CHAT[me].pending?" · Sending…":seen?" · Seen":""):""}</small></div>`;
    prev=x;
  });
  return out;
}
function chatPaint(bottom){
  chatBadge();const el=document.getElementById("chatLog");if(!el)return;
  const near=el.scrollHeight-el.scrollTop-el.clientHeight<120;el.innerHTML=chatHTML();
  if(bottom||near)el.scrollTop=el.scrollHeight;chatMarkRead();
}
function chatJump(id){
  const log=document.getElementById("chatLog");if(!log)return;const sel=`[data-mid="${CSS.escape(id)}"]`;let el=log.querySelector(sel);
  if(!el&&!ui.chatMore&&chatAll().some(m=>m.id===id)){ui.chatMore=true;log.innerHTML=chatHTML();el=log.querySelector(sel)}
  if(!el){toast("That message isn't here anymore");return}
  el.scrollIntoView({block:"center",behavior:"smooth"});el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1700);
}
/* tap a bubble to show its reply button; swipe a bubble right to reply (phone) */
document.addEventListener("click",e=>{const b=e.target.closest(".chatlog .msg:not(.sys) .bub");if(!b||e.target.closest("a,button"))return;if(String(getSelection()||""))return;const m=b.closest(".msg"),on=m.classList.contains("sel");document.querySelectorAll(".msg.sel").forEach(x=>x.classList.remove("sel"));if(!on)m.classList.add("sel")});
{let sw=null;
document.addEventListener("touchstart",e=>{const m=e.target.closest&&e.target.closest(".chatlog .msg:not(.sys)");if(!m||e.touches.length!==1){sw=null;return}const t=e.touches[0];sw={m,row:m.querySelector(".brow"),x:t.clientX,y:t.clientY,dx:0,on:null}},{passive:true});
document.addEventListener("touchmove",e=>{if(!sw||!sw.row)return;const t=e.touches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;if(sw.on===null&&(Math.abs(dx)>8||Math.abs(dy)>8))sw.on=dx>0&&Math.abs(dx)>Math.abs(dy)*1.5;if(!sw.on)return;sw.dx=Math.max(0,Math.min(dx,90));sw.row.classList.add("drag");sw.row.style.transform=`translateX(${sw.dx}px)`},{passive:true});
const end=()=>{if(!sw)return;const s=sw;sw=null;if(s.row){s.row.classList.remove("drag");s.row.style.transform=""}if(s.on&&s.dx>=60){ACT.chatReply(s.m.dataset.mid);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}};
document.addEventListener("touchend",end,{passive:true});document.addEventListener("touchcancel",end,{passive:true})}
function chatGrow(el){el.style.height="auto";el.style.height=Math.min(el.scrollHeight+2,140)+"px"}
function chatOpened(){const el=document.getElementById("chatLog");if(el)el.scrollTop=el.scrollHeight;const i=document.getElementById("chatIn");if(i&&i.value)chatGrow(i);chatMarkRead()}
V.chat=()=>{
  const b=buddyIds(),first=b[0]||"",lk=myLock(),bl=b.map(id=>[id,mgLock(buddies[id],id)]).filter(x=>x[1]);
  const head=`<div class="row chathead">${b.length?b.map(id=>`<span class="av b">${initial(id)}${pdot(id)}</span>`).join(""):`<span class="av b">?</span>`}<span class="grow"><b>${esc(chatWho())}</b><br><span class="pres" data-pres="${esc(first)}"></span></span>${first?callBtn(first):""}${first&&!lk?`<button class="clrbtn" data-act="chatClear" title="Clear chat" aria-label="Clear chat"${chatAll().length?"":" disabled"}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg><span>Clear</span></button>`:""}</div>`;
  if(lk){const imp=impFor(lk);return `<section class="card wide chat" data-item="chat">${head}${imp.length?`<div class="imppin">${imp.slice().reverse().map(x=>`<div class="impm"><div class="imph">❗ Important from ${esc(firstName(x.from))}<small>${chatTime(x.t)}</small></div><div class="impx">${x.s?esc(firstName(x.from))+" ":""}${chatText(msgTxt(x))}</div></div>`).join("")}</div>`:""}<div class="lockcard"><div class="lk">🔒</div><p class="mute" style="margin:10px 0 0">Chat's locked till you finish</p><p class="goal">${esc(lk.text)}</p><p class="mute" style="margin:0">Opens by itself at ${chatTime(lk.until)}. Anything ${esc(chatWho())} tags Important shows up here and on your study screen.</p>
   <div class="row"><button class="go" data-act="mgDone">✓ I finished it</button><button data-act="mgOff">Unlock anyway</button></div><p class="mute" style="font-size:12.5px;margin-top:10px">Unlock anyway opens chat now and tells ${esc(chatWho())} you did. Calls always work.</p></div></section>`}
  return `${oldBanner()}<section class="card wide chat" data-item="chat">${head}
  <div class="chatlog" id="chatLog" role="log" aria-live="polite" aria-label="Messages">${chatHTML()}</div>
  <div class="typing" id="chatTyping" aria-live="polite"></div>
  ${bl.map(([id,l])=>`<div class="lockban">🔒 <b>${esc(firstName(id))}</b> is working on a micro goal (“${esc(l.text)}”), so their chat's locked till about ${chatTime(l.until)}. Your messages wait for them. Tag <b>❗ Important</b> to break through (${Math.max(0,IMP_MAX-impUsed(id,l))} of ${IMP_MAX} left), or call.</div>`).join("")}
  <div id="chatPr">${prBar("chat")}</div><div id="chatRe">${ui.chatEdit?chatEditBar():picBar()+chatReBar()}</div>
  <form autocomplete="off" class="chatbar" data-form="chat">${b.length?`<label class="picbtn" title="Send a photo" aria-label="Send a photo"><input type="file" id="chatPic" accept="image/*"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.6"/><path d="M8.5 5l1.4-2h4.2l1.4 2"/></svg></label>`:""}<textarea id="chatIn" name="x" data-f="x" rows="1" maxlength="1000" placeholder="Message ${esc(b.length?firstName(first):"your duo")}" aria-label="Message"${b.length?"":" disabled"}>${esc(ui.chatDraft||"")}</textarea>${b.length?`<label class="impbtn${bl.length&&bl.every(([id,l])=>impUsed(id,l)>=IMP_MAX)?" off":""}" title="Mark important: it breaks through ${esc(chatWho())}'s study lock"><input type="checkbox" name="u" id="chatImp"${bl.length&&bl.every(([id,l])=>impUsed(id,l)>=IMP_MAX)?" disabled":""}><span>❗<b>Important</b></span></label>`:""}${b.length?`<button type="button" class="vnbtn" id="vnBtn" data-act="vnRec" aria-label="Record a voice note">🎤</button><button type="button" class="vnx" id="vnX" data-act="vnX" hidden aria-label="Cancel recording">✕</button>`:""}<button class="go"${b.length?"":" disabled"}>Send</button></form>
  <p class="mute chatfoot">Only you and ${esc(chatWho())} can read this. Enter sends, Shift+Enter for a new line. Hover a message and hit ↩ to reply to it. Paste or drop a photo to send it.</p></section>`;
};

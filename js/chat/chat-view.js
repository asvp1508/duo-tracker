const chatTime=t=>new Date(t).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
const RE_IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>';
const chatWhoIs=id=>id===me?"You":firstName(id)||"Them";
const clip=(t,n)=>{t=String(t||"").replace(/\s+/g," ").trim();return t.length>n?t.slice(0,n-1)+"…":t};
function chatQuote(r,byId){
  if(!r||typeof r!=="object"||typeof r.id!=="string")return "";
  const o=byId[r.id],who=o?o.from:typeof r.f==="string"&&r.f?chatFrom(r.f):"",gone=!o&&who&&chatGone(who,r.id,+r.at),txt=o?msgTxt(o):gone?"Unsent message":r.x;
  return `<button type="button" class="rq" data-act="chatJump" data-id="${esc(r.id)}" aria-label="Go to the message this replies to"><b>${esc(who?chatWhoIs(who):"Message")}</b><span>${esc(clip(txt||"Original message",140))}</span></button>`;
}
function chatReBar(){
  const r=ui.reply;if(!r)return "";
  return `<div class="rbar"><span class="grow"><b>Replying to ${esc(r.from===me?"yourself":firstName(r.from))}</b><span class="s">${esc(clip(r.x,120))}</span></span><button type="button" data-act="chatReplyX" aria-label="Cancel reply" title="Cancel reply">✕</button></div>`;
}
function chatRePaint(){const el=document.getElementById("chatRe");if(el)el.innerHTML=picBar()+chatReBar()+extraBar()}
/* the conversation as a list of pieces, one element each, so a repaint only touches what changed */
function chatParts(){
  if(!buddyIds().length)return [`<p class="mute chatempty">Once your duo signs in, you can text each other here.</p>`];
  const all=chatAll(),wait=laterHTML();if(!all.length&&!wait.length)return [`<p class="mute chatempty">${!chatReady?"Loading messages…":chatClr()?"Chat cleared. New messages show up here.":"No messages yet. Say hi 👋"}</p>`];
  const list=ui.chatMore?all:all.slice(-CHAT_SHOW),mine=all.filter(x=>x.from===me),last=mine[mine.length-1],un=chatNewFrom(all);
  const c={byId:Object.fromEntries(all.map(x=>[x.id,x])),multi:buddyIds().length>1,last,seen:last&&buddyIds().some(b=>CHAT[b]&&CHAT[b].read>=last.t)};
  const out=all.length>list.length?[`<button class="chatmore" data-act="chatMore">Show ${all.length-list.length} earlier</button>`]:[];let day="",prev=null;
  list.forEach(x=>{
    const d=dk(new Date(x.t));if(d!==day){day=d;prev=null;out.push(`<div class="chatday">${d===calToday()?"Today":d===addDays(calToday(),-1)?"Yesterday":esc(niceDate(d))}</div>`)}
    if(x.id===un){prev=null;out.push(`<div class="chatnew" id="chatNew"><span>New</span></div>`)}
    out.push(x.s?sysHTML(x):msgHTML(x,c,!!prev&&!prev.s&&prev.from===x.from&&x.t-prev.t<3e5));prev=x;
  });
  return out.concat(wait);
}
const chatHTML=()=>(chatHTML.p=chatParts()).join("");
/* swap only the pieces that changed: pictures, GIFs and stickers that are already there don't blink or restart */
function chatDraw(el){
  const was=el.parts||[],now=chatParts();el.parts=now;if(!was.length||was.length!==el.children.length){el.innerHTML=now.join("");return}
  let a=0,z=0;while(a<was.length&&a<now.length&&was[a]===now[a])a++;
  while(z<was.length-a&&z<now.length-a&&was[was.length-1-z]===now[now.length-1-z])z++;
  const next=el.children[was.length-z]||null;for(let i=was.length-z-1;i>=a;i--)el.children[i].remove();
  const t=document.createElement("template");t.innerHTML=now.slice(a,now.length-z).join("");el.insertBefore(t.content,next);
}
function chatPaint(bottom){
  chatBadge();chatRowPaint();const el=document.getElementById("chatLog");if(!el)return;
  const near=el.scrollHeight-el.scrollTop-el.clientHeight<120;chatDraw(el);
  if(bottom||near)el.scrollTop=el.scrollHeight;chatAfter();chatMarkRead();
}
function chatAfter(){pinPaint();fxCheck();jumpPaint()}
function chatJump(id){
  if(chatShut())chatOpen();
  const log=document.getElementById("chatLog");if(!log)return;const sel=`[data-mid="${CSS.escape(id)}"]`;let el=log.querySelector(sel);
  if(!el&&!ui.chatMore&&chatAll().some(m=>m.id===id)){ui.chatMore=true;chatDraw(log);el=log.querySelector(sel)}
  if(!el){toast("That message isn't here anymore");return}
  const far=Math.abs(el.offsetTop-log.offsetTop-log.scrollTop)>4e3;el.scrollIntoView({block:"center",behavior:far?"instant":"smooth"});el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),1700);
}

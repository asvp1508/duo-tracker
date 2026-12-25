/* ---------- send later ----------
   A scheduled message is saved right away in the sender's chat doc under q, with the time it should appear. Both apps show it
   once that time comes (chatDue in chat.js), so it arrives on time even if the sender's app is closed. The sender's app moves
   it into the normal messages the next time it's open. Until then only the sender sees it, at the bottom of the chat. */
const LATER_MAX=20;
const laterList=()=>((CHAT[me]||{}).q||[]).filter(x=>+x.t>Date.now()).sort((p,q)=>p.t-q.t);
const laterTxt=t=>{const d=dk(new Date(t)),n=calToday();return (d===n?"today":d===addDays(n,1)?"tomorrow":niceDate(d))+" at "+chatTime(t)};
function laterAdd(msg){
  const mine=CHAT[me];if(msg.t<=Date.now()+5e3){toast("That time already passed. Pick a later one.");return false}
  if(laterList().length>=LATER_MAX){toast("You have "+LATER_MAX+" messages waiting already");return false}
  mine.q=(mine.q||[]).concat(msg);chatRef().set({json:"[]",q:firebase.firestore.FieldValue.arrayUnion(msg)},{merge:true}).catch(chatFail);
  chatPaint(true);laterWait();toast("Set for "+laterTxt(msg.t));return true}
/* cancel, or send it this second */
function laterDrop(id,now){
  const mine=CHAT[me],x=((mine||{}).q||[]).find(m=>m.id===id);if(!x||!db)return;const F=firebase.firestore.FieldValue,up={json:"[]",q:F.arrayRemove(x)};
  mine.q=mine.q.filter(m=>m.id!==id);if(now){const m={...x,t:Date.now()};mine.m=mine.m.concat(m);up.m=F.arrayUnion(m);if(m.fx)setTimeout(()=>fxPlay(m),50);lpGo(m)}
  chatRef().set(up,{merge:true}).catch(chatFail);chatPaint(now);if(!now)toast("Cancelled. It won't be sent.")}
const laterHTML=()=>laterList().map(x=>`<div class="msg me wait"><div class="brow"><span class="bub"><span class="bt">${chatText(x.x)}</span></span></div><small class="mt">🕐 Sends ${esc(laterTxt(x.t))} · <button type="button" class="fxre" data-act="laterNow" data-id="${esc(x.id)}">Send now</button> · <button type="button" class="fxre" data-act="laterX" data-id="${esc(x.id)}">Cancel</button></small></div>`);
/* wake up when the next one is due, mine or my duo's */
let laterT=0;
function laterWait(){clearTimeout(laterT);const n=Object.values(CHAT).flatMap(c=>c.q||[]).map(x=>+x.t-Date.now()).filter(d=>d>0);laterT=setTimeout(laterTick,Math.max(500,Math.min(6e4,...n)+150))}
function laterTick(){
  try{for(const id in CHAT){const c=CHAT[id],old={...c};if(!(c.q||[]).length)continue;
    const due=chatDue(c);if(due.length){if(id===me)chatPaint(true);else if(!movedTo[id])chatNews(id,old)}
    if(id===me&&c.server&&db){const done=c.q.filter(x=>+x.t<=Date.now());if(done.length){const F=firebase.firestore.FieldValue,have=c.m;c.q=c.q.filter(x=>!done.includes(x));
      chatRef().set({json:"[]",m:F.arrayUnion(...done.map(x=>have.find(m=>m.id===x.id)||x)),q:F.arrayRemove(...done)},{merge:true}).catch(()=>{});done.forEach(lpGo)}}}
  }catch(e){}laterWait()}
laterWait();

const laterLocal=t=>{const d=new Date(t);return dk(d)+"T"+pad(d.getHours())+":"+pad(d.getMinutes())};
function laterOpen(){
  const now=Date.now(),at=(add,h)=>{const d=new Date();d.setDate(d.getDate()+add);d.setHours(h,0,0,0);return d.getTime()};
  const q=[["In 1 hour",now+36e5],["Tonight, 8 PM",at(0,20)],["Tomorrow, 7 AM",at(1,7)],["Tomorrow, 4 PM",at(1,16)]].filter(x=>x[1]>now+6e4);
  chatSheet("laterSheet","Send later",`<p class="mute">Pick when it shows up for ${esc(chatWho())}. It arrives even if your app is closed.</p><div class="lqs">${q.map(([n,t])=>`<button type="button" data-act="laterSet" data-id="${t}">${n}</button>`).join("")}</div>
  <label>Or your own time<br><input type="datetime-local" id="laterAt" min="${laterLocal(now+6e4)}" value="${laterLocal(ui.at||now+72e5)}"></label><button type="button" class="go" data-act="laterSet">Use this time</button>`)}

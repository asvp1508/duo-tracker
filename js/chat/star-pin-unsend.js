/* ---------- star, pin and unsend one message ----------
   Stars (st) are my own list and keep a copy, so a starred text stays even after old messages are trimmed.
   A pin is shared: whoever pinned or unpinned last wins. Unsending takes the message out of my doc and notes its id (ux),
   so stars, pins and replies that point at it can tell it was taken back. */
const STAR_MAX=200;
const msgCopy=x=>{const c={t:x.t,f:x.from,x:x.x};["i","v","sk","g"].forEach(k=>{if(x[k])c[k]=x[k]});return c};
/* taken back by the person who sent it */
const chatGone=(from,id,t)=>{const c=CHAT[from];return !!c&&((!!c.ux&&c.ux.has(id))||(!!c.uns&&+t<=c.uns))};
const isStarred=id=>!!((CHAT[me]||{}).st||{})[id];
const starList=()=>{const all=Object.fromEntries(chatAll().map(x=>[x.id,x]));
  return Object.entries((CHAT[me]||{}).st||{}).filter(([id,c])=>c&&+c.t>0&&typeof c.x==="string"&&!chatGone(chatFrom(String(c.f)),id,c.t)).map(([id,c])=>all[id]||{...c,id,from:chatFrom(String(c.f)),old:1}).sort((p,q)=>q.t-p.t)};
function star(id){
  const mine=CHAT[me],on=isStarred(id),x=chatAll().find(m=>m.id===id);if(!mine||!db||(!x&&!on))return;
  if(!on&&Object.keys(mine.st||{}).length>=STAR_MAX)return toast("You have "+STAR_MAX+" starred texts. Remove a few first.");
  const c=on?null:msgCopy(x);mine.st={...mine.st};if(on)delete mine.st[id];else mine.st[id]=c;
  chatRef().set({json:"[]",st:{[id]:c||firebase.firestore.FieldValue.delete()}},{merge:true}).catch(()=>toast("Couldn't save that star. Check your connection."));
  chatPaint();toast(on?"Star removed":"Starred ⭐ Find it under Search → Starred")}

function pinNow(){
  let p=null;for(const c in CHAT){const f=chatFrom(c),q=CHAT[c].pin;if((f===me||buddies[f])&&q&&+q.at>0&&(!p||+q.at>+p.at))p=q}
  if(!p||!p.id||typeof p.x!=="string"||+p.t<=chatClr())return null;const f=chatFrom(String(p.f));return chatGone(f,p.id,p.t)?null:{...p,f}}
function pinSet(x){
  const mine=CHAT[me];if(!mine||!db)return;const now=pinNow(),p={at:Math.max(Date.now(),now?+now.at+1:0),id:x?x.id:"",f:x?x.from:"",t:x?x.t:0,x:x?clip(msgTxt(x),300):""};mine.pin=p;
  chatRef().set({json:"[]",pin:p},{merge:true}).catch(()=>toast("Couldn't save the pin. Check your connection."));pinPaint();toast(x?"Pinned for both of you":"Unpinned for both of you")}
function pinHTML(){const p=pinNow();if(!p)return "";const live=chatAll().find(m=>m.id===p.id);
  return `<div class="cpin"><span aria-hidden="true">📌</span><button type="button" class="grow" data-act="chatJump" data-id="${esc(p.id)}" title="Go to the pinned message"><b>${esc(chatWhoIs(p.f))}</b> ${esc(clip(live?msgTxt(live):p.x,160))}</button><button type="button" class="x" data-act="cmUnpin" aria-label="Unpin for both of you" title="Unpin for both of you">✕</button></div>`}
function pinPaint(){const el=document.getElementById("chatPin"),h=pinHTML();if(el&&el.was!==h){el.was=h;el.innerHTML=h}}

function unsend(id){
  const mine=CHAT[me],x=mine&&mine.m.find(m=>m.id===id);if(!x||!db)return;const F=firebase.firestore.FieldValue;
  mine.m=mine.m.filter(m=>m.id!==id);mine.q=(mine.q||[]).filter(m=>m.id!==id);mine.ux=new Set(mine.ux).add(id);
  if(ui.reply&&ui.reply.id===id)ui.reply=null;if(ui.chatEdit&&ui.chatEdit.id===id)ACT.chatEditX();
  chatRef().set({json:"[]",m:F.arrayRemove(x),q:F.arrayRemove(x),ux:F.arrayUnion(id),lp:{[id]:F.delete()},rx:{[id]:F.delete()},st:{[id]:F.delete()}},{merge:true}).then(()=>toast("Unsent for both of you")).catch(()=>toast("Couldn't unsend that. Check your connection."));
  if(mine.st)delete mine.st[id];if(x.i)picRef(me,id).delete().catch(()=>{});if(x.v)vnRef(me,x.v.id).delete().catch(()=>{});
  chatRePaint();chatPaint()}
/* photos and voice notes either of us starred: the 30-day clean-up leaves them alone */
function starKept(){const s=new Set();for(const c in CHAT)for(const [id,x] of Object.entries(CHAT[c].st||{})){s.add("ph-"+id);if(x&&x.v)s.add("vn-"+x.v.id)}return s}

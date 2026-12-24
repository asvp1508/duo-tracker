/* ---------- micro goals: opt-in chat lock ----------
   Off unless you turn it on in Settings (each person for themselves). It only ever locks during a study session you
   started with a micro goal, while the timer is running. It opens when: you tick the goal off, you hit Unlock anyway
   (your duo gets told), you pause / go on break / stop, the focus block runs out (+10 min), or 2 hours after the goal was set.
   While locked: no chat, no unread count anywhere, no message toasts. Messages your duo tags Important (u:1, calls too) still
   break through: pinned on the lock card and popped up over the study screen. They don't open the chat, and a sender gets
   IMP_MAX of them per locked session so the tag can't become a way around the lock. */
const IMP_MAX=3;
const impSeenKey=()=>"duoTracker.imp."+me;
function impSeen(){try{return JSON.parse(localStorage.getItem(impSeenKey())||"[]")}catch(e){return []}}
function impAck(ids){const a=[...new Set(impSeen().concat(ids))].slice(-200);try{localStorage.setItem(impSeenKey(),JSON.stringify(a))}catch(e){}}
// important messages to me since my current lock started (newest last, at most IMP_MAX per sender)
function impFor(lk){if(!lk)return [];const a=[];for(const id of buddyIds()){const c=CHAT[id];if(!c)continue;c.m.filter(x=>x.u&&+x.t>lk.at).slice(0,IMP_MAX).forEach(x=>a.push({...x,from:id}))}return a.sort((p,q)=>p.t-q.t)}
// how many Important tags I've used on a buddy's current lock
const impUsed=(id,l)=>l?((CHAT[me]||{m:[]}).m.filter(x=>x.u&&!x.s&&+x.t>l.at).length):0;
function impPop(){
  const old=document.getElementById("impPop"),lk=myLock(),seen=new Set(impSeen()),x=impFor(lk).filter(m=>!seen.has(m.id)).pop();
  if(!x||!(focusOn||deskOn)){if(old)old.remove();return}
  if(old&&old.dataset.id===x.id)return;if(old)old.remove();
  const f=document.querySelector("#focus,#desk");if(!f)return;const el=document.createElement("div");el.className="imppop";el.id="impPop";el.dataset.id=x.id;el.setAttribute("role","alert");
  el.innerHTML=`<div class="imph">❗ Important from ${esc(firstName(x.from))}<small>${chatTime(x.t)}</small></div><div class="impx">${chatText(msgTxt(x))}</div><div class="row"><span class="grow mute" style="font-size:12.5px">The rest of chat stays locked</span><button class="go" data-act="impOk" data-id="${esc(x.id)}">Got it</button></div>`;
  f.appendChild(el);ping("imp");try{navigator.vibrate&&navigator.vibrate([60,40,60])}catch(e){}}
const MG_MAX=120*6e4,MG_CAP_TXT="or till this focus block runs out (2 hours at most)";
function focusMinOf(X,t){if(t&&t.method==="custom"){const c=X.customM||{};return Math.max(5,Math.min(180,+c.f||30))}return (METHODS.find(m=>m.id===(t&&t.method))||METHODS[0]).focus}
function mgLock(X,id){if(!X||!X.mgOn||X.chatOff)return null;const g=X.sess&&X.sess.mg,t=X.timer;
  if(!g||!g.text||g.done||g.off||!t||t.cat!=="Study"||!(+g.at>0))return null;
  const until=Math.min(g.at+MG_MAX,t.start-(t.acc||0)+(focusMinOf(X,t)+10)*6e4);if(Date.now()>=until)return null;
  // important messages break through on their own (pinned + popup) but never open the rest of the chat
  return {text:g.text,until,at:g.at}}
const myLock=()=>mgLock(S,me);
const chatLockKey={};
const capW=()=>{const w=chatWho();return w.charAt(0).toUpperCase()+w.slice(1)};
const chatWho=()=>buddyIds().map(firstName).filter(Boolean).join(" & ")||"your duo";
const chatClr=()=>(CHAT[me]&&CHAT[me].clr)||0;
function chatAll(){const a=[],c=chatClr(),got=new Set();for(const id in CHAT){const f=chatFrom(id);if(f===me||buddies[f])CHAT[id].m.forEach(x=>{if(+x.t>c&&!got.has(x.id)){got.add(x.id);a.push({...x,from:f})}})}PEND.forEach(x=>{if(!a.some(m=>m.id===x.id))a.push({...x,from:me,pend:1})});return a.sort((p,q)=>p.t-q.t||(p.id<q.id?-1:1))}
function chatUnread(){if(!chatReady||!CHAT[me])return 0;const r=CHAT[me].read||0;let n=0;for(const id in CHAT)if(id!==me&&buddies[id])n+=CHAT[id].m.filter(x=>+x.t>r&&+x.t>chatClr()).length;return n}
function chatBadge(){const n=chatOff()||myLock()?0:chatUnread(),b=document.getElementById("chatBadge");if(b)b.textContent=n?(n>99?"99+":String(n)):"";document.title=(n?"("+n+") ":"")+"Duo Tracker"}
function chatMarkRead(){
  if(tab!=="chat"||peek||document.visibilityState!=="visible"||!db||!me||!chatReady||!CHAT[me])return;
  let t=0;for(const id in CHAT)if(id!==me)CHAT[id].m.forEach(x=>{if(+x.t>t)t=+x.t});
  if(t>(CHAT[me].read||0)&&t>chatReadSent){chatReadSent=t;CHAT[me].read=t;chatRef().set({json:"[]",read:t},{merge:true}).catch(()=>{chatReadSent=0})}
  chatBadge();
}
function chatSend(text,o){
  const pic=o&&o.pic;text=String(text).trim().slice(0,1000);if(!text&&!(o&&o.v)&&!pic)return false;
  if(!db||!me||!chatReady){toast("Chat is still connecting, try again in a second");return false}
  if(!(o&&o.s)||(navigator.userActivation&&navigator.userActivation.isActive))presUse();
  const msg={id:uid()+uid().slice(0,4),t:Date.now(),x:text,...(pic?{i:{w:pic.w,h:pic.h,...(pic.g?{g:1}:{})}}:{}),...(o&&o.u?{u:1}:{}),...(o&&o.v&&o.v.id?{v:{id:String(o.v.id).slice(0,40),d:Math.round(+o.v.d||0)}}:{}),...(o&&o.s?{s:1}:{}),...(o&&o.r&&o.r.id?{r:{id:String(o.r.id).slice(0,40),f:String(o.r.from||"").slice(0,128),x:String(o.r.x||"").slice(0,140)}}:{})},mine=CHAT[me]||(CHAT[me]={m:[],read:0});
  if(pic)return picSend(msg,pic);
  if(mine.server&&mine.m.length>=CHAT_MAX){mine.m=mine.m.concat(msg).slice(-(CHAT_MAX-200));chatRef().set({json:"[]",m:mine.m},{merge:true}).catch(chatFail)}
  else{mine.m=mine.m.concat(msg);chatRef().set({json:"[]",m:firebase.firestore.FieldValue.arrayUnion(msg)},{merge:true}).catch(chatFail)}
  mine.pending=true;chatPaint(true);return true;
}
function chatFail(e){toast(e&&e.code==="permission-denied"?"Couldn't send: this account isn't allowed to write":"Couldn't send that message. Check your connection.")}

/* ---------- chat: text your duo ----------
   Your messages live in your own doc people/<uid>/parts/chat {json:"[]", m:[{id,t,x}], read}, so the existing rules cover it
   (you write only your own, your duo can read it). The app merges both people's m into one conversation.
   json:"[]" is there on purpose: older app versions treat every parts doc as data and leave it alone only when json is "[]".
   read = time of the newest message from your duo that you've seen (drives the unread badge and "Seen").
   Also in there, each written only by its owner: rx reactions {message id: emoji}, st starred {id: copy}, pin {id,at,...},
   ux ids I unsent, lp link previews {id: {u,t,s,i}}, q messages waiting for their time (send-later.js),
   la and lr when each reached the server (deliver.js). */
const CHAT={},CHAT_MAX=800,CHAT_SHOW=150;let chatReadSent=0,chatReady=false;
const chatRef=()=>db.doc("people/"+me+"/parts/chat");
const chatMsgs=a=>(Array.isArray(a)?a:[]).filter(x=>x&&x.id&&typeof x.x==="string"&&+x.t>0);
const chatMap=o=>o&&typeof o==="object"&&!Array.isArray(o)?o:{};
/* q messages whose time has come count as normal messages for everyone, even before the sender's app opens again */
function chatDue(c){const got=new Set(c.m.map(x=>x.id)),due=c.q.filter(x=>+x.t<=Date.now()&&!got.has(x.id));if(due.length)c.m=c.m.concat(due).sort((p,q)=>p.t-q.t);return due}
function chatTake(id,doc){const d=doc&&doc.exists?doc.data()||{}:{},md=doc&&doc.metadata;
  CHAT[id]={m:chatMsgs(d.m),q:chatMsgs(d.q),read:+d.read||0,clr:+d.clr||0,uns:+d.uns||0,rx:chatMap(d.rx),st:chatMap(d.st),pin:chatMap(d.pin),lp:chatMap(d.lp),la:chatMap(d.la),lr:chatMap(d.lr),ux:new Set(Array.isArray(d.ux)?d.ux:[]),pending:!!(md&&md.hasPendingWrites),server:!!(md&&!md.fromCache)};
  chatDue(CHAT[id]);laterWait()}
function chatListen(){return chatRef().onSnapshot({includeMetadataChanges:true},d=>{const was=CHAT[me];chatTake(me,d);if(was&&was.server&&!CHAT[me].server)CHAT[me].server=true;chatReady=true;chatPaint()},e=>{chatReady=true;chatPaint();liveErr(e)})}
function chatIn(id,doc){const old=CHAT[id];chatTake(id,doc);chatNews(id,old)}
/* something from my duo changed: ring, pop up, repaint */
function chatNews(id,old){
  if(old&&chatReady&&id!==me&&buddyIds().includes(id)&&(tab!=="chat"||chatShut()||document.visibilityState!=="visible")){const top=Math.max(0,...old.m.map(x=>+x.t)),r=(CHAT[me]||{}).read||0,nw=CHAT[id].m.filter(x=>+x.t>top&&+x.t>r);
    const lk=myLock(),sh=lk?nw.filter(x=>impFor(lk).some(m=>m.id===x.id)):nw,lx=sh[sh.length-1];
    /* While the app sits on its passcode screen, say who wrote but never what. Same while the chat is closed on its list. A study lock already hides all but Important. */
    const tx=lx?(rlOpen&&!chatShut()?(msgTxt(lx).length>80?msgTxt(lx).slice(0,80)+"…":msgTxt(lx)):"New message"):"";
    if(lx&&!chatOff()&&(tab!=="chat"||chatShut()||lx.u)&&!(lk&&focusOn))toast((lx.u?"❗ Important from ":"💬 ")+firstName(id)+": "+tx);
    if(lx&&!chatOff()){ping(lx.u?"imp":"msg");if(chatPop())osNotify((lx.u?"❗ Important from ":"")+firstName(id),sh.length>1&&rlOpen&&!chatShut()?tx+" (+"+(sh.length-1)+" more)":tx,"chat-"+id)}}
  if(old&&chatReady&&myLock()&&tab==="chat"&&!peek&&CHAT[id].m.length!==old.m.length)render();
  impPop();reactNews(id,old);
  chatPaint();if(tab==="today"&&!peek&&old&&chatUnread()&&!myLock())render();
}
const chatOff=()=>!!S.chatOff;

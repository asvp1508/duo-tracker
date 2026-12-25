/* ---------- alerts when the app is closed: telling the sender to look ----------
   When a text or call of yours has reached Firestore, open the sender's address so your duo's phone rings within seconds.
   It only says "look now"; the sender reads Firestore itself. If this gets lost, its own 5-minute check finds the text. */
function pushTell(kind){const url=pushUrl();if(!url||!me)return Promise.resolve(null);
  return fetch(url,{method:"POST",body:kind,keepalive:true}).then(r=>r.json()).catch(()=>null)}

/* Texts: only the device that sent one tells, and only once Firestore has it (no longer pending). */
let pushTop=0,pushWait=false;
function pushChatSeen(){const c=CHAT[me];if(!c)return;const top=c.m.reduce((a,x)=>Math.max(a,+x.t),0);
  if(!pushTop&&!c.pending){pushTop=top||1;return}
  if(top>pushTop&&c.pending)pushWait=true;
  if(top>pushTop&&!c.pending){pushTop=top;if(pushWait){pushWait=false;pushTell("chat")}}}
{const take=chatTake;chatTake=(id,doc)=>{take(id,doc);if(id===me)pushChatSeen()}}

/* Calls: tell when the ring is saved, then every 10 seconds while it rings so the phone keeps ringing. */
{const write=vcWrite;vcWrite=async o=>{const r=await write(o);if(o&&o.st==="ring"&&!o.re)pushRing(o.id,0);return r}}
function pushRing(id,n){if(n>5||!vc||vc.id!==id||vc.st!=="ring")return;pushTell("call");setTimeout(()=>pushRing(id,n+1),1e4)}

/* The service worker got an alert and asks if this open tab already showed it (or already has it on screen). */
function pushHave(d){
  if(document.visibilityState!=="visible"&&!osNotifyOn())return false;
  if(d.kind==="call")return !!(vc&&vc.id===d.id);
  if(document.visibilityState!=="visible"&&!chatPop())return false;
  return Object.keys(CHAT).some(k=>k!==me&&CHAT[k].m.some(x=>x.id===d.id))}
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{const d=e.data||{};
  if(d.duoPush&&e.ports[0])e.ports[0].postMessage(pushHave(d.duoPush));
  if(d.duoGo&&TABS.some(t=>t[0]===d.duoGo))location.hash=d.duoGo});

/* Back in the app: old alerts have done their job. */
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible"||!swReg||!swReg.getNotifications)return;
  swReg.getNotifications().then(L=>L.forEach(n=>{if(/^duo-(chat-|call|due|test)/.test(n.tag))n.close()})).catch(()=>{})});

async function pushTest(){toast("Sending a test. Lock your phone or close Duo to see it land");
  try{await pushDoc().set({test:Date.now()},{merge:true})}catch(e){return toast("Couldn't reach Firestore. Check your connection")}
  const r=await pushTell("test");
  toast(!r?"The sender didn't answer. Check its web app link and that access is set to Anyone":!r.ok?"The sender had a problem: "+r.err:r.sent?"Test sent":"The sender found no device with alerts on. Turn them off and on again here")}

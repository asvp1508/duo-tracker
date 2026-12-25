/* ---------- alerts when the app is closed: this device ----------
   - This device asks for permission, gets a Firebase Cloud Messaging token (needs the project's Web Push key) and keeps it in
     people/<you>/private/push {tokens:[{t,at,dev}], set, tz, test}, which only you and the sender can read.
   - The sender is a Google Apps Script (push-sender/). push-tell.js pokes it when you text or call; js/push/sw-push.js shows
     what it sends. S.vapid = the Web Push key and S.pushUrl = the sender's address; your duo's copy works for you too.
   - S.pushSet = {chat,call,due,show}: which alerts you want (missing = on) and show = put the words of a text in the alert.
   - iPhone: only works from the Home Screen app, iOS 16.4 or later. */
const pushFrom=(k,ok)=>[S[k]].concat(buddyIds().map(id=>buddies[id]&&buddies[id][k])).find(v=>typeof v==="string"&&ok.test(v))||"";
const PUSH_KEY_RE=/^[A-Za-z0-9_-]{60,120}$/,PUSH_URL_RE=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
const pushKey=()=>pushFrom("vapid",PUSH_KEY_RE),pushUrl=()=>pushFrom("pushUrl",PUSH_URL_RE);
const pushOn=()=>lsGet(".push",null);
const pushSet=()=>S.pushSet||{};
const pushDev=()=>{const u=navigator.userAgent;return /iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Android/.test(u)?"Android":/Mac/.test(u)?"Mac":/Windows/.test(u)?"Windows":/CrOS/.test(u)?"Chromebook":"device"};
const pushIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const pushStandalone=()=>!!(matchMedia("(display-mode: standalone)").matches||navigator.standalone);
const pushDoc=()=>rfCol().doc("push");
function pushLib(){if(window.firebase&&firebase.messaging)return Promise.resolve();return new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js";s.onload=ok;s.onerror=()=>no(new Error("Couldn't load the notification library"));document.head.appendChild(s)})}
async function pushToken(){await pushLib();const reg=swReg||await navigator.serviceWorker.ready;const t=await firebase.messaging().getToken({vapidKey:pushKey(),serviceWorkerRegistration:reg});if(!t)throw new Error("No token");return t}
/* what the sender needs to know about you, next to your devices */
const pushMirror=()=>({set:pushSet(),tz:Intl.DateTimeFormat().resolvedOptions().timeZone||"America/New_York"});
const pushKeep=t=>pushDoc().set({tokens:firebase.firestore.FieldValue.arrayUnion({t,at:Date.now(),dev:pushDev()}),...pushMirror()},{merge:true}).then(()=>lsSet(".push",{t,at:Date.now()}));
async function pushDrop(t){const d=await pushDoc().get(),L=((d.exists&&d.data().tokens)||[]).filter(x=>x.t!==t);await pushDoc().set({tokens:L},{merge:true})}

async function pushEnable(){
  if(!pushKey())return toast("The one-time setup isn't done yet. The steps are in this card");
  if(!("Notification" in window)||!("serviceWorker" in navigator))return toast(pushIOS()&&!pushStandalone()?"On iPhone, add the app to your Home Screen first, then open it from there":"This browser can't show alerts");
  const perm=await Notification.requestPermission();if(perm!=="granted")return toast("Notifications are blocked for this site. Allow them in the browser settings");
  try{await pushKeep(await pushToken());pushTell("set");render();toast("Alerts are on for this "+pushDev())}
  catch(e){logL("push",e&&(e.code||e.message));toast("Couldn't turn on alerts: "+((e&&(e.code||e.message))||"unknown error"))}}
async function pushDisable(){const p=pushOn();if(!p)return;try{await pushLib();await firebase.messaging().deleteToken()}catch(e){}
  try{await pushDrop(p.t);pushTell("set")}catch(e){}lsSet(".push",null);render();toast("Alerts are off for this device")}

/* Google can swap a device's token, and you can travel: check both a little after the app opens. */
setTimeout(async()=>{const p=pushOn();if(!p||!db||!pushKey()||!("Notification" in window)||Notification.permission!=="granted")return;
  try{const t=await pushToken();if(t===p.t)return await pushDoc().set(pushMirror(),{merge:true});await pushKeep(t);await pushDrop(p.t);pushTell("set")}catch(e){logL("push",e&&(e.code||e.message))}},15e3);

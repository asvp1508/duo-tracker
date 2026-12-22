/* ================= Dec 19: push notifications when the app is closed ================= *
   How it fits together:
   - This device asks for notification permission, gets a Firebase Cloud Messaging token (needs the project's
     Web Push key, PUSH_VAPID below or pasted in Settings) and stores it in people/<you>/private/push {tokens:[{t,at,dev}]}
     (owner-only, like reflections).
   - push-sender.gs (Google Apps Script, runs every minute) reads new chat messages with a service account and sends
     a push to the other person's tokens. While the app is open and on screen you get the in-app sound instead.
   - iPhone: only works from the Home Screen app (Share → Add to Home Screen), iOS 16.4 or later. */
const PUSH_VAPID="";
const pushKey=()=>PUSH_VAPID||S.vapid||buddyIds().map(id=>buddies[id].vapid).find(v=>typeof v==="string"&&v)||"";
const pushOn=()=>lsGet(".push",null);
const pushDev=()=>{const u=navigator.userAgent;return /iPhone/.test(u)?"iPhone":/iPad/.test(u)?"iPad":/Android/.test(u)?"Android":/Mac/.test(u)?"Mac":/Windows/.test(u)?"Windows":"Device"};
const pushIOS=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const pushStandalone=()=>!!(matchMedia("(display-mode: standalone)").matches||navigator.standalone);
function pushLib(){if(window.firebase&&firebase.messaging)return Promise.resolve();return new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js";s.onload=ok;s.onerror=()=>no(new Error("Couldn't load the notification library"));document.head.appendChild(s)})}
async function pushEnable(){const key=pushKey();if(!key)return toast("Push isn't set up yet. See the steps in this card");
  if(!("Notification" in window)||!("serviceWorker" in navigator))return toast(pushIOS()&&!pushStandalone()?"On iPhone, add the app to your Home Screen first, then open it from there":"This browser can't do push notifications");
  const perm=await Notification.requestPermission();if(perm!=="granted")return toast("Notifications are blocked for this site. Allow them in the browser settings");
  try{await pushLib();const reg=swReg||await navigator.serviceWorker.ready;const t=await firebase.messaging().getToken({vapidKey:key,serviceWorkerRegistration:reg});if(!t)throw new Error("No token");
    await rfCol().doc("push").set({tokens:firebase.firestore.FieldValue.arrayUnion({t,at:Date.now(),dev:pushDev()})},{merge:true});lsSet(".push",{t,at:Date.now()});render();toast("Push is on for this "+pushDev())}
  catch(e){logL("push",e&&(e.code||e.message));toast("Couldn't turn on push: "+((e&&(e.code||e.message))||"unknown error"))}}
async function pushDisable(){const p=pushOn();if(!p)return;try{await pushLib();await firebase.messaging().deleteToken()}catch(e){}
  try{const d=await rfCol().doc("push").get(),L=((d.exists&&d.data().tokens)||[]).filter(x=>x.t!==p.t);await rfCol().doc("push").set({tokens:L},{merge:true})}catch(e){}lsSet(".push",null);render();toast("Push is off for this device")}
/* keep the stored token fresh (FCM can rotate it) */
setTimeout(async()=>{try{const p=pushOn();if(!p||!pushKey()||Notification.permission!=="granted"||!db)return;await pushLib();const reg=swReg||await navigator.serviceWorker.ready;const t=await firebase.messaging().getToken({vapidKey:pushKey(),serviceWorkerRegistration:reg});
  if(t&&t!==p.t){await rfCol().doc("push").set({tokens:firebase.firestore.FieldValue.arrayUnion({t,at:Date.now(),dev:pushDev()})},{merge:true});lsSet(".push",{t,at:Date.now()})}}catch(e){}},15e3);
function pushCard(){const p=pushOn(),key=pushKey(),ios=pushIOS(),home=pushStandalone();
  return `<section class="card wide"><h2>Notifications when the app is closed</h2>
   ${!key?`<p>Almost there. This needs a one-time setup in Firebase (about 5 minutes), then you tap <b>Turn on</b> on each phone and laptop.</p><details><summary class="mute">Paste the Web Push key here</summary><form data-form="vapid" class="row" autocomplete="off" style="gap:8px;margin-top:8px"><input name="k" class="grow" placeholder="Firebase → Project settings → Cloud Messaging → Web Push certificates → Key pair" aria-label="Web Push key"><button>Save</button></form></details>`
    :p?`<p>✅ <b>On for this ${esc(pushDev())}.</b> You'll get a notification when your duo texts you, even with the app closed.</p><button data-act="pushOff">Turn off on this device</button>`
    :ios&&!home?`<p>On iPhone, push only works from the Home Screen app: open this site in Safari, tap Share → <b>Add to Home Screen</b>, open Duo from the icon, then come back here.</p>`
    :`<p>Get a notification when your duo texts you, even with the app closed.</p><button class="go" data-act="pushOnB">Turn on for this ${esc(pushDev())}</button>`}
   <p class="mute" style="font-size:13px;margin:8px 0 0">Set up per device. While the app is open you get the in-app sound instead.</p></section>`}
{const _se=V.settings;V.settings=()=>{const h=_se();return h.replace(/(<section class="card wide"><h2>Display<\/h2>)/,m=>pushCard()+m)}}
Object.assign(ACT,{pushOnB:()=>pushEnable(),pushOff:()=>pushDisable()});
Object.assign(FORMS,{vapid:f=>{const k=String(f.k||"").trim();if(!/^[A-Za-z0-9_-]{60,120}$/.test(k))return toast("That doesn't look like a Web Push key");change(()=>{S.vapid=k},"Key saved. Now tap Turn on")}});
document.addEventListener("submit",e=>{const fm=e.target.closest("[data-form]");if(!fm)return;e.preventDefault();if(peek&&fm.closest("main"))return;FORMS[fm.dataset.form](Object.fromEntries(new FormData(fm)))});

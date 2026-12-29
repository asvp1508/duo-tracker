function setSync(t){const el=document.getElementById("sync");el.textContent=t;el.classList.toggle("stuck",!!LIVE.stuck)}
/* ---------- staying live on phones ----------
   A phone freezes a backgrounded app, and its connection to Firestore can die without any error: the listeners
   just stop and nothing new arrives until a reload. So: a listener that errors restarts itself (with back-off);
   coming back to the app, the internet coming back, or a page restored from the back/forward cache checks the
   server, and if the app has been away or the check hangs, the connection is restarted (the listeners then catch up on
   everything they missed). If it's still stuck, or the database layer itself broke (iOS can kill IndexedDB under it),
   the page reloads by itself, but only while the network is up and you're not in the middle of typing something.
   Your data is in localStorage before any of this, and the reload's normal start-up pushes anything unsynced. */
const LIVE={ok:0,err:0,t:null,hid:0,busy:false,stuck:false,tries:0,relisten:null,fdb:null,ask:0};
function liveOk(){LIVE.ok=Date.now();LIVE.err=0;LIVE.tries=0;if(LIVE.stuck){LIVE.stuck=false;setSync(syncWord())}saveAgain()}
/* My own doc changes with every heartbeat. The local copy shows up at once and proves nothing; Firestore only marks it "not pending" once
   the listening connection brought it back. So a copy still pending after ECHO_MS means texts can't get in either, even though saving works. */
const ECHO_MS=12e3;
function liveEcho(m){if(m.hasPendingWrites){LIVE.ask=LIVE.ask||Date.now();return}LIVE.ask=0;if(!m.fromCache)liveOk()}
setInterval(()=>{if(document.visibilityState!=="visible"){LIVE.ask=0;return}if(LIVE.ask&&Date.now()-LIVE.ask>ECHO_MS&&!LIVE.busy&&db&&me){LIVE.ask=Date.now();liveCheck(true)}},4e3);
const liveBroken=e=>/AsyncQueue|INTERNAL ASSERTION|IndexedDB|Indexed Database/i.test(String(e&&(e.message||e)||""));
const liveWait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Object.assign(new Error("timed out"),{code:"timeout"})),ms))]);
function liveErr(e){
  if(!me||!LIVE.relisten||(e&&e.code==="permission-denied"))return;
  if(liveBroken(e))return liveStuck();
  if(LIVE.t)return;const wait=Math.min(6e4,3e3*Math.pow(2,LIVE.err++));
  LIVE.t=setTimeout(()=>{LIVE.t=null;if(me&&LIVE.relisten)LIVE.relisten()},wait);
}
async function liveCheck(away){
  if(!db||!me||!LIVE.fdb||LIVE.busy||denied)return;LIVE.busy=true;
  const ref=db.doc("people/"+me),label=document.getElementById("sync").textContent;
  try{
    if(navigator.onLine===false){setSync("Offline, showing saved data");return}
    if(away||!/^Synced$/.test(label))setSync("Refreshing…");
    let ok=false;
    if(!away){try{await liveWait(ref.get({source:"server"}),8e3);ok=true}catch(e){if(liveBroken(e))throw e}}
    if(!ok){await liveWait(LIVE.fdb.disableNetwork().then(()=>LIVE.fdb.enableNetwork()),6e3).catch(e=>{if(liveBroken(e))throw e});
      await liveWait(ref.get({source:"server"}),12e3)}
    liveOk();setSync(syncWord());
  }catch(e){
    if(navigator.onLine===false)setSync("Offline, showing saved data");
    else if(e&&e.code==="resource-exhausted"){SAVE_BAD="full";setSync(isDirty()?saveBadWord():"Daily limit reached. Texts still work")}
    else if(liveBroken(e)||++LIVE.tries>=2)liveStuck();
    else{setSync("Can't reach sync, trying again");setTimeout(()=>liveCheck(true),15e3)}
  }finally{LIVE.busy=false}
}
function liveSafe(){
  if(saveT||document.getElementById("focus")||tgTyping())return false; /* a chat draft looks "unchanged" after a redraw, so ask typing-guard too */
  return ![...document.querySelectorAll("input,textarea")].some(el=>!/^(checkbox|radio|range|button|submit|hidden|color|file)$/.test(el.type)&&el.value&&el.value!==el.defaultValue);
}
async function liveStuck(){
  LIVE.stuck=true;setSync("Sync is stuck. Tap here to reload");
  let net=false;try{net=(await liveWait(fetch(location.href,{method:"HEAD",cache:"no-store"}),6e3)).ok}catch(e){}
  if(!net){LIVE.stuck=false;setSync("Offline, showing saved data");return}
  let lastAuto=0;try{lastAuto=+sessionStorage.getItem("duoLiveReload")||0}catch(e){}
  /* texts still arrive by the second line (chat/second-line.js): then a reload can wait, it would only bring up the passcode again */
  if(liveSafe()&&Date.now()-lastAuto>(RT.on?30:2)*6e4){try{sessionStorage.setItem("duoLiveReload",Date.now())}catch(e){}location.reload()}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden){LIVE.hid=Date.now();return}const away=LIVE.hid&&Date.now()-LIVE.hid>=8e3;LIVE.hid=0;if(away)liveCheck(true);else if(LIVE.stuck)liveStuck()});
addEventListener("online",()=>liveCheck(true));
addEventListener("offline",()=>{if(db&&me)setSync("Offline, showing saved data")});
addEventListener("pageshow",e=>{if(e.persisted)liveCheck(true)});
setInterval(()=>{if(document.visibilityState==="visible"&&db&&me&&Date.now()-LIVE.ok>(RT.on?5:2)*6e4)liveCheck(false)},3e4);
document.addEventListener("click",e=>{if(e.target.id!=="sync"||!db||!me)return;if(LIVE.stuck)location.reload();else{saveTap();liveCheck(true)}});

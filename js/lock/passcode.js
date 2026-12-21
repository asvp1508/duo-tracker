/* ---------- App passcode (started as the Reflect lock, now guards the whole app) ----------
   Only a PBKDF2 hash (random salt) is kept, in people/<uid>/private/lock (owner-only like the entries) plus a local copy.
   The newest "set" time wins across devices. Unlocked lives in memory only: a reload, 15 min without a tap or key
   (not while a study timer runs), or 5 min with the app in the background locks it again. Forgot it: sign in with Google again, then pick a new one. */
let RL=null,rlKnown=false,rlOpen=false,rlFresh=false,rlTries=0,rlUntil=0,rlHid=0,rlErr="";
const RL_IDLE=15*6e4,RL_AWAY=5*6e4;
function rlLoad(){RL=lsGet(".rlock",null);rlKnown=!!(RL&&RL.up);rlOpen=false;rlFresh=false;rlErr="";rlTries=0;rlUntil=0}
const rlHas=()=>!!(RL&&RL.hash&&!RL.off);
const rlB64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
async function rlHash(code,salt,it){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveBits"]);return rlB64(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:Uint8Array.from(atob(salt),c=>c.charCodeAt(0)),iterations:it},k,256))}
async function rlPush(){if(!db||!me||!RL)return;try{await rfCol().doc("lock").set({salt:RL.salt||"",it:RL.it||0,hash:RL.hash||"",off:!!RL.off,set:RL.set||0});RL.up=1;lsSet(".rlock",RL)}catch(e){}}
async function rlSave(code){const salt=rlB64(crypto.getRandomValues(new Uint8Array(16))),it=150000;RL={salt,it,hash:await rlHash(code,salt,it),set:Date.now()};lsSet(".rlock",RL);await rlPush()}
function rlTake(c,fromCache){/* c = server lock doc or null */
  if(c&&(c.set||0)>(RL&&RL.set||0)){const was=RL&&RL.hash;RL={salt:String(c.salt||""),it:+c.it||0,hash:String(c.hash||""),off:!!c.off,set:+c.set||0,up:1};lsSet(".rlock",RL);if(was&&was!==RL.hash&&!rlFresh)rlOpen=false}
  else if(RL&&(!c||(RL.set||0)>(c.set||0))){if(!fromCache)rlPush()}
  if(!fromCache)rlKnown=true;
}
/* Ask the server directly: with offline persistence on, an empty private/ list from the cache never gets a
   second "from server" snapshot (nothing changed), so the listener alone can't tell us there's no lock yet. */
let rlAsk=0;
async function rlCheck(){if(!db||!me||rlKnown||Date.now()-rlAsk<4e3)return;rlAsk=Date.now();
  try{const d=await rfCol().doc("lock").get({source:"server"});rlTake(d.exists?d.data():null,false)}
  catch(e){if(e&&e.code==="permission-denied")rlKnown=true;else return}
  if(!rlOpen)render()}
function rlLock(){if(!rlOpen)return;rlOpen=false;rlFresh=false;rlErr="";const ae=document.activeElement;if(ae&&ae.blur)ae.blur();render()}
function rlTick(){if(!rlOpen)return;const n=Date.now();if(n-lastAct>RL_IDLE&&!S.timer)return rlLock();if(document.hidden&&rlHid&&n-rlHid>RL_AWAY)return rlLock()}
setInterval(rlTick,5e3);
document.addEventListener("visibilitychange",()=>{if(document.hidden)rlHid=Date.now();else{rlTick();rlHid=0}});
/* passcode fields: digit pad on phones, no autocorrect/caps/autofill. "ABC" swaps to letters (remembered per device) for codes with letters. */
const rlAbc=()=>{try{return localStorage.getItem(KEY+".rlabc")==="1"}catch(e){return false}};
const rlPadA=()=>` inputmode="${rlAbc()?"text":"numeric"}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-1p-ignore data-form-type="other" enterkeyhint="done"`;
const rlAbcBtn=()=>`<button type="button" class="linkb rlabc" data-act="rlAbc">${rlAbc()?"Use number pad":"Has letters? Use the ABC keyboard"}</button>`;

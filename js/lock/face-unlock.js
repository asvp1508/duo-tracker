/* ---------- Face ID / fingerprint: turning it on, and opening the app with it ----------
   Kept in ".face" on this device: {id,salt,iv,ct,h}. h is the passcode hash it was made for, so changing or resetting
   the passcode anywhere switches it off here until it's turned on again. The passcode always works. */
const faceGet=()=>lsGet(".face",null);
const faceOn=()=>{const F=faceGet();return !!(F&&F.id&&rlHas()&&F.h===RL.hash)};
async function faceSeal(code,id,salt,secret){const iv=faceRand(12),ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},await faceAes(secret,"encrypt"),new TextEncoder().encode(code));
  lsSet(".face",{id,salt,iv:rlB64(iv),ct:rlB64(ct),h:RL.hash})}
/* code must already be checked against the lock */
async function faceSetup(code){const old=faceGet(),salt=rlB64(faceRand(32));
  try{const {id,secret}=await faceMake(salt);await faceSeal(code,id,salt,secret);if(old&&old.id!==id)faceForget(old.id);lsSet(".faceNo",0);toast("Done. Next time, open Duo with "+faceName());return true}
  catch(e){if(e&&e.name==="NoSecret"){lsSet(".faceNo",1);toast("This browser can't keep your passcode safe behind "+faceName()+", so it's still off. Your passcode works as before.")}
    else toast(faceName()+" wasn't turned on. You can try again in Settings.");return false}
  finally{render()}}
/* After a passcode change here: one more look seals the new passcode with the same passkey. */
async function faceReseal(code){const F=faceGet();if(!F)return;
  try{const s=await faceRead(F.id,F.salt);if(!s)throw 0;await faceSeal(code,F.id,F.salt,s);toast("Passcode changed. "+faceName()+" still works")}
  catch(e){faceStop();toast("Passcode changed. Turn "+faceName()+" on again in Settings")}
  render()}
function faceStop(){const F=faceGet();lsSet(".face",null);if(F)faceForget(F.id)}
/* auto = the app asked by itself, so a cancel stays quiet */
async function faceOpen(auto){if(rlOpen||rlFresh||!faceOn())return;const F=faceGet(),who=me;let msg="";
  try{const s=await faceRead(F.id,F.salt);if(!s)throw 0;
    const code=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:faceBytes(F.iv)},await faceAes(s,"decrypt"),faceBytes(F.ct)));
    if(rlOpen||me!==who)return;
    rlUntil=0;await FORMS.rlUnlock({code});return}
  catch(e){if(auto||e&&e.name==="AbortError")return;msg="That didn't go through. Try again, or type your passcode."}
  if(!rlOpen){rlErr=msg;render()}}
/* Ask by itself when the app opens or comes back from the background. Not after an idle lock with the screen left on,
   or right after "Lock now". A device's own sheet can count as leaving the app, so that never asks twice. */
let faceAsk=true,faceBusy=false;
function faceAuto(){if(!faceAsk||document.hidden||!me||rlOpen||rlFresh||!faceOn())return;faceAsk=false;faceOpen(true)}
document.addEventListener("visibilitychange",()=>{if(document.hidden){faceBusy=!!faceWait;return}if(!faceBusy&&!rlOpen)faceAsk=true;faceBusy=false;faceAuto()});

/* ---------- wiring: Face ID / fingerprint unlock (Dec 24) ---------- */
{const v=rlView;rlView=()=>{if(faceAsk)setTimeout(faceAuto,0);return faceLock(v())}}
{const s=rlSettings;rlSettings=()=>{const h=s();return rlHas()&&!ui.rlChg?h.replace(/<p class="mute">Forgot it\?/,m=>faceSet()+m):h}}
Object.assign(ACT,{
  faceGo:()=>faceOpen(false),
  faceForm:()=>{ui.faceSet=!ui.faceSet;ui.faceErr="";render()},
  faceOff:()=>{faceStop();toast(faceName()+" is off on this device");render()},
});
{const was=FORMS.rlUnlock;FORMS.rlUnlock=async f=>{const shut=!rlOpen;await was(f);if(shut&&rlOpen){faceAsk=false;if(f.face)await faceSetup(String(f.code))}}}
{const was=FORMS.rlChange;FORMS.rlChange=async f=>{const on=faceOn(),h=RL&&RL.hash;await was(f);if(on&&RL.hash!==h)await faceReseal(String(f.a))}}
/* wrong guesses here count toward the same wait as the lock screen */
FORMS.faceOn=async f=>{if(!rlHas())return;const code=String(f.code||"");
  if(Date.now()<rlUntil){ui.faceErr="Too many tries. Wait a bit.";return render()}
  if(await rlHash(code,RL.salt,RL.it)!==RL.hash){if(++rlTries>=5)rlUntil=Date.now()+Math.min(300,30*2**(rlTries-5))*1e3;ui.faceErr="That's not your passcode.";return render()}
  rlTries=0;ui.faceErr="";ui.faceSet=false;await faceSetup(code)};
/* the check for a face or fingerprint reader can finish after the lock screen is drawn */
faceCheck.then(()=>{if(faceCan&&me&&!rlOpen)render()});

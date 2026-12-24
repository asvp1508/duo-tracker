/* ---------- Face ID / fingerprint: what you see ---------- */
/* lock screen: a button once it's on, or a tick box to turn it on as you type your passcode */
function faceLock(h){if(!h.includes('data-form="rlUnlock"'))return h;
  if(faceOn())return h.replace("Type your passcode to open the app.","Use "+faceName()+" or type your passcode.").replace('<form class="rlform"','<button class="go facego" data-act="faceGo">Unlock with '+faceName()+'</button>$&');
  if(!faceCan||lsGet(".faceNo",0))return h;
  return h.replace("</form>",`<label class="facetick"><input type="checkbox" name="face"> Open with ${faceName()} next time</label></form>`)}
/* Settings, inside the App passcode card */
function faceSet(){const n=faceName(),row=(t,p,b)=>`<div class="faceset"><b>${t}</b><p class="mute">${p}</p>${b}</div>`;
  if(faceOn())return row("Open with "+n+": on","Only on this device. Your passcode still works.",`<button data-act="faceOff">Turn off</button>`);
  if(!faceCan)return row("Face ID or fingerprint","This browser or device can't do it, so Duo uses your passcode here.","");
  return row("Open with "+n,"Skip typing your passcode on this device. Anyone who can unlock this device with their face, fingerprint or its own passcode could open Duo too.",
    ui.faceSet?`<form class="row" data-form="faceOn" autocomplete="off"><input type="password"${rlPadA()} name="code" placeholder="Your Duo passcode" aria-label="Your Duo passcode" required><button class="go">Turn on</button><button type="button" data-act="faceForm">Cancel</button></form>${ui.faceErr?`<p class="rlerr" role="alert">${esc(ui.faceErr)}</p>`:""}${rlAbcBtn()}`:`<button data-act="faceForm">Turn on</button>`)}

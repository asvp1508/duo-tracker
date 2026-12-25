/* ---------- calls: microphone, camera and screen share on my side ----------
   vc.ms holds my mic and camera, vc.sms my shared screen. Turning the camera off really stops it, so its light goes out.
   Swapping what I send never needs a new handshake: see call-link.js. */
const VC_MICSET={echoCancellation:true,noiseSuppression:true,autoGainControl:true};
const vcCamSet=()=>({facingMode:vc&&vc.back?"environment":"user",width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30,max:30},...(vc&&vc.camId?{deviceId:{exact:vc.camId},facingMode:undefined}:{})});
const vcCanShare=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia);
const vcStop=ms=>{if(ms)ms.getTracks().forEach(t=>{t.onended=null;t.stop()})};
/* opens the mic, and the camera too if it's on. No camera, or it's blocked: the call goes on with sound only */
async function vcOpen(c){const G=o=>navigator.mediaDevices.getUserMedia(o);let ms=null;
  if(c.cam)try{ms=await G({audio:VC_MICSET,video:vcCamSet()})}catch(e){c.cam=false}
  const quiet=!ms;
  if(!ms)try{ms=await G({audio:VC_MICSET})}catch(e){toast(e&&e.name==="NotAllowedError"?"Duo needs your microphone for calls. Allow it in the browser's site settings.":"Couldn't open your microphone.");return null}
  if(quiet&&c.wantCam&&vc===c)toast("Your camera didn't open, so you joined with sound only.");
  ms.getAudioTracks().forEach(t=>t.enabled=c.mic);return ms}
/* what goes out on each lane: 0 voice, 1 camera, 2 screen, 3 screen sound */
function vcLane(i,track){const t=vc&&vc.tx&&vc.tx[i];return t?t.sender.replaceTrack(track||null).catch(()=>{}):Promise.resolve()}
function vcMicSet(on){if(!vc)return;vc.mic=on;lsSet(".vcMic",on);if(vc.ms)vc.ms.getAudioTracks().forEach(t=>t.enabled=on);vcTell();vcPaint()}
async function vcCamGo(on){const c=vc;if(!c||c.camBusy)return;
  if(c.st==="inc"){c.cam=on;vcPaint();return}
  if(!c.ms)return;
  if(!on){c.cam=false;lsSet(".vcCam",false);c.ms.getVideoTracks().forEach(t=>{c.ms.removeTrack(t);t.stop()});vcLane(1,null)}
  else{c.camBusy=true;try{const g=await navigator.mediaDevices.getUserMedia({video:vcCamSet()}),t=g.getVideoTracks()[0];
      if(vc!==c){t.stop();return}
      c.ms.getVideoTracks().forEach(o=>{c.ms.removeTrack(o);o.stop()});c.ms.addTrack(t);c.cam=true;lsSet(".vcCam",true);await vcLane(1,t);vcLimit(c)}
    catch(e){if(vc===c)toast(e&&e.name==="NotAllowedError"?"Allow the camera in the browser's site settings to turn it on.":"Couldn't open your camera.")}
    finally{c.camBusy=false}}
  if(vc===c){vcTell();vcPaint()}}
/* phones: front and back camera. The first has to be let go before the other opens */
async function vcFlip(){const c=vc;if(!c||!c.ms||!c.cam||c.camBusy)return;c.back=!c.back;c.camId="";c.ms.getVideoTracks().forEach(t=>{c.ms.removeTrack(t);t.stop()});await vcCamGo(true);
  if(vc===c&&!c.ms.getVideoTracks().length){c.cam=false;vcLane(1,null);vcTell();vcPaint()}}
async function vcShare(){const c=vc;if(!c||!c.pc||!c.live)return;if(c.sms){vcShareStop();return}
  if(!c.tx||!c.tx[2]){toast(firstName(c.peer)+" needs to refresh Duo before you can share your screen.");return}
  let g;try{g=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:15,max:30}},audio:true})}catch(e){return}
  if(vc!==c||!c.live){vcStop(g);return}
  c.sms=g;const v=g.getVideoTracks()[0];try{v.contentHint="detail"}catch(e){}v.onended=vcShareStop;
  await Promise.all([vcLane(2,v),vcLane(3,g.getAudioTracks()[0])]);if(vc!==c)return;vcLimit(c);vcTell();vcPaint()}
function vcShareStop(){const c=vc;if(!c||!c.sms)return;vcStop(c.sms);c.sms=null;vcLane(2,null);vcLane(3,null);vcTell();vcPaint()}
/* another microphone or camera picked under More */
async function vcPick(kind,id){const c=vc;if(!c||!c.ms)return;
  if(kind==="videoinput"){c.camId=id;c.back=false;if(c.cam)await vcCamGo(true);return}
  try{const g=await navigator.mediaDevices.getUserMedia({audio:{...VC_MICSET,deviceId:{exact:id}}}),t=g.getAudioTracks()[0];if(vc!==c){t.stop();return}
    t.enabled=c.mic;c.ms.getAudioTracks().forEach(o=>{c.ms.removeTrack(o);o.stop()});c.ms.addTrack(t);await vcLane(0,t)}catch(e){toast("Couldn't switch to that microphone.")}}

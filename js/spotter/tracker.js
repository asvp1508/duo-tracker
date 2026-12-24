/* AI spotter: the body tracker (Google's pose model) and the camera. The picture is only ever read here on the device. */
const SP_MODEL={u:"https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task",n:9398198,h:"rCbh7FQOlfPSNaUIFE+77OZnvdP73KwV1c87AAxFvDCc/IwQVjeYcH/5AwdbX7Vw"};
/* gives {see(video), cpu, close()}; see() returns the 33 points, or null when nobody's there. onP gets 0 to 1 while it downloads. */
async function spTracker(cpu,onP){
  const all=SP_MODEL.n+VIS_FILES.reduce((a,f)=>a+f.n,0),had=visGot?all-SP_MODEL.n:0;let got=had;const tick=n=>{got+=n;if(onP)onP(Math.min(1,got/all))};
  const [{lib,files},model]=await Promise.all([visLib(tick),visFetch(SP_MODEL,tick)]);
  const make=d=>lib.PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer:model.slice(),delegate:d},runningMode:"VIDEO",numPoses:1,minPoseDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5});
  let t;if(!cpu)try{t=await make("GPU")}catch(e){cpu=true}
  if(!t)t=await make("CPU");
  return {cpu:!!cpu,see:v=>{const r=t.detectForVideo(v,performance.now());return r.landmarks&&r.landmarks[0]||null},close:()=>{try{t.close()}catch(e){}}}}

const spCamWhy=e=>{const n=e&&e.name;return n==="NotAllowedError"?"The camera is blocked. Allow it for Duo in your browser or phone settings, then try again."
  :n==="NotFoundError"||n==="OverconstrainedError"?"No camera found on this device. Open Duo on your phone for this one."
  :n==="NotReadableError"?"Another app is using the camera. Close it, then try again.":"The camera didn't start. Try again."};
async function spCamera(face){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw {name:"NotFoundError"};
  return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:face,width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}})}

/* keep the screen on while the phone is propped up */
let spWake=null;
async function spAwake(on){try{if(!on){const w=spWake;spWake=null;if(w)await w.release();return}
  if(navigator.wakeLock&&!document.hidden)spWake=await navigator.wakeLock.request("screen")}catch(e){}}

/* the voice: counts out loud, since you can't read a phone mid-set. Per device: .spvoice. iPhones only allow it after a tap,
   so spVoicePrime runs inside the tap that opens the spotter. */
const spVoiceOn=()=>lsGet(".spvoice",true)!==false;
function spVoicePrime(){try{const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}catch(e){}}
function spTalk(t,cut){if(!spVoiceOn())return;try{if(cut)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=1.1;speechSynthesis.speak(u)}catch(e){}}

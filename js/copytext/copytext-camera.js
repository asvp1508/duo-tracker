/* ---------- copy text: the live camera ---------- */
let ctCam=null;
function ctCamStop(){const c=ctCam;ctCam=null;if(c&&c.ms)c.ms.getTracks().forEach(t=>t.stop())}
async function ctCamStart(){ctCamStop();const c=ctCam={},X=CT,no=t=>{if(ctCam!==c)return;ctCam=null;X.camErr=t;ctPaint()};
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return no("This browser can't open the camera here. Pick a photo instead.");
  let ms;try{ms=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:3840},height:{ideal:2160}}})}
  catch(e){return no(e&&e.name==="NotAllowedError"?"The camera is blocked. Allow it in your browser's settings for this site, or pick a photo instead.":"Couldn't open the camera. Pick a photo instead.")}
  if(ctCam!==c||CT!==X){ms.getTracks().forEach(t=>t.stop());return}
  c.ms=ms;const v=document.getElementById("ctVideo");if(!v)return ctCamStop();v.srcObject=ms;try{await v.play()}catch(e){}
  if(ctCam!==c)return;const b=document.querySelector("#copytext .ctsnap");if(b)b.disabled=false;
  const h=document.getElementById("ctHint");if(h)h.textContent="Point at the words"}
/* only what you saw on the screen: the video fills the box, so its sides are cut off */
function ctSnap(){const v=document.getElementById("ctVideo");if(!CT||!ctCam||!v||!v.videoWidth)return;const b=v.getBoundingClientRect(),k=Math.max(b.width/v.videoWidth,b.height/v.videoHeight),w=b.width/k,h=b.height/k,c=ctCanvas(w,h);
  c.getContext("2d").drawImage(v,(v.videoWidth-w)/2,(v.videoHeight-h)/2,w,h,0,0,c.width,c.height);if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}
  ctPhoto(c)}

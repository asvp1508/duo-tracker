/* ---------- on-device camera tracking: the camera (hand control, and anything else that watches you) ----------
   The picture is only ever read here on the device: never sent, never saved. */
const visCamWhy=e=>{const n=e&&e.name;return n==="NotAllowedError"?"The camera is blocked. Allow it for Duo in your browser, then try again."
  :n==="NotFoundError"||n==="OverconstrainedError"?"No camera found on this device."
  :n==="NotReadableError"?"Another app is using the camera. Close it, then try again."
  :n?"The camera didn't start. Try again.":"Couldn't download the tracking files. Check your connection, then try again."};
async function visCam(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw {name:"NotFoundError"};
  return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"user",width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}})}
const visCamStop=st=>{if(st)st.getTracks().forEach(t=>t.stop())};

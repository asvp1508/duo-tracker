/* Head control: the face tracker (Google's face model) and the camera. The picture is only ever read here on the device. */
const NOD_MODEL={u:"https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",n:3758596,h:"tYQh+yJE8llY+zO4RviZmWaSKs5W9tsB0ix5rjQVpF5/CLTqmwtP7bYtkUi2w65P"};
/* the model gives a 4x4 matrix, column by column: 0-2 is which way your left ear points, 8-10 which way your nose points */
const nodAngles=m=>({pitch:Math.atan2(m[9],Math.hypot(m[8],m[10]))*180/Math.PI,roll:Math.atan2(m[1],m[0])*180/Math.PI});
/* gives {see(video), cpu, close()}; see() returns {pitch, roll}, or null when nobody's there. onP gets 0 to 1 while it downloads. */
async function nodTracker(cpu,onP){
  const lib0=visGot?0:VIS_FILES.reduce((a,f)=>a+f.n,0),all=NOD_MODEL.n+lib0;let got=0;const tick=n=>{got+=n;onP(Math.min(1,got/all))};
  const [{lib,files},model]=await Promise.all([visLib(tick),visFetch(NOD_MODEL,tick)]);
  const make=d=>lib.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer:model.slice(),delegate:d},runningMode:"VIDEO",numFaces:1,outputFacialTransformationMatrixes:true});
  let t;if(!cpu)try{t=await make("GPU")}catch(e){cpu=true}
  if(!t)t=await make("CPU");
  return {cpu:!!cpu,close:()=>{try{t.close()}catch(e){}},
    see:v=>{const r=t.detectForVideo(v,performance.now()),m=r.facialTransformationMatrixes&&r.facialTransformationMatrixes[0];return m?nodAngles(m.data):null}}}
async function nodCamera(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw {name:"NotFoundError"};
  return navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"user",width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}}})}

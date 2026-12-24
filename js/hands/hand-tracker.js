/* Control Duo: Google's hand model. see(video) gives [] or up to two hands, each 21 points {x,y}: mirrored like a mirror,
   and measured in picture heights, so a distance means the same sideways and up and down. */
const HG_MODEL={u:"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",n:7819105,h:"uWvruVKd887ov8k43S+DBHCsi7UXXS+CKvvdM1PX00rjPzx/B0QrAPfJ1U9yKcze"};
async function hgTracker(cpu,onP){
  const all=HG_MODEL.n+VIS_FILES.reduce((a,f)=>a+f.n,0);let got=visGot?all-HG_MODEL.n:0;const tick=n=>{got+=n;if(onP)onP(Math.min(1,got/all))};
  const [{lib,files},model]=await Promise.all([visLib(tick),visFetch(HG_MODEL,tick)]);
  const make=d=>lib.HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetBuffer:model.slice(),delegate:d},runningMode:"VIDEO",numHands:2,minHandDetectionConfidence:.6,minHandPresenceConfidence:.6,minTrackingConfidence:.5});
  let t;if(!cpu)try{t=await make("GPU")}catch(e){cpu=true}
  if(!t)t=await make("CPU");
  return {cpu:!!cpu,see:v=>{const as=v.videoWidth/v.videoHeight||4/3,r=t.detectForVideo(v,performance.now());return (r.landmarks||[]).map(L=>L.map(p=>({x:(1-p.x)*as,y:p.y})))},close:()=>{try{t.close()}catch(e){}}}}

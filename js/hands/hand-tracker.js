/* Control Duo: Google's hand model. see(video) promises [] or the hands it found, each 21 points {x,y}: mirrored like a mirror,
   and measured in picture heights, so a distance means the same sideways and up and down.
   hands = how many to look for. Asking for two costs about twice as much whenever only one is in view, so ask for one if one will do. */
const HG_MODEL={u:"https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",n:7819105,h:"uWvruVKd887ov8k43S+DBHCsi7UXXS+CKvvdM1PX00rjPzx/B0QrAPfJ1U9yKcze"};
async function hgTracker(cpu,onP,hands=2){
  const all=HG_MODEL.n+VIS_FILES.reduce((a,f)=>a+f.n,0);let got=visGot?all-HG_MODEL.n:0;const tick=n=>{got+=n;if(onP)onP(Math.min(1,got/all))};
  const [V,model]=await Promise.all([visLib(tick),visFetch(HG_MODEL,tick)]);
  const opts={runningMode:"VIDEO",numHands:hands,minHandDetectionConfidence:.5,minHandPresenceConfidence:.5,minTrackingConfidence:.4};
  let t;try{t=await hgAway(V,model,opts,cpu)}catch(e){t=await hgHere(V,model,opts,cpu)}
  return {cpu:t.cpu,away:!!t.away,close:t.close,see:async v=>{const as=v.videoWidth/v.videoHeight||4/3;return (await t.see(v)).map(L=>L.map(p=>({x:(1-p.x)*as,y:p.y})))}}}
/* The same on the app's own thread, for browsers where the separate thread doesn't work. */
async function hgHere({lib,files},model,opts,cpu){
  const make=d=>lib.HandLandmarker.createFromOptions(files,{...opts,baseOptions:{modelAssetBuffer:model.slice(),delegate:d}});
  let t;if(!cpu)try{t=await make("GPU")}catch(e){cpu=true}
  if(!t)t=await make("CPU");
  return {cpu:!!cpu,see:async v=>t.detectForVideo(v,performance.now()).landmarks||[],close:()=>{try{t.close()}catch(e){}}}}
/* One turn of the camera loop, shared by hand control and Draw in the air. c = {tr, video, st, as, last, vt, cost, idle}. Looks at each new
   camera picture as soon as the last look is done, then calls done(hands, ms the picture was taken) or slow(). */
function hgLook(c,t,done,slow){
  const v=c.video,tr=c.tr;if(!tr||c.busy||!c.st||v.readyState<2||v.currentTime===c.vt)return;
  /* nobody there: look less often. On the app's own thread: leave at least half the time for the app itself */
  if(t-c.last<Math.max(c.idle?110:0,tr.away?0:Math.max(30,c.cost*2)))return;
  c.vt=v.currentTime;c.last=t;c.as=v.videoWidth/v.videoHeight||4/3;c.busy=true;const t0=performance.now();
  tr.see(v).then(L=>{c.busy=false;if(c.tr!==tr)return;c.cost=c.cost*.9+Math.min(200,performance.now()-t0)*.1;
    if(!tr.cpu&&c.cost>(tr.away?60:90))slow();else done(L,t)},()=>{c.busy=false;if(c.tr===tr)slow()})}

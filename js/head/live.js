/* ---------- head control: on and off ----------
   HEAD holds everything while it's on. nodStart() → camera + tracker → nodLoop every frame → nodStop(). It stays on as you move between
   tabs, with a small panel (#nod) in the corner. The camera is let go whenever Duo isn't on the screen. */
let HEAD=null;
function nodStart(){
  if(HEAD)return;spClose();if(typeof hgStop==="function")hgStop(); /* one camera feature at a time */
  HEAD={G:nodGestures(),video:document.createElement("video"),load:0,at:0,seeAt:0,trAt:0,o:{state:"start",scroll:0,down:0,roll:0}};
  HEAD.video.muted=true;HEAD.video.playsInline=true;nodPanel();nodCam();nodLoad(false);spAwake(true);HEAD.raf=requestAnimationFrame(nodLoop);render()}
function nodStop(why){const X=HEAD;if(!X)return;HEAD=null;cancelAnimationFrame(X.raf);nodCamOff(X);if(X.tr)X.tr.close();
  const el=document.getElementById("nod");if(el)el.remove();spAwake(false);nodScroll(0);render();if(why)toast(why)}
function nodCamOff(X){if(X.st)X.st.getTracks().forEach(t=>{t.onended=null;t.stop()});X.st=null}
async function nodCam(){const X=HEAD;let st;if(X.camBusy)return;X.camBusy=true;
  try{st=await nodCamera()}catch(e){if(HEAD===X)nodStop(spCamWhy(e));return}
  X.camBusy=false;if(HEAD!==X||document.hidden){st.getTracks().forEach(t=>t.stop());return}
  nodCamOff(X);X.st=st;X.video.srcObject=st;X.video.play().catch(()=>{});
  /* another app or another Duo camera feature took it */
  st.getVideoTracks()[0].onended=()=>{if(HEAD===X)nodStop("Head control stopped because the camera turned off.")}}
async function nodLoad(cpu){const X=HEAD;X.busy=true;
  try{const t=await nodTracker(cpu,p=>{X.load=p});if(HEAD!==X)return t.close();if(X.tr)X.tr.close();X.tr=t;X.trAt=performance.now()}
  catch(e){if(HEAD===X)nodStop(navigator.onLine===false?"The first time needs internet, to get the head tracker (15 MB). After that it works offline.":"The head tracker didn't load. Check your connection and try again.")}
  X.busy=false}
function nodLoop(now){const X=HEAD;if(!X)return;if(!me||!rlOpen)return nodStop(); /* signed out or locked */
  X.raf=requestAnimationFrame(nodLoop);const v=X.video,secs=(now-X.at)/1000;X.at=now;
  /* 20 looks a second is plenty; on a slow device fewer, so the app itself always gets most of the time */
  if(X.tr&&X.st&&now-X.seeAt>=Math.max(48,(X.cost||0)*3)&&v.readyState>=2&&v.videoWidth){X.seeAt=now;let f=null;
    try{const t=performance.now();f=X.tr.see(v);X.cost=(X.cost||0)*.8+(performance.now()-t)*.2}catch(e){if(X.tr.cpu)return nodStop("The head tracker stopped working. Try starting it again.");X.tr.close();X.tr=null;nodLoad(true);return}
    /* some graphics chips run the tracker but never find anyone: after a while, try the slower way once */
    if(f)X.found=true;else if(!X.found&&!X.tr.cpu&&!X.busy&&now-X.trAt>8e3)nodLoad(true);
    const R=tab==="cards"&&!peek&&ui.review;X.o=X.G.add(f,now,{cards:!!R,flipped:!!(R&&R.flip)});
    if(X.o.ev)nodDo(X.o.ev,R);nodShow(X)}
  else if(!X.tr)nodShow(X);
  if(X.o.scroll)lastAct=Date.now();nodScroll(X.o.scroll,secs)}
function nodDo(ev,R){if(!R||document.querySelector(".sheet"))return;lastAct=Date.now();
  if(ev==="nod")ACT.cardFlip();else if(R.flip)ACT.cardGrade(ev==="right"?"2":"0")}

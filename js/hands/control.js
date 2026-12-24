/* Control Duo: turning it on and off, and the loop that looks at the camera. HG is null while it's off. */
let HG=null;
function hgSay(t,keep){const el=document.getElementById("hgSay");if(!el)return;el.textContent=t;clearTimeout(hgSay.t);if(!keep)hgSay.t=setTimeout(()=>{if(HG)el.textContent=HG.seen?"Hands on":"Show me your hand"},1800)}
/* one camera feature at a time: opening this closes the others, and it stops when one of their screens opens */
const hgOther=()=>!!document.querySelector("#spot,#airDraw,#scan,#copytext,#bcCam,#mv .mv-shut");
async function hgStart(){
  if(HG||!me||hgOther())return;if(typeof nodStop==="function")nodStop();if(typeof airCamStop==="function")airCamStop();
  const ui1=document.createElement("div");ui1.id="hgUI";ui1.innerHTML=`<canvas aria-hidden="true"></canvas><div class="hgbar" role="status"><i></i><span id="hgSay">Starting the camera…</span><button data-act="hgOff" aria-label="Turn hand control off">Turn off</button></div>`;document.body.appendChild(ui1);
  const c=HG={ui:ui1,cv:ui1.querySelector("canvas"),video:document.createElement("video"),as:4/3,seen:0,last:0,cost:12,vt:-1};
  c.video.muted=c.video.playsInline=true;c.g=hgGestures((n,e)=>hgMove(n,e,c.as));if(tab==="settings")render();
  try{await hgCamera(c);if(HG!==c)return;hgSay("Loading hand tracking…",true);
    const tr=await hgTracker(false,k=>{if(HG===c)hgSay("Loading hand tracking… "+Math.round(k*100)+"%",true)});
    if(HG!==c){tr.close();return}c.tr=tr;hgSay("Show me your hand",true);c.raf=requestAnimationFrame(hgLoop)}
  catch(e){if(HG!==c)return;hgStop();toast(visCamWhy(e))}}
async function hgCamera(c){const st=await visCam();if(HG!==c||document.hidden){visCamStop(st);if(HG===c)c.away=true;return}
  visCamStop(c.st);c.st=st;c.away=false;c.video.srcObject=st;const t=st.getVideoTracks()[0];if(t)t.onended=()=>{if(HG===c&&c.st===st){hgStop();toast("The camera stopped, so hand control is off")}};
  await c.video.play().catch(()=>{})}
function hgLoop(t){
  const c=HG;if(!c)return;if(!me||hgOther()){hgStop();return}c.raf=requestAnimationFrame(hgLoop);
  /* nobody there: look less often. Slow laptop: leave at least half the time for the app itself */
  const v=c.video,idle=t-c.seen>3000,gap=Math.max(idle?110:30,c.cost*2);
  if(!c.st||v.readyState<2||v.currentTime===c.vt||t-c.last<gap)return;c.vt=v.currentTime;c.last=t;c.as=v.videoWidth/v.videoHeight||4/3;
  const t0=performance.now();let L;try{L=c.tr.see(v)}catch(e){hgSlow(c);return}c.cost=c.cost*.9+Math.min(200,performance.now()-t0)*.1;
  if(!c.tr.cpu&&c.cost>90){hgSlow(c);return}
  if(L.length){if(!c.seen)hgSay("Hands on",true);c.seen=t}else if(c.seen&&idle){c.seen=0;hgSay("Show me your hand",true)}
  const H=c.g.feed(L,t);if(H.length||c.drawn){hgDots(c.cv,H,c.as,t);c.drawn=H.length>0}}
/* the graphics chip gave up or is very slow: carry on with the processor, and stop if that fails too */
async function hgSlow(c){cancelAnimationFrame(c.raf);const was=c.tr;c.tr=null;was.close();
  try{if(was.cpu)throw 0;const tr=await hgTracker(true);if(HG!==c){tr.close();return}c.tr=tr;c.cost=12;c.raf=requestAnimationFrame(hgLoop)}catch(e){if(HG===c){hgStop();toast("Hand tracking stopped working. Turn it on again to retry")}}}
function hgStop(){const c=HG;if(!c)return;HG=null;cancelAnimationFrame(c.raf);clearTimeout(hgSay.t);c.g.stop();hgGrabs.clear();hgPutBack();visCamStop(c.st);c.video.srcObject=null;if(c.tr)c.tr.close();c.ui.remove();if(tab==="settings"&&me)render()}

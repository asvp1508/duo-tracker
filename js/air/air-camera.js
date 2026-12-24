/* ---------- draw in the air: with your real hand ----------
   Uses Control Duo's hand tracking (js/hands, js/vision), so the camera picture never leaves the device. Pinch thumb and finger to draw,
   let go to stop, pinch with both hands to spin and zoom. Moving your hand closer or further is real depth: a hand that looks bigger
   puts the light nearer. It turns off when the screen closes, the app is hidden or the passcode screen comes up. */
const airAt=(A,h)=>{const k=Math.max(A.w/A.cam.as,A.h);return [A.w/2+(h.x-A.cam.as/2)*k,A.h/2+(h.y-.5)*k]};
async function airCamGo(){
  const A=AIR;if(!A||A.view||A.cam)return;if(typeof hgStop==="function")hgStop();if(typeof nodStop==="function")nodStop();
  const v=A.el.querySelector("video"),c=A.cam={v,as:4/3,held:new Map(),last:0,vt:-1,cost:12},live=()=>AIR===A&&A.cam===c;
  c.g=hgGestures((n,e)=>airHand(A,n,e));airCamPaint(A);airTip("Starting the camera…");
  try{const st=await visCam();if(!live()||document.hidden){visCamStop(st);if(live())airCamStop();return}
    c.st=st;v.srcObject=st;v.hidden=false;st.getVideoTracks().forEach(t=>{t.onended=()=>{if(live()){airCamStop();toast("The camera stopped")}}});await v.play().catch(()=>{});
    const tr=await hgTracker(false,k=>{if(live())airTip("Loading hand tracking… "+Math.round(k*100)+"%")});
    if(!live()){tr.close();return}c.tr=tr;airTip("Pinch your thumb and finger to draw. Pinch with both hands to spin.");c.raf=requestAnimationFrame(t=>airCamLoop(A,c,t))}
  catch(e){if(live()){airCamStop();toast(visCamWhy(e))}}}
function airCamLoop(A,c,t){
  if(AIR!==A||A.cam!==c)return;if(!me||document.hidden||document.getElementById("rlGate")){airCamStop();return}
  c.raf=requestAnimationFrame(t=>airCamLoop(A,c,t));const v=c.v;
  /* a slow device keeps at least half its time for drawing the light */
  if(!c.tr||v.readyState<2||v.currentTime===c.vt||t-c.last<Math.max(30,c.cost*2))return;
  c.vt=v.currentTime;c.last=t;c.as=v.videoWidth/v.videoHeight||4/3;const t0=performance.now();let L;
  try{L=c.tr.see(v)}catch(e){airCamSlow(A,c);return}c.cost=c.cost*.9+Math.min(200,performance.now()-t0)*.1;
  airDots(A,c.g.feed(L,t))}
/* The graphics chip gave up: carry on with the processor, and stop if that fails too. */
async function airCamSlow(A,c){const was=c.tr;c.tr=null;was.close();const live=()=>AIR===A&&A.cam===c;
  try{if(was.cpu)throw 0;const tr=await hgTracker(true);if(!live()){tr.close();return}c.tr=tr}catch(e){if(live()){airCamStop();toast("Hand tracking stopped working. Tap Use hand to retry")}}}
function airHand(A,n,e){
  const c=A.cam;if(!c)return;const H=c.held;
  if(n==="grab"){const [x,y]=airAt(A,e);H.set(e.id,{x,y});A.held=true;
    if(H.size>1){/* the dot the first hand just made was the start of a spin */if(A.now&&A.now.p.length<8){A.now=null;A.dirty=true}else airEnd(A);c.pen=null;c.wide=0;return}
    c.pen={id:e.id,x,y,s:e.s};c.near=c.near||e.s;airBegin(A,airSpot(A,x,y,airDeep(c)));return}
  if(n==="drop"){H.delete(e.id);if(c.pen&&c.pen.id===e.id){/* opening the fingers flicks the last bit */if(A.now&&A.now.p.length>12)A.now.p.length-=3;airEnd(A);c.pen=null}if(!H.size)A.held=false;return}
  if(n!=="drag"||!H.has(e.id))return;const [x,y]=airAt(A,e),h=H.get(e.id),p=c.pen;
  if(p&&p.id===e.id){p.x+=(x-p.x)*.6;p.y+=(y-p.y)*.6;p.s+=(e.s-p.s)*.25;airGo(A,airSpot(A,p.x,p.y,airDeep(c)));return}
  if(H.size>1){airMove(A,(x-h.x)/2,(y-h.y)/2);h.x=x;h.y=y;const [a,b]=[...H.values()],w=Math.hypot(a.x-b.x,a.y-b.y);if(c.wide)airZoom(A,w/c.wide);c.wide=w}}
/* The first pinch is the middle. Half as far away is about one unit nearer. */
const airDeep=c=>Math.max(-1.2,Math.min(1.2,Math.log2(c.pen.s/c.near)*1.3));
/* A ring follows each hand, and fills with your colour while you pinch. */
function airDots(A,L){const box=document.getElementById("airDots");while(box.children.length<L.length)box.appendChild(document.createElement("i"));
  [...box.children].forEach((d,i)=>{const h=L[i];d.hidden=!h;if(!h)return;const P=h.pts,[x,y]=airAt(A,{x:(P[4].x+P[8].x)/2,y:(P[4].y+P[8].y)/2});d.style.transform=`translate(${x}px,${y}px)`;d.classList.toggle("on",h.pinch)})}
function airCamPaint(A){const b=A.el.querySelector("[data-act=airCam]");if(b)b.setAttribute("aria-pressed",String(!!A.cam))}
function airCamStop(){const A=AIR,c=A&&A.cam;if(!c)return;airEnd(A);A.cam=null;A.held=false;cancelAnimationFrame(c.raf);visCamStop(c.st);c.v.srcObject=null;c.v.hidden=true;if(c.tr)c.tr.close();document.getElementById("airDots").innerHTML="";airCamPaint(A);airBar()}

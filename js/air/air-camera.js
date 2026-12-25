/* ---------- draw in the air: with your real hand ----------
   Uses Control Duo's hand tracking (js/hands, js/vision), so the camera picture never leaves the device. Pinch thumb and finger to draw,
   let go to stop. In Spin mode a pinch turns it, and closer or further zooms. One hand only: looking for two takes
   twice as long. Moving your hand closer or further is real depth: a hand that looks bigger puts the light nearer. It turns off when the screen closes, the app is hidden or the passcode screen comes up. */
const airAt=(A,h)=>{const k=Math.max(A.w/A.cam.as,A.h);return [A.w/2+(h.x-A.cam.as/2)*k,A.h/2+(h.y-.5)*k]};
async function airCamGo(){
  const A=AIR;if(!A||A.view||A.cam)return;if(typeof hgStop==="function")hgStop();if(typeof nodStop==="function")nodStop();
  const v=A.el.querySelector("video"),c=A.cam={video:v,as:4/3,last:0,vt:-1,cost:12},live=()=>AIR===A&&A.cam===c;
  c.g=hgGestures((n,e)=>airHand(A,n,e));airCamPaint(A);airTip("Starting the camera…");
  try{const st=await visCam();if(!live()||document.hidden){visCamStop(st);if(live())airCamStop();return}
    c.st=st;v.srcObject=st;v.hidden=false;st.getVideoTracks().forEach(t=>{t.onended=()=>{if(live()){airCamStop();toast("The camera stopped")}}});await v.play().catch(()=>{});
    const tr=await hgTracker(false,k=>{if(live())airTip("Loading hand tracking… "+Math.round(k*100)+"%")},1);
    if(!live()){tr.close();return}c.tr=tr;airCamTip(A);c.raf=requestAnimationFrame(t=>airCamLoop(A,c,t))}
  catch(e){if(live()){airCamStop();toast(visCamWhy(e))}}}
function airCamLoop(A,c,t){
  if(AIR!==A||A.cam!==c)return;if(!me||document.hidden||document.getElementById("rlGate")){airCamStop();return}
  c.raf=requestAnimationFrame(t=>airCamLoop(A,c,t));airPen(A,c,t);
  hgLook(c,t,(L,at)=>{if(AIR===A&&A.cam===c)airDots(A,c.g.feed(L,at))},()=>airCamSlow(A,c))}
/* The camera gives about 30 spots a second. The pen glides from one to the next on every screen refresh, which makes curves round. */
function airPen(A,c,t){const p=c.pen,dt=Math.min(60,t-(c.pt||t));c.pt=t;if(!p)return;const k=1-Math.exp(-dt/30);
  p.mx+=(p.tx-p.mx)*k;p.my+=(p.ty-p.my)*k;p.ms+=(p.s-p.ms)*k*.3;p.x+=(p.mx-p.x)*k;p.y+=(p.my-p.y)*k;airGo(A,airSpot(A,p.x,p.y,airDeep(c)));
  if(p.end&&Math.hypot(p.tx-p.x,p.ty-p.y)<2)airPenUp(A,c)}
function airPenUp(A,c){if(c.pen){c.pen=null;if(A.now)A.now.p=airSteady(airSteady(A.now.p));airEnd(A)}}
/* Takes the shake of a hand held in the air out of a finished line. The ends stay where they are. */
const airSteady=p=>p.map((q,i)=>{const n=Math.min(4,i,p.length-1-i);return n?q.map((_,j)=>{let s=0;for(let k=-n;k<=n;k++)s+=p[i+k][j];return s/(2*n+1)}):q});
/* The graphics chip gave up: carry on with the processor, and stop if that fails too. */
async function airCamSlow(A,c){const was=c.tr;c.tr=null;c.busy=false;was.close();const live=()=>AIR===A&&A.cam===c;
  try{if(was.cpu)throw 0;const tr=await hgTracker(true,null,1);if(!live()){tr.close();return}c.tr=tr}catch(e){if(live()){airCamStop();toast("Hand tracking stopped working. Tap Use hand to retry")}}}
function airHand(A,n,e){
  const c=A.cam;if(!c)return;
  if(n==="drop"){if(c.turn){c.turn=null;A.held=false}else if(c.pen)c.pen.end=true;return}
  if(n!=="grab"&&n!=="drag")return;const [x,y]=airAt(A,e),w=c.turn,p=c.pen;
  if(n==="grab"){airPenUp(A,c);
    if(A.spin){c.turn={x,y,s:e.s};A.held=true;A.vx=A.vy=0;return}
    c.near=c.near||e.s;c.pen={x,y,mx:x,my:y,tx:x,ty:y,s:e.s,ms:e.s};airBegin(A,airSpot(A,x,y,airDeep(c)));return}
  if(w){airMove(A,x-w.x,y-w.y);airZoom(A,1+(e.s/w.s-1)*.5);c.turn={x,y,s:e.s};return}
  if(p&&!p.end){p.tx=x;p.ty=y;p.s=e.s}}
/* The first pinch is the middle. A hand that looks twice as big is about one unit nearer. */
const airDeep=c=>Math.max(-1.2,Math.min(1.2,Math.log2(c.pen.ms/c.near)*1.3));
/* A ring follows each hand, and fills with your colour while you pinch. */
function airDots(A,L){const box=document.getElementById("airDots");while(box.children.length<L.length)box.appendChild(document.createElement("i"));
  [...box.children].forEach((d,i)=>{const h=L[i];d.hidden=!h;if(!h)return;const P=h.pts,[x,y]=airAt(A,{x:(P[4].x+P[8].x)/2,y:(P[4].y+P[8].y)/2});d.style.transform=`translate(${x}px,${y}px)`;d.classList.toggle("on",h.pinch)})}
const airCamTip=A=>airTip(A.spin?"Pinch and move to spin. Tap Spin again to draw.":"Pinch your thumb and finger to draw");
function airCamPaint(A){const b=A.el.querySelector("[data-act=airCam]");if(b)b.setAttribute("aria-pressed",String(!!A.cam))}
function airCamStop(){const A=AIR,c=A&&A.cam;if(!c)return;c.pen=null;airEnd(A);A.cam=null;A.held=false;cancelAnimationFrame(c.raf);visCamStop(c.st);c.video.srcObject=null;c.video.hidden=true;if(c.tr)c.tr.close();document.getElementById("airDots").innerHTML="";airCamPaint(A);airBar()}

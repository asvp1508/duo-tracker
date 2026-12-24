/* ---------- page scanner: the live camera ----------
   About 8 times a second a tiny copy of the picture is searched for a page. The outline glides to it, and when it has sat
   still for a moment the page is snapped by itself. It then waits for the page to change before snapping again. */
let scnCam=null;
const SCN_HOLD=1100;
function scnCamStop(){const c=scnCam;if(!c)return;scnCam=null;cancelAnimationFrame(c.raf);clearTimeout(c.t);if(c.ms)c.ms.getTracks().forEach(t=>t.stop())}
async function scnCamStart(){scnCamStop();const c=scnCam={quad:null,show:null,since:0,armed:true,gone:0,a:0},say=(t,no)=>{if(scnCam===c&&SCN){SCN.camErr=no?t:"";scnCamSay(t);if(no)scnPaint()}};
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){say("This browser can't open the camera here. Pick photos instead.",1);return}
  let ms;try{ms=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:3840},height:{ideal:2160}}})}
  catch(e){say(e&&e.name==="NotAllowedError"?"The camera is blocked. Allow it in your browser's settings for this site, or pick photos instead.":"Couldn't open the camera. Pick photos instead.",1);return}
  if(scnCam!==c||!SCN){ms.getTracks().forEach(t=>t.stop());return}
  c.ms=ms;const v=document.getElementById("scnVideo");if(!v)return scnCamStop();v.srcObject=ms;try{await v.play()}catch(e){}
  if(scnCam!==c)return;scnCamSay("Point at a page");scnLook(c);scnDraw(c)}
const scnCamSay=t=>{const e=document.getElementById("scnHint");if(e&&e.textContent!==t)e.textContent=t};
/* one look for a page */
function scnLook(c){if(scnCam!==c)return;if(!SCN||SCN.view!=="cam"||!rlOpen){scnCamStop();return}
  const v=document.getElementById("scnVideo");c.t=setTimeout(()=>scnLook(c),120);if(!v||!v.videoWidth||c.shot||document.hidden)return;
  const d=scnDots(v,v.videoWidth,v.videoHeight,240),r=scnQuad(d.data,d.width,d.height),now=performance.now();
  if(!r){if(++c.gone>3){c.quad=null;c.armed=true;scnCamSay("Point at a page")}c.since=0;return}
  c.gone=0;const far=q=>q?Math.max(...r.q.map((p,i)=>Math.hypot(p[0]-q[i][0],p[1]-q[i][1]))):1;
  if(!c.armed&&far(c.last)>.12)c.armed=true;
  if(far(c.still)>.018){c.still=r.q;c.since=now}
  c.quad=r.q;if(!c.since)c.since=now;
  if(!SCN.auto||!c.armed){scnCamSay(c.armed?"Tap the button to snap it":"Got it. Next page, or tap Done");c.hold=0;return}
  c.hold=Math.min(1,(now-c.since)/SCN_HOLD);scnCamSay("Hold still…");if(c.hold>=1)scnSnap()}
/* where a spot in the camera picture lands on the screen (the picture fills the box and its sides may be cut off, unless that would hide too much) */
const scnWhole=(v,b)=>{const a=b.width/v.videoWidth,z=b.height/v.videoHeight;return Math.min(a,z)/Math.max(a,z)<.55};
function scnSpot(v,b){const k=Math[scnWhole(v,b)?"min":"max"](b.width/v.videoWidth,b.height/v.videoHeight),x=(b.width-v.videoWidth*k)/2,y=(b.height-v.videoHeight*k)/2;return p=>[p[0]*v.videoWidth*k+x,p[1]*v.videoHeight*k+y]}
function scnDraw(c){if(scnCam!==c)return;c.raf=requestAnimationFrame(()=>scnDraw(c));
  const v=document.getElementById("scnVideo"),o=document.getElementById("scnLines");if(!v||!o||!v.videoWidth)return;const b=v.getBoundingClientRect(),R=Math.min(2,devicePixelRatio||1),w=Math.round(b.width*R),h=Math.round(b.height*R);
  if(o.width!==w||o.height!==h){o.width=w;o.height=h}v.style.objectFit=scnWhole(v,b)?"contain":"cover";const g=o.getContext("2d");g.setTransform(R,0,0,R,0,0);g.clearRect(0,0,b.width,b.height);
  c.a+=((c.quad?1:0)-c.a)*.18;if(c.quad)c.show=c.show&&c.a>.05?c.show.map((p,i)=>[p[0]+(c.quad[i][0]-p[0])*(reduce?1:.28),p[1]+(c.quad[i][1]-p[1])*(reduce?1:.28)]):c.quad;
  const ring=document.getElementById("scnRing");if(ring)ring.style.strokeDashoffset=201*(1-(c.shot?1:c.hold&&c.quad?c.hold:0));
  if(!c.show||c.a<.02)return;const P=c.show.map(scnSpot(v,b)),path=()=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
  g.globalAlpha=c.a;g.lineJoin="round";path();g.fillStyle="rgba(120,200,255,.16)";g.fill();g.strokeStyle="rgba(120,200,255,.28)";g.lineWidth=11;g.stroke();path();g.strokeStyle="#eaf7ff";g.lineWidth=2.5;g.stroke();
  /* bold corners */
  g.lineWidth=6;g.lineCap="round";P.forEach((p,i)=>{const z=[P[(i+1)%4],P[(i+3)%4]].map(n=>{const l=Math.hypot(n[0]-p[0],n[1]-p[1])||1,k=Math.min(26,l*.2)/l;return [p[0]+(n[0]-p[0])*k,p[1]+(n[1]-p[1])*k]});g.beginPath();g.moveTo(...z[0]);g.lineTo(...p);g.lineTo(...z[1]);g.stroke()});g.globalAlpha=1}
/* the sharpest picture this camera can give */
async function scnStill(c,v){const tr=c.ms.getVideoTracks()[0];
  if(Math.max(v.videoWidth,v.videoHeight)<2500&&window.ImageCapture&&matchMedia("(pointer:coarse)").matches)try{const b=await Promise.race([new ImageCapture(tr).takePhoto(),new Promise((_,no)=>setTimeout(no,4000))]);return await createImageBitmap(b,{imageOrientation:"from-image"})}catch(e){}
  return scnShrink(v)}
async function scnSnap(){const c=scnCam,X=SCN,v=document.getElementById("scnVideo");if(!c||!X||c.shot||!v||!v.videoWidth)return;
  if(X.pages.length>=SCN_MOST){scnCamSay(`That's ${SCN_MOST} pages, the most one PDF can hold`);return}
  c.shot=true;const q=c.quad,box=v.getBoundingClientRect(),from=(q||SCN_FULL()).map(scnSpot(v,box));c.last=q;c.armed=!q;c.since=0;c.hold=0;
  if(navigator.vibrate)try{navigator.vibrate(25)}catch(e){}
  const f=document.getElementById("scnFlash");if(f&&!reduce)f.animate([{opacity:.75},{opacity:0}],{duration:260});
  try{const im=await scnStill(c,v);if(scnCam!==c)return;v.pause();scnCamSay("Flattening…");const p=await scnAdd(im,q);if(im.close)im.close();if(!p||scnCam!==c)return;
    await scnFly(p,from,box);if(scnCam!==c)return;scnTray();scnCamSay(p.seen?"Got it. Next page, or tap Done":"Couldn't see the edges. Tap Done to set the corners.")}
  catch(e){if(scnCam===c)scnCamSay("That one didn't work. Try again.")}
  finally{c.shot=false;c.since=0;if(scnCam===c)v.play().catch(()=>{})}}

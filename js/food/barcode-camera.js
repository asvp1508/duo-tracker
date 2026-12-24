/* ---------- barcode scanner: the camera screen (Dec 24) ----------
   Sits outside the page content, so a redraw can't restart the camera. Everything stops when you leave the app. */
let bcCam=null;
const bcHint=(x,t)=>{x.el.querySelector(".bchint").textContent=t};
function bcClose(){const x=bcCam;if(!x)return;bcCam=null;clearTimeout(x.t);if(x.st)x.st.getTracks().forEach(t=>t.stop());x.el.remove();if(x.back&&x.back.isConnected)x.back.focus()}
function bcOpen(){bcClose();const el=document.createElement("div"),x=bcCam={el,st:null,last:"",t:0,back:document.activeElement};
  el.id="bcCam";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Scan a barcode");
  el.innerHTML=`<video playsinline muted autoplay></video><div class="bcwin" aria-hidden="true"></div>
   <div class="bctop"><button type="button" class="bcx">Cancel</button><button type="button" class="bclamp" hidden aria-pressed="false">Light</button></div>
   <div class="bclow"><p class="bchint" role="status">Starting the camera…</p><form><input inputmode="numeric" autocomplete="off" maxlength="20" placeholder="Or type the number" aria-label="Barcode number"><button class="go">Look up</button></form></div>`;
  el.querySelector(".bcx").onclick=bcClose;
  el.querySelector("form").onsubmit=e=>{e.preventDefault();const c=bcClean(el.querySelector("input").value);if(c)bcFound(c);else bcHint(x,"That number doesn't look right. Check every digit, including the small ones at the ends.")};
  el.onkeydown=e=>{e.stopPropagation();if(e.key==="Escape")bcClose();
    if(e.key==="Tab"){const F=[...el.querySelectorAll("button:not([hidden]),input")],i=F.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===F.length-1){e.preventDefault();F[e.shiftKey?F.length-1:0].focus()}}};
  document.body.appendChild(el);el.querySelector(".bcx").focus();bcStart(x)}
function bcFound(c){bcClose();if(navigator.vibrate)try{navigator.vibrate(60)}catch(e){}bcLook(c)}
async function bcStart(x){const v=x.el.querySelector("video");let read;
  try{if(!navigator.mediaDevices)throw 0;
    const st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}}});
    if(bcCam!==x){st.getTracks().forEach(t=>t.stop());return}
    x.st=st;v.srcObject=st;await v.play()}
  catch(e){if(bcCam===x)bcHint(x,e&&e.name==="NotAllowedError"?"The camera is blocked. Allow it in your browser's settings, or type the number.":"Couldn't start a camera here. Type the number instead.");return}
  const tr=x.st.getVideoTracks()[0],can=tr.getCapabilities?tr.getCapabilities():{},set=c=>tr.applyConstraints({advanced:[c]}).catch(()=>{});
  if((can.focusMode||[]).includes("continuous"))set({focusMode:"continuous"});
  if(can.torch){const b=x.el.querySelector(".bclamp");b.hidden=false;b.onclick=()=>{const on=b.getAttribute("aria-pressed")!=="true";b.setAttribute("aria-pressed",on);set({torch:on})}}
  if(bcCam!==x)return;bcHint(x,"Getting the scanner ready…");
  try{read=await bcReader()}catch(e){if(bcCam===x)bcHint(x,"Couldn't load the scanner. Check your connection, or type the number.");return}
  if(bcCam!==x)return;bcHint(x,"Hold the barcode inside the box");
  const cv=document.createElement("canvas"),g=cv.getContext("2d",{willReadFrequently:true}),t0=Date.now();
  const tick=async()=>{if(bcCam!==x)return;
    try{const w=v.videoWidth,h=v.videoHeight;if(w){
      /* the middle of the picture, a bit wider than the box */
      const s=Math.min(w,h*1.6),q=Math.min(h,s*.75);cv.width=Math.min(960,s);cv.height=cv.width*q/s;g.drawImage(v,(w-s)/2,(h-q)/2,s,q,0,0,cv.width,cv.height);
      const c=await read(cv);if(bcCam!==x)return;
      /* the same number twice in a row, so one blurry frame can't pick the wrong food */
      if(c&&c===x.last)return bcFound(c);if(c)x.last=c}}catch(e){}
    if(Date.now()-t0>12e3&&!x.slow){x.slow=1;bcHint(x,"Try more light, or move back a little. You can also type the number.")}
    x.t=setTimeout(tick,120)};
  tick()}

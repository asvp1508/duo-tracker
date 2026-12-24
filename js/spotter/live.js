/* ---------- AI spotter: the live screen ----------
   SP holds everything while #spot is open. spOpen(lift) → camera + tracker → spLoop every frame → spDone (summary.js).
   It lives outside #main, so the app can redraw underneath without touching it. */
let SP=null;
const SP_BTN={x:'<path d="M6 6l12 12M18 6L6 18"/>',flip:'<path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 3v5h-5M4 21v-5h5"/>',voice:'<path d="M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>'};
const spIc=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${SP_BTN[k]}</svg>`;
function spOpen(name){
  const mv=SP_MOVES[name];if(!mv||SP)return;spVoicePrime();
  const el=document.createElement("div");el.id="spot";el.setAttribute("role","dialog");el.setAttribute("aria-label","AI spotter, "+name);
  el.innerHTML=`<video playsinline muted autoplay></video><canvas aria-hidden="true"></canvas>
   <div class="sp-top"><button data-act="spClose" aria-label="Close">${spIc("x")}</button><b>${esc(name)}</b><span class="sp-set" id="spSet"></span><button data-act="spVoice" id="spVoiceB" aria-label="Voice" aria-pressed="${spVoiceOn()}">${spIc("voice")}</button><button data-act="spFlip" aria-label="Switch camera">${spIc("flip")}</button></div>
   <div class="sp-say" id="spSay" role="status"></div><div class="sp-low"><div><div class="sp-n" id="spN">0</div><div class="sp-reps" id="spReps"></div></div><button class="go" data-act="spDone" id="spDoneB">Done</button></div><div id="spSheet"></div>`;
  document.body.appendChild(el);document.documentElement.classList.add("sp-on");
  SP={el,name,mv,C:spCounter(mv),video:el.querySelector("video"),cv:el.querySelector("canvas"),face:"user",side:null,pts:null,trail:[],wave:-1e9,sets:0,seenAt:0,load:0,rest:0,col:vxVar("--red")||"#2dd4bf",col2:vxVar("--blue")||"#7cc4ff",t0:performance.now()};
  spSay1("Starting the camera…");spCamGo();spLoad(false);spAwake(true);SP.raf=requestAnimationFrame(spLoop)}
async function spCamGo(){const X=SP;let st;
  try{st=await spCamera(X.face)}catch(e){if(SP===X)spFail(spCamWhy(e));return}
  if(SP!==X)return st.getTracks().forEach(t=>t.stop());
  if(X.st)X.st.getTracks().forEach(t=>t.stop());X.st=st;X.video.muted=true;X.video.srcObject=st;X.video.play().catch(()=>{});
  const f=st.getVideoTracks()[0].getSettings().facingMode;X.flip=f?f==="user":X.face==="user";X.el.classList.toggle("sp-mir",X.flip);
  st.getVideoTracks()[0].onended=()=>{if(SP===X&&X.st===st)spCamGo()}}
async function spLoad(cpu){const X=SP;X.busy=true;
  try{const t=await spTracker(cpu,p=>{X.load=p});if(SP!==X)return t.close();if(X.tr)X.tr.close();X.tr=t;X.trAt=performance.now()}
  catch(e){if(SP===X)spFail(navigator.onLine===false?"The first time needs internet, to get the body tracker (21 MB). After that it works offline.":"The body tracker didn't load. Check your connection and try again.")}
  X.busy=false}
function spFail(t){SP.err=t;document.getElementById("spSheet").innerHTML=`<div class="sp-card"><h2>That didn't work</h2><p>${esc(t)}</p><div class="row"><button class="go grow" data-act="spRetry">Try again</button><button data-act="spClose">Close</button></div></div>`}
function spClose(){const X=SP;if(!X)return;SP=null;cancelAnimationFrame(X.raf);if(X.st)X.st.getTracks().forEach(t=>t.stop());if(X.tr)X.tr.close();X.el.remove();document.documentElement.classList.remove("sp-on");spAwake(false);try{speechSynthesis.cancel()}catch(e){}}
/* the line at the top; hold = how long a form call stays before a hint may replace it */
function spSay1(t,hot,hold){const n=performance.now();if(!hold&&n<(SP.sayTill||0))return;if(hold)SP.sayTill=n+hold;if(SP.said===t+hot)return;SP.said=t+hot;const e=document.getElementById("spSay");e.textContent=t;e.className="sp-say"+(t?" on":"")+(hot?" hot":"")}

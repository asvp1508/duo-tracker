/* ---------- one second a day: filming today's second, then keep it or go again ---------- */
const camWhy=e=>/NotAllowed|Security/.test(e&&e.name||"")?"The camera is blocked. Allow it for this site in your browser settings, or pick a video instead.":/NotFound|Overconstrained/.test(e&&e.name||"")?"No camera found here. Pick a video instead.":"The camera didn't start. Another app may be using it.";
async function camStream(face){const video={facingMode:{ideal:face},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}},audio={echoCancellation:false,noiseSuppression:false};
  try{return await navigator.mediaDevices.getUserMedia({video,audio})}
  catch(e){return navigator.mediaDevices.getUserMedia({video}).then(s=>{setTimeout(()=>mvSay("No microphone, so this one will be silent."),0);return s},()=>{throw e})}}
function camOpen(){
  if(vc)return toast("You're on a call. Film your second after it.");
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder)return pkAsk(today());
  let st=null,busy=false,face=lsGet(".secFace","environment"),turn=0;const day=today();
  const el=mvOpen("cam","Film today's second",`<div class="mv-stage"><video muted playsinline autoplay></video></div>
   <div class="mv-bar"><p class="mv-msg" role="status">Starting the camera…</p><div class="mv-ctl">
    <button type="button" class="mv-side" data-mv="pick">Pick a video</button>
    <button type="button" class="mv-shut" data-mv="film" disabled aria-label="Film one second"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="38"/><circle class="go" cx="42" cy="42" r="38" pathLength="1"/></svg><i></i></button>
    <button type="button" class="mv-side" data-mv="flip">Flip</button></div></div>`,{
    pick:()=>{if(!busy)pkAsk(day)},
    flip:()=>{if(busy)return;face=face==="user"?"environment":"user";lsSet(".secFace",face);start()},
    film:async b=>{if(busy||!st)return;busy=true;const s=st;
      try{const c=await mkFromCamera(s,v,()=>{b.classList.add("on");if(navigator.vibrate)try{navigator.vibrate(20)}catch(e){}});if(MV.el===el)camReview(day,c,camOpen)}
      catch(e){if(MV.el===el){b.classList.remove("on");mvSay("That one didn't record. Try again.")}}busy=false}}),v=el.querySelector("video");
  const stop=()=>{if(st)st.getTracks().forEach(t=>t.stop());st=null};MV.off.push(stop);
  async function start(){const n=++turn,b=el.querySelector(".mv-shut");b.disabled=true;stop();
    try{const s=await camStream(face);if(MV.el!==el||n!==turn)return s.getTracks().forEach(t=>t.stop());
      st=s;const f=(s.getVideoTracks()[0].getSettings()||{}).facingMode;v.classList.toggle("mirror",f?f==="user":!matchMedia("(pointer:coarse)").matches);
      v.srcObject=s;await v.play().catch(()=>{});if(!v.videoWidth)await mkWait(v,"loadeddata",8e3);if(MV.el!==el)return;
      b.disabled=false;b.focus({preventScroll:true});if(s.getAudioTracks().length)mvSay(secHas(day)?"Filming again replaces today's second.":"Tap once. It films one second.")}
    catch(e){if(MV.el===el&&n===turn)mvSay(camWhy(e))}}
  /* the camera is off while you're in another app */
  const vis=()=>{if(document.hidden)stop();else if(!st)start()};document.addEventListener("visibilitychange",vis);MV.off.push(()=>document.removeEventListener("visibilitychange",vis));
  start()}

/* plays the new clip on a loop: keep it, or go again */
function camReview(day,c,again){
  const el=mvOpen("rev","Your second",`<div class="mv-stage"><video playsinline></video><b class="mv-date">${esc(mvDate(day))}</b></div>
   <div class="mv-bar"><p class="mv-msg" role="status">${secHas(day)?"Keeping this replaces the one you had.":""}</p><div class="mv-ctl"><button type="button" data-mv="again">Go again</button><button type="button" class="mv-go" data-mv="keep">Keep it</button></div></div>`,{
    again:()=>again(),
    keep:async b=>{b.disabled=true;try{await secSave(day,c)}catch(e){b.disabled=false;return mvSay("Couldn't save that. Try once more.")}
      mvClose();render();const n=secDays(day.slice(0,4)).length;toast(`Kept. Your ${day.slice(0,4)} movie is ${secPl(n)} long.`);burst(document.querySelector(`[data-act="secDay"][data-id="${day}"]`))}});
  mvLoop(el.querySelector("video"),c.blob);el.querySelector(".mv-go").focus({preventScroll:true})}
const mvDate=d=>parseD(d).toLocaleDateString(undefined,{month:"long",day:"numeric"});

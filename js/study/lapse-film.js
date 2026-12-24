/* ---------- study timelapse: filming ----------
   Takes one still picture at a time while the study timer runs (not while paused or on a break) and ends with the session.
   Starts at one a second; when there are LPC.max pictures every other one goes and the gap doubles, so a 10 minute and a
   5 hour session both end up with a few hundred evenly spaced pictures. No sound is ever asked for.
   LP.on = {id,u,st,vid,job,keys,gap,last,base,prev,began,t0,free} while the camera is on. */
const LPC={max:720,gap:1000,out:324,hold:36,fps:24,min:24};
const LP={on:null,busy:null,clips:[],left:null,who:null,show:null};
const lpOK=()=>!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.VideoEncoder&&window.indexedDB&&window.Worker);
const lpCam=id=>navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:1280},height:{ideal:720},frameRate:{ideal:15},...(id?{deviceId:{exact:id}}:{})}});
const lpKill=st=>{if(st)st.getTracks().forEach(t=>t.stop())};
/* a study session is going: running, paused or on a break */
const lpLive=()=>S.timer?S.timer.cat==="Study":S.paused?S.paused.cat==="Study":!!S.brk;
/* Page timers slow to one a minute once the tab is in the background, and you'll be in other tabs while you study.
   A worker's timer doesn't. */
function lpClock(fn){const u=URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),500)"],{type:"text/javascript"})),w=new Worker(u);w.onmessage=fn;return ()=>{w.terminate();URL.revokeObjectURL(u)}}
async function lpAwake(){const L=LP.on;if(!L||document.hidden||!navigator.wakeLock)return;
  try{const w=await navigator.wakeLock.request("screen");if(LP.on===L)L.wake=w;else w.release()}catch(e){}}
document.addEventListener("visibilitychange",lpAwake);

async function lpStart(st){const free=await lpHold();if(!free){lpKill(st);toast("Another Duo tab is already filming");return false}
  const vid=document.createElement("video");vid.muted=true;vid.playsInline=true;vid.srcObject=st;try{await vid.play()}catch(e){}
  LP.on={id:uid(),u:me,st,vid,free,keys:[],gap:LPC.gap,last:0,base:0,prev:0,t0:Date.now()};LP.on.stop=lpClock(lpTick);lpAwake();
  try{navigator.storage.persist()}catch(e){}return true}
function lpOff(){const L=LP.on;if(!L)return null;LP.on=null;L.stop();lpKill(L.st);L.vid.srcObject=null;if(L.wake)L.wake.release().catch(()=>{});return L}

function lpTick(){const L=LP.on;if(!L)return;
  if(me!==L.u){lpOff().free();return}
  if(loading)return;
  if(!L.began){if(lpLive())L.began=true;else{if(!document.getElementById("startSheet")&&Date.now()-L.t0>4e3){lpOff().free();render()}return}}
  if(!lpLive())return lpFinish();
  const tr=L.st.getVideoTracks()[0];if(!tr||tr.readyState==="ended")return lpFinish("The camera stopped, so the clip ends there");
  if(!S.timer||tr.muted||L.taking||Date.now()-L.last<L.gap-250||L.vid.readyState<2)return;
  /* the clock drawn on the clip keeps counting across Pomodoro rounds */
  const e=elapsed();if(e<L.prev-2e3)L.base+=L.prev;L.prev=e;L.last=Date.now();L.taking=lpTake(L,L.base+e).finally(()=>{L.taking=null})}

async function lpTake(L,ms){try{const v=L.vid,k=Math.min(1,1280/Math.max(v.videoWidth,v.videoHeight)),w=Math.round(v.videoWidth*k/2)*2,h=Math.round(v.videoHeight*k/2)*2;
    if(!L.job){const f=focusInfo();L.job={id:L.id,u:L.u,at:Date.now(),name:f?f.name:"Study",color:f?f.color:"#8fb0ff",w,h};await lpPut("jobs",L.job)}
    const c=L.cv||(L.cv=document.createElement("canvas"));if(c.width!==w||c.height!==h){c.width=w;c.height=h}c.getContext("2d").drawImage(v,0,0,w,h);
    const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.85));if(!b)return;
    L.keys.push(await lpPut("frames",{s:L.id,ms,b}));lpDot();
    if(L.keys.length>=LPC.max){await lpDel("frames",...L.keys.filter((_,i)=>i%2));L.keys=L.keys.filter((_,i)=>!(i%2));L.gap*=2}
  }catch(e){console.warn("timelapse",e);if(LP.on===L)setTimeout(()=>lpFinish("Couldn't save more pictures (this device may be out of space), so the clip ends there"),0)}}

/* session over (or you pressed stop): camera off first, then make the clip */
async function lpFinish(why){const L=lpOff();if(!L)return;if(why)toast(why);render();
  try{await L.taking;if(L.job)await lpBuild(L.job)}finally{L.free();render()}}

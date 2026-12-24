/* ---------- one second a day: taking a second out of a video you already have ----------
   For a day you missed, or a better moment than the one you'd film now. The file box sits outside the page so a redraw
   while the phone's picker is open can't lose the pick. The video itself never leaves the device, only the second does. */
const pkFile=document.createElement("input");
Object.assign(pkFile,{type:"file",accept:"video/*",hidden:true,id:"pkFile"});document.body.appendChild(pkFile);
let pkDay="";
function pkAsk(day){pkDay=day;pkFile.click()}
pkFile.addEventListener("change",()=>{const f=pkFile.files[0];pkFile.value="";if(!f||!pkDay||!me||!rlOpen)return;if(f.type&&!/^video\//.test(f.type))return toast("That's not a video. Pick a video file.");pkOpen(pkDay,f)});
async function pkOpen(day,file){
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return toast("This browser can't cut videos. Try Chrome or Safari.");
  let at=0,busy=false,dur=0;
  const el=mvOpen("pick","Pick your second",`<div class="mv-stage"><video muted playsinline preload="auto"></video><b class="mv-date">${esc(mvDate(day))}</b></div>
   <div class="mv-bar"><p class="mv-msg" role="status">Opening your video…</p><input type="range" min="0" max="0" step="0.05" value="0" aria-label="Where your second starts" disabled>
   <div class="mv-ctl"><button type="button" data-mv="look" disabled>Play it</button><button type="button" class="mv-go" data-mv="use" disabled>Use this second</button></div></div>`,{
    look:()=>{if(!busy)play()},
    use:async()=>{if(busy)return;busy=true;stop();lock(true);mvSay("Cutting your second…");
      try{const c=await mkFromVideo(v,at);if(MV.el===el)camReview(day,c,()=>pkOpen(day,file))}
      catch(e){if(MV.el===el){mvSay("Couldn't cut that video. Try a different one.");lock(false)}}busy=false}});
  const v=el.querySelector("video"),r=el.querySelector("input"),url=URL.createObjectURL(file);let t=0;
  MV.off.push(()=>{clearTimeout(t);v.pause();v.removeAttribute("src");URL.revokeObjectURL(url)});
  const lock=on=>el.querySelectorAll(".mv-ctl button,input").forEach(b=>{b.disabled=on}),stop=()=>{clearTimeout(t);v.pause()};
  const say=()=>mvSay(`From ${at.toFixed(1)}s to ${Math.min(dur,at+1).toFixed(1)}s`);
  const play=()=>{stop();v.currentTime=at;v.play().then(()=>{t=setTimeout(()=>{v.pause();v.currentTime=at},1000)}).catch(()=>{})};
  r.addEventListener("input",()=>{at=+r.value;stop();v.currentTime=at;r.style.setProperty("--p",(+r.max?at/r.max*100:0)+"%");say()});r.addEventListener("change",play);
  try{v.src=url;v.load();if(v.readyState<2)await mkWait(v,"loadeddata",2e4);if(MV.el!==el)return;
    /* videos made by a browser don't say how long they are until you jump to the end */
    if(!isFinite(v.duration)){const s=mkWait(v,"seeked",8e3);v.currentTime=1e7;await s;dur=isFinite(v.duration)?v.duration:v.currentTime;v.currentTime=0}else dur=v.duration;
    if(MV.el!==el)return;if(!v.videoWidth)throw new Error("media");
    r.max=Math.max(0,dur-1).toFixed(2);lock(false);r.hidden=+r.max<=0;say();play()}
  catch(e){if(MV.el===el)mvSay("This browser can't open that video. Try it on your phone, or pick another one.")}}

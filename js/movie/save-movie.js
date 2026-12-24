/* ---------- one second a day: the movie screen, and saving it as a video file ----------
   Saving plays the movie once from the start and records the canvas and its sound, so it takes as long as the movie. */
const mvTime=ms=>{const s=Math.max(0,Math.round(ms/1e3));return Math.floor(s/60)+":"+pad(s%60)};
function movieOpen(pre,save){
  const days=secDays(pre);if(!days.length)return toast("Film a second first");
  const month=pre.length>4,title=month?parseD(pre+"-01").toLocaleDateString(undefined,{month:"long"}):pre;
  let hidden=false,P=null,R=null,lock=null;
  const el=mvOpen("play",title+" movie",`<div class="mv-stage"><canvas data-mv="pause" role="img" aria-label="Your movie"></canvas></div><div class="mv-bar"><div class="mv-line"><i></i></div><p class="mv-msg" role="status"></p><div class="mv-ctl"></div></div>`,{
    pause:()=>{if(!P||P.over||save)return;P.pause(!P.paused);ctl()},
    mute:()=>{P.mute(!P.muted);ctl()},
    again:()=>movieOpen(pre),save:()=>movieOpen(pre,true),
    share:()=>navigator.share({files:[R.file]}).catch(e=>{if(e&&e.name!=="AbortError")mvSay("Couldn't open the share menu. Try Download.")})}),
    cv=el.querySelector("canvas"),line=el.querySelector(".mv-line i"),q=el.querySelector(".mv-ctl");
  const b=(k,l,c="")=>`<button type="button" data-mv="${k}"${c?` class="${c}"`:""}>${l}</button>`;
  const ctl=()=>{q.innerHTML=P.over?(R&&R.html)||b("again","Watch again")+(window.MediaRecorder&&cv.captureStream?b("save","Save video","mv-go"):""):(save?"":b("pause",P.paused?"Play":"Pause"))+b("mute",P.muted?"Sound on":"Sound off")+(save?"":b("save","Save video"))};
  const done=async()=>{const lost=P.missed?` ${secPl(P.missed)} couldn't be loaded, so check your connection.`:"";if(R)await R.end(title,month?pre:title).catch(()=>{R=null;mvSay("The video didn't save. Try again.")});if(MV.el!==el)return;
    P.card();ctl();mvSay(R?`Your movie is ready, ${(R.file.size/1e6).toFixed(R.file.size<1e7?1:0)} MB.${lost}`:mvQ(".mv-msg").textContent||lost);const go=q.querySelector(".mv-go");if(go)go.focus({preventScroll:true});if(R&&!R.share)q.querySelector("a").click()};
  P=plStart(cv,days,{title,rec:on=>{if(R)R.hold(on)},onDone:done,onGap:on=>mvSay(on?"Getting the next clip…":save?SAVING:""),onTime:(t,i)=>{line.style.transform=`scaleX(${Math.min(1,t/P.total)})`;if(save){const l=mvTime(P.total-t);if(R&&R.left!==l&&!P.paused){R.left=l;mvSay(SAVING+" "+l+" left.")}}}});
  const SAVING="Saving. Keep this open.";
  if(save){R=svRec(cv,P);if(!R){P.stop();return mvSay("This browser can't save videos. Try Chrome or Safari.")}}
  const awake=()=>{try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(x=>{MV.el===el?lock=x:x.release()}).catch(()=>{})}catch(e){}};awake();
  const vis=()=>{if(document.hidden){hidden=!P.paused;P.pause(true)}else if(hidden){hidden=false;P.pause(false);awake()}ctl()};document.addEventListener("visibilitychange",vis);
  MV.off.push(()=>{document.removeEventListener("visibilitychange",vis);if(R)R.stop();P.stop();if(lock)lock.release().catch(()=>{})});
  ctl()}

function svRec(cv,P){
  let rec;const st=cv.captureStream?cv.captureStream(30):null,parts=[],mt=mkType();if(!st||!window.MediaRecorder)return null;
  if(P.audio)P.audio.getAudioTracks().forEach(t=>st.addTrack(t));
  try{rec=new MediaRecorder(st,{...(mt?{mimeType:mt}:{}),videoBitsPerSecond:5e6,audioBitsPerSecond:128e3})}catch(e){return null}
  rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};rec.start(1000);let url="";
  const R={share:false,file:null,html:"",
    hold:on=>{try{if(on&&rec.state==="recording")rec.pause();else if(!on&&rec.state==="paused")rec.resume()}catch(e){}},
    stop:()=>{if(rec.state!=="inactive")rec.stop();st.getTracks().forEach(t=>t.stop());if(url)setTimeout(()=>URL.revokeObjectURL(url),6e4)},
    end:(title,name)=>new Promise((ok,no)=>{rec.onstop=()=>{const type=(rec.mimeType||mt).split(";")[0]||"video/mp4";
      if(!parts.length)return no(new Error("empty"));R.file=new File(parts,`one-second-a-day-${name}.${/webm/.test(type)?"webm":"mp4"}`,{type});url=URL.createObjectURL(R.file);
      try{R.share=matchMedia("(pointer:coarse)").matches&&!!navigator.canShare&&navigator.canShare({files:[R.file]})}catch(e){}
      R.html=(R.share?`<button type="button" class="mv-go" data-mv="share">Save or share</button>`:"")+`<a class="${R.share?"":"mv-go"}" href="${url}" download="${esc(R.file.name)}">${R.share?"Download":"Download again"}</a>`;ok()};
      rec.state==="inactive"?rec.onstop():rec.stop()})};
  return R}

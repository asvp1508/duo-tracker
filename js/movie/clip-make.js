/* ---------- one second a day: making a clip ---------- */
const MK_MS=1100; /* a touch over a second, so the movie never runs out of picture */
const MK_TYPES=["video/mp4;codecs=avc1.64001F,mp4a.40.2","video/mp4;codecs=avc1.42E01F,mp4a.40.2","video/webm;codecs=vp8,opus","video/webm","video/mp4"];
/* Real MP4 first: it plays everywhere, and phones save it to Photos. Plain "video/mp4" is last because some browsers put odd codecs in it. */
const mkType=()=>window.MediaRecorder&&MediaRecorder.isTypeSupported?MK_TYPES.find(t=>MediaRecorder.isTypeSupported(t))||"":"";
const mkWait=(el,ev,ms)=>new Promise((ok,no)=>{const end=f=>x=>{clearTimeout(t);el.removeEventListener(ev,good);el.removeEventListener("error",bad);f(x)},good=end(ok),bad=end(()=>no(new Error("media"))),t=setTimeout(bad,ms);
  el.addEventListener(ev,good);el.addEventListener("error",bad)});

/* records a stream for one second. onStart runs when it is really rolling */
function mkRecord(stream,bps,onStart){return new Promise((ok,no)=>{
  const mt=mkType(),rec=new MediaRecorder(stream,{...(mt?{mimeType:mt}:{}),videoBitsPerSecond:bps,audioBitsPerSecond:64e3}),parts=[];
  rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};rec.onerror=()=>no(new Error("record"));
  const late=setTimeout(()=>{no(new Error("record"));try{rec.stop()}catch(e){}},8e3); /* a recorder that never gets going must not hang the camera */
  rec.onstart=()=>{if(onStart)onStart();setTimeout(()=>{if(rec.state!=="inactive")rec.stop()},MK_MS)};
  rec.onstop=()=>{clearTimeout(late);const b=new Blob(parts,{type:(rec.mimeType||mt||"video/mp4").split(";")[0]});b.size?ok(b):no(new Error("empty"))};
  rec.start()})}

/* the wall's little picture, 160 px on its long side */
function mkThumb(src,w,h){const k=160/Math.max(w,h),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
  const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(src,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.65)}

/* one second straight from the camera */
async function mkFromCamera(stream,video,onStart){const w=video.videoWidth,h=video.videoHeight;if(!w||!h)throw new Error("camera");
  let th="";const blob=await mkRecord(stream,2e6,()=>{if(onStart)onStart();setTimeout(()=>{th=mkThumb(video,w,h)},450)});
  return mkFit({blob,w,h,th:th||mkThumb(video,w,h)})}

/* one second out of a video that is already loaded in a <video>, from time `at`. Drawn again at up to 1280 px, so a huge
   4K phone video becomes a small clip. Its sound goes into the clip and not to the speakers. Start it from a tap. */
async function mkFromVideo(video,at,bps=2e6){
  const W=video.videoWidth,H=video.videoHeight;if(!W||!H)throw new Error("media");
  const k=Math.min(1,1280/Math.max(W,H)),c=document.createElement("canvas");c.width=Math.round(W*k/2)*2;c.height=Math.round(H*k/2)*2;
  const g=c.getContext("2d"),draw=()=>g.drawImage(video,0,0,c.width,c.height),st=c.captureStream(30);
  let raf=0,th="";const was=video.muted;
  try{
    try{let A=video.mkA;if(!A){const ac=new (window.AudioContext||window.webkitAudioContext)();A=video.mkA={ac,src:ac.createMediaElementSource(video)};MV.off.push(()=>ac.close().catch(()=>{}))}
      const out=A.ac.createMediaStreamDestination();A.src.connect(out);st.addTrack(out.stream.getAudioTracks()[0]);video.muted=false;if(A.ac.state!=="running")A.ac.resume().catch(()=>{})}catch(e){}
    video.pause();if(Math.abs(video.currentTime-at)>.01){const s=mkWait(video,"seeked",8e3);video.currentTime=at;await s}
    draw();await video.play().catch(()=>{video.muted=true;return video.play()});const loop=()=>{draw();raf=requestAnimationFrame(loop)};loop();
    const blob=await mkRecord(st,bps,()=>setTimeout(()=>{th=mkThumb(c,c.width,c.height)},450));
    return await mkFit({blob,w:c.width,h:c.height,th:th||mkThumb(c,c.width,c.height)},bps)
  }finally{cancelAnimationFrame(raf);video.pause();video.muted=was;st.getTracks().forEach(t=>t.stop())}}

/* some browsers ignore the size asked for. A clip too big for your account is squeezed again, smaller. */
async function mkFit(c,bps=2e6){if(c.blob.size<=SEC_MAX)return c;if(bps<5e5)throw new Error("big");
  const v=mkVideo(c.blob);try{await mkWait(v,"loadeddata",8e3);return {...await mkFromVideo(v,0,bps/2.5),th:c.th}}finally{URL.revokeObjectURL(v.src)}}
function mkVideo(blob){const v=document.createElement("video");v.muted=true;v.playsInline=true;v.setAttribute("playsinline","");v.preload="auto";v.src=URL.createObjectURL(blob);v.load();return v}

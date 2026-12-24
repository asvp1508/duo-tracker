/* ---------- Your trailer: saving it as a video ----------
   The browser records the canvas and the music while the trailer plays through once, so saving takes as long as watching it.
   MP4 where the browser can (it opens anywhere), otherwise WebM. Nothing is uploaded. */
const TR_TYPES=["video/mp4;codecs=avc1.640028,mp4a.40.2","video/mp4;codecs=avc1.4d0028,mp4a.40.2","video/mp4;codecs=avc1.640028,opus","video/mp4","video/webm;codecs=vp9,opus","video/webm"];
const trType=()=>window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?TR_TYPES.find(t=>MediaRecorder.isTypeSupported(t))||"":"";
function trRecorder(cv,sound){
  const type=trType(),v=cv.captureStream(30),tracks=[...v.getVideoTracks(),...(sound?sound.stream.getAudioTracks():[])],parts=[];
  const r=new MediaRecorder(new MediaStream(tracks),{mimeType:type,videoBitsPerSecond:12e6,audioBitsPerSecond:192e3});
  r.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
  const done=new Promise((ok,no)=>{r.onstop=()=>ok(new Blob(parts,{type:type.split(";")[0]}));r.onerror=e=>no(e.error||new Error("recording failed"))});
  return {start:()=>r.start(1000),stop:()=>{if(r.state!=="inactive")r.stop();v.getTracks().forEach(t=>t.stop());return done}}}
const trFile=(blob,k)=>new File([blob],"my-"+trWord(k).toLowerCase()+"-"+k.slice(0,4)+"."+(blob.type.includes("mp4")?"mp4":"webm"),{type:blob.type});
function trDownload(file){const a=document.createElement("a"),u=URL.createObjectURL(file);a.href=u;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}
/* phones get the share sheet, which is where "Save to Photos" lives */
const trCanShare=file=>{try{return matchMedia("(pointer:coarse)").matches&&!!navigator.canShare&&navigator.canShare({files:[file]})}catch(e){return false}};
async function trGive(file){if(!trCanShare(file))return trDownload(file);
  try{await navigator.share({files:[file]})}catch(e){if(e.name!=="AbortError")trDownload(file)}}

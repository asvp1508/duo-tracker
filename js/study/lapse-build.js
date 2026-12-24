/* ---------- study timelapse: turning the pictures into a clip ----------
   Up to 13.5 seconds of pictures plus a 1.5 second ending with the total, at 24 a second. Encoded right here in the browser. */
const LP_CODECS=[["avc1.640028"],["avc1.4d0028"],["avc1.42001f"],["vp09.00.31.08",true]];
async function lpCodec(w,h){for(const [codec,vp9] of LP_CODECS){const c={codec,width:w,height:h,bitrate:7e6,framerate:LPC.fps,...(vp9?{}:{avc:{format:"avc"}})};
    try{if((await VideoEncoder.isConfigSupported(c)).supported)return {c,vp9:!!vp9}}catch(e){}}
  throw new Error("This browser can't make videos")}
/* evenly spaced picks when there are more pictures than the clip needs */
const lpPick=F=>{const m=Math.min(LPC.out,F.length);return Array.from({length:m},(_,i)=>F[Math.floor(i*F.length/m)])};
function lpDraw(x,J,img,ms,p,end){const {w,h}=J,u=Math.min(w,h)/720,k=Math.min(w/img.width,h/img.height),iw=img.width*k,ih=img.height*k;
  x.fillStyle="#000";x.fillRect(0,0,w,h);x.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);
  if(end){x.fillStyle=`rgba(4,8,16,${.62*end})`;x.fillRect(0,0,w,h)}
  const g=x.createLinearGradient(0,h-240*u,0,h);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.72)");x.fillStyle=g;x.fillRect(0,h-240*u,w,240*u);
  const f=(n,b)=>{x.font=`${b} ${n*u}px Manrope,system-ui,sans-serif`};x.fillStyle="#fff";x.textBaseline="alphabetic";
  if(end){x.globalAlpha=end;x.textAlign="center";f(104,800);x.fillText(fmtDur(ms),w/2,h/2+20*u);f(34,600);x.fillText(J.name,w/2,h/2+76*u,w*.86);x.globalAlpha=1}
  else{x.textAlign="left";f(28,600);x.fillText(J.name,40*u,h-112*u,w-80*u);f(68,800);x.fillText(focusClock(ms),38*u,h-46*u)}
  x.fillStyle="rgba(255,255,255,.25)";x.fillRect(0,h-8*u,w,8*u);x.fillStyle=J.color;x.fillRect(0,h-8*u,w*p,8*u)}
async function lpEncode(J,F,step){const {c,vp9}=await lpCodec(J.w,J.h),out=[];let desc=null,bad=null;
  const enc=new VideoEncoder({error:e=>{bad=e},output:(ch,m)=>{if(m&&m.decoderConfig&&m.decoderConfig.description&&!desc){const d=m.decoderConfig.description;desc=new Uint8Array(ArrayBuffer.isView(d)?d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength):d.slice(0))}
    const d=new Uint8Array(ch.byteLength);ch.copyTo(d);out.push({d,key:ch.type==="key",i:Math.round(ch.timestamp*LPC.fps/1e6)})}});
  enc.configure(c);const cv=document.createElement("canvas");cv.width=J.w;cv.height=J.h;const x=cv.getContext("2d"),L=lpPick(F),n=L.length+LPC.hold;let img=null;
  try{for(let i=0;i<n;i++){if(bad)throw bad;const f=L[Math.min(i,L.length-1)];if(i<L.length){if(img)img.close();img=await createImageBitmap(f.b)}
      const last=F[F.length-1].ms,end=i<L.length?0:Math.min(1,(i-L.length+1)/8);lpDraw(x,J,img,end?last:f.ms,Math.min(1,(i+1)/L.length),end);
      const vf=new VideoFrame(cv,{timestamp:Math.round(i*1e6/LPC.fps),duration:Math.round(1e6/LPC.fps)});enc.encode(vf,{keyFrame:i%48===0});vf.close();
      while(enc.encodeQueueSize>6&&!bad)await new Promise(r=>{enc.addEventListener("dequeue",r,{once:true});setTimeout(r,200)});
      if(i%12===0)step(i/n)}
    await enc.flush();if(bad)throw bad}
  finally{if(img)img.close();if(enc.state!=="closed")enc.close()}
  if(out.length!==n||(!vp9&&!desc))throw new Error("The video came out incomplete");
  return {b:m4file({w:J.w,h:J.h,fps:LPC.fps,vp9,desc,frames:out}),sec:n/LPC.fps}}
async function lpPoster(J,f){const img=await createImageBitmap(f.b),c=document.createElement("canvas");c.width=Math.round(J.w/2);c.height=Math.round(J.h/2);
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);img.close();return new Promise(r=>c.toBlob(r,"image/jpeg",.8))}
/* pictures → clip. If anything fails the pictures stay, so it can be tried again from the Study tab. */
async function lpBuild(J){const F=await lpFrames(J.id);
  if(F.length<LPC.min){await lpDropJob(J.id);if(LP.left&&LP.left.id===J.id)LP.left=null;toast("That was too short to make a timelapse");return null}
  LP.busy={p:0};lpDot();render();
  try{const {b,sec}=await lpEncode(J,F,p=>{LP.busy.p=p;lpDot()});
    const clip={id:J.id,u:J.u,at:J.at,name:J.name,color:J.color,ms:F[F.length-1].ms,sec,poster:await lpPoster(J,F[F.length>>1]),b};
    await lpPut("clips",clip);await lpDropJob(J.id);if(LP.left&&LP.left.id===J.id)LP.left=null;
    if(me===J.u){LP.clips.unshift(clip);toast("Your study timelapse is ready");lpShowSoon(clip.id)}return clip}
  catch(e){console.warn("timelapse",e);if(me===J.u)LP.left={...J,n:F.length};toast("Couldn't make the clip. Your pictures are safe on the Study tab");return null}
  finally{LP.busy=null;lpDot()}}

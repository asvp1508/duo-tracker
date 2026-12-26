/* ---------- Talk with Duo: live sound in and out (Dec 25) ----------
   Mic in small pieces at 16 kHz, Gemini's voice out at 24 kHz as it arrives. Nothing is recorded or kept. */
const LV_WORKLET=`registerProcessor("duo-mic",class extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}
 process(i){const c=i[0][0];if(c){this.b.push(c.slice());this.n+=c.length;if(this.n>=sampleRate*.04){const o=new Float32Array(this.n);let k=0;for(const x of this.b){o.set(x,k);k+=x.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}})`;
const lvLoud=f=>{let s=0;for(let i=0;i<f.length;i++)s+=f[i]*f[i];return Math.sqrt(s/(f.length||1))};
const lvB64=u8=>{let s="";for(let i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s)};
/* any rate down to 16 kHz, averaging so it doesn't hiss */
function lvDown(f,rate){const k=rate/16000,n=Math.floor(f.length/k),o=new Int16Array(n);
  for(let i=0;i<n;i++){const a=Math.floor(i*k),b=Math.max(a+1,Math.floor((i+1)*k));let s=0;for(let j=a;j<b;j++)s+=f[j]||0;o[i]=Math.max(-1,Math.min(1,s/(b-a)))*32767}return new Uint8Array(o.buffer)}
/* onBit(base64, loudness) about 25 times a second. Gives back a stop function; throws "not-allowed" or "none". */
async function lvMic(ctx,onBit){if(!navigator.mediaDevices||!ctx.audioWorklet)throw "none";
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){throw "not-allowed"}
  const off=()=>st.getTracks().forEach(t=>t.stop());
  try{if(!ctx.duoMic){const u=URL.createObjectURL(new Blob([LV_WORKLET],{type:"text/javascript"}));await ctx.audioWorklet.addModule(u);ctx.duoMic=true;URL.revokeObjectURL(u)}
    const src=ctx.createMediaStreamSource(st),w=new AudioWorkletNode(ctx,"duo-mic",{numberOfOutputs:0});w.port.onmessage=e=>onBit(lvB64(lvDown(e.data,ctx.sampleRate)),lvLoud(e.data));src.connect(w);
    return ()=>{w.port.onmessage=null;try{src.disconnect()}catch(e){}off()}}catch(e){off();throw "none"}}
/* plays pieces back to back. empty() runs when it has said everything it was given. */
function lvPlayer(ctx,beat,empty){let at=0,mute=0;const on=new Set();
  return {busy:()=>on.size>0,
    add(b64){const s=atob(b64),n=s.length>>1;if(!n)return;const buf=ctx.createBuffer(1,n,24000),d=buf.getChannelData(0);
      for(let i=0;i<n;i++){let v=s.charCodeAt(i*2)|s.charCodeAt(i*2+1)<<8;if(v>32767)v-=65536;d[i]=v/32768}
      /* sound isn't allowed until a tap: keep the time it would take, so the talk carries on in words */
      if(ctx.state!=="running"){ctx.resume().catch(()=>{});mute=Math.max(mute,Date.now())+buf.duration*1e3;const k={stop:()=>clearTimeout(w)},w=setTimeout(()=>{if(on.delete(k)&&!on.size)empty()},mute-Date.now());on.add(k);return}
      const src=ctx.createBufferSource(),t=Math.max(at,ctx.currentTime+.04),loud=lvLoud(d);src.buffer=buf;src.connect(ctx.destination);src.start(t);at=t+buf.duration;on.add(src);
      const bt=setTimeout(()=>beat(Math.min(1,loud*5)),Math.max(0,(t-ctx.currentTime)*1e3));
      src.onended=()=>{clearTimeout(bt);if(on.delete(src)&&!on.size)empty()}},
    hush(){const L=[...on];on.clear();at=mute=0;L.forEach(s=>{try{s.stop()}catch(e){}})}}}

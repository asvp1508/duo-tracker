/* ---------- talk to Duo: recording for browsers that can't turn speech into text (Dec 24) ----------
   An iPhone app on the Home Screen often has no speech recognition, and Firefox has none. There we record up to 20 seconds (90 for a day plan)
   and Gemini listens to it. It stops by itself when you go quiet. Sent as WAV because Gemini takes that from every browser.
   The recording is never saved. */
const VR_RATE=16000,VR_TIMES=long=>long?[9e4,5e3]:[2e4,1500]; /* longest recording, and how much quiet ends it */
function voWav(f32){const n=f32.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),s=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  s(0,"RIFF");v.setUint32(4,36+n*2,true);s(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,VR_RATE,true);v.setUint32(28,VR_RATE*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,"data");v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,f32[i]));v.setInt16(44+i*2,x*32767,true)}
  return new Blob([b],{type:"audio/wav"})}
const voB64=blob=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]||"");r.onerror=no;r.readAsDataURL(blob)});
async function voToWav(blob,ac){const a=await ac.decodeAudioData(await blob.arrayBuffer()),o=new OfflineAudioContext(1,Math.max(1,Math.ceil(a.duration*VR_RATE)),VR_RATE),s=o.createBufferSource();
  s.buffer=a;s.connect(o.destination);s.start();return voB64(voWav((await o.startRendering()).getChannelData(0)))}
/* on: {start, wav(base64), err(code)}. Gives back {stop, cancel}. */
function voRecord(on,long){const [VR_MAX,VR_QUIET]=VR_TIMES(long);let rec=null,st=null,ac=null,iv=0,dead=false,stop=false;const parts=[];
  const free=()=>{clearInterval(iv);if(st)st.getTracks().forEach(t=>t.stop())},shut=()=>{if(ac&&ac.state!=="closed")ac.close().catch(()=>{})};
  const end=()=>{stop=true;if(rec&&rec.state!=="inactive")rec.stop()};
  (async()=>{
    if(!navigator.mediaDevices||!window.MediaRecorder)return on.err("none");
    try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){if(!dead)on.err("not-allowed");return}
    if(dead||stop){free();if(!dead)on.err("no-speech");return}
    try{ac=new (window.AudioContext||window.webkitAudioContext)();rec=new MediaRecorder(st)}catch(e){free();shut();return on.err("none")}
    rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};
    rec.onstop=async()=>{free();if(dead)return shut();try{const w=await voToWav(new Blob(parts,{type:rec.mimeType}),ac);if(!dead)on.wav(w)}catch(e){if(!dead)on.err("no-speech")}shut()};
    const an=ac.createAnalyser(),buf=new Uint8Array(an.fftSize),t0=Date.now();let spoke=0,quiet=0;ac.createMediaStreamSource(st).connect(an);rec.start();on.start();
    iv=setInterval(()=>{const n=Date.now();if(n-t0>VR_MAX)return end();an.getByteTimeDomainData(buf);const loud=Math.max(...buf.map(x=>Math.abs(x-128)))>10;
      if(loud){spoke++;quiet=0}else if(!quiet)quiet=n;if(spoke>2&&quiet&&n-quiet>VR_QUIET)end()},100)})();
  return {stop:end,cancel:()=>{dead=true;free();if(rec&&rec.state!=="inactive")rec.stop();else shut()}}}

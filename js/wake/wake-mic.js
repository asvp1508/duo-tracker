/* ---------- "hey Duo": the mic (Dec 26) ----------
   Opens the mic once and hands out small pieces (40 ms at 16 kHz). It remembers the last 3 seconds, in memory only. When "hey Duo"
   is heard the talk takes over this same open mic, so the words you say straight after it aren't lost while the line connects.
     {on(piece), last: pieces so far, stop(), alive()}   throws "blocked" or "none" */
async function wkMic(){let st;try{st=await HW.realMic({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){throw /NotAllowed|Security/.test(e&&e.name)?"blocked":"none"}
  const m={keep:75,on:null,last:[],alive:()=>st.getAudioTracks().some(t=>t.readyState==="live"),stop(){m.on=null;const L=undo.splice(0);st.getTracks().forEach(t=>t.stop());L.forEach(f=>{try{f()}catch(e){}})}},undo=[];
  const got=f=>{m.last.push(f);if(m.last.length>m.keep)m.last.shift();m.at=Date.now();if(m.on)m.on(f)};
  try{const c=new (window.AudioContext||window.webkitAudioContext)({sampleRate:16000});undo.push(()=>c.state!=="closed"&&c.close());
    /* before the first tap a browser may refuse to run sound: start as soon as it lets us */
    const wake=()=>{if(c.state==="suspended")c.resume().catch(()=>{})};for(const k of ["pointerdown","keydown"]){addEventListener(k,wake,true);undo.push(()=>removeEventListener(k,wake,true))}wake();
    const u=URL.createObjectURL(new Blob([LV_WORKLET],{type:"text/javascript"}));await c.audioWorklet.addModule(u);URL.revokeObjectURL(u);
    const s=c.createMediaStreamSource(st),w=new AudioWorkletNode(c,"duo-mic",{numberOfOutputs:0});w.port.onmessage=e=>got(e.data);s.connect(w);undo.push(()=>{w.port.onmessage=null;s.disconnect()});return m}
  catch(e){m.stop();throw "none"}}
/* the live talk: everything since "hey", then the rest as it comes. Gives back the stop. */
const wkGive=(m,onBit)=>{const to=f=>onBit(lvB64(lvDown(f,16000)),lvLoud(f)),L=m.last.splice(0);m.keep=1;m.on=to;L.forEach(to);return m.stop};
const WK_TALK=.012;
/* for the basic voice: waits until they stop talking. Gives back a recording if they said more than "hey Duo", or "" */
const wkRest=(x,m)=>new Promise(ok=>{const t0=Date.now();let said=0,quiet=0;const L=m.last.slice(-40),end=v=>{m.on=null;ok(v)};
  m.on=f=>{if(JV!==x)return end("");L.push(f);if(lvLoud(f)>WK_TALK){said++;quiet=0}else quiet++;
    if(quiet>=20&&(said>7||Date.now()-t0>900)||Date.now()-t0>12e3){if(said<=7)return end("");const o=new Float32Array(L.reduce((a,p)=>a+p.length,0));let k=0;for(const p of L){o.set(p,k);k+=p.length}voB64(voWav(o)).then(end,()=>end(""))}};
  setTimeout(()=>{if(m.on&&Date.now()-m.at>1e3)end("")},2500)});

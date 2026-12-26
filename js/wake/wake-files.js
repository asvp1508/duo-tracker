/* ---------- "hey Duo": getting the listener (Dec 26) ----------
   A small model that knows two things, the sounds of "hey Duo" and "hey Krishna". It runs on this device, so nothing it hears is sent or saved.
   Downloaded once (about 17 MB, nearly all of it the engine that Copy text uses too) and kept with that:
     sound: turns audio into a picture of its pitches     speech: Google's speech embedding (both from openWakeWord, Apache 2.0)
     names: ours, trained on thousands of voices saying the two names (Krishna the Indian and the American way) and things that sound close to them */
const WK_FILES={ort:CT_FILES.ort,wasm:CT_FILES.wasm,sound:{u:"models/wake/sound.onnx",n:1087958},speech:{u:"models/wake/speech.onnx",n:1326578},names:{u:"models/wake/names-2.onnx",n:1575806}};
const WK_ALL=Object.values(WK_FILES).reduce((a,f)=>a+f.n,0);
let wkGot=null;
/* the running listener, a worker: post it a Float32Array of 1,280 samples (80 ms at 16 kHz), it answers {score: 0 to 1} */
function wkEar(onPart){return wkGot=wkGot||(async()=>{let n=0;
  const F=Object.fromEntries(await Promise.all(Object.entries(WK_FILES).map(async([k,f])=>[k,await ctFetch(f,b=>{n+=b;if(onPart)onPart(n/WK_ALL)})])));
  const w=new Worker("js/wake/ear/ear.js",{type:"module"}),ort=URL.createObjectURL(new Blob([F.ort],{type:"text/javascript"}));
  await new Promise((ok,no)=>{w.onmessage=e=>e.data.ready?ok():no(new Error(e.data.err));w.onerror=()=>no(new Error("listener"));
    w.postMessage({...F,ort},[F.wasm.buffer,F.sound.buffer,F.speech.buffer,F.names.buffer])});
  URL.revokeObjectURL(ort);return w})().catch(e=>{wkGot=null;throw e})}

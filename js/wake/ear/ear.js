/* ---------- "hey Duo" / "hey Krishna": the listener (runs on its own thread) ----------
   Not in js/load.js: js/wake/wake-files.js starts it as a worker.
   In:  {ort, wasm, sound, speech, names} once, then Float32Array(1280), or "clear" to forget what it heard
   Out: {ready} or {err}, then {score} for each piece
   Every 80 ms: sound -> 8 rows of 32 pitches; the last 76 rows -> 96 numbers; the last 10 of those -> how much it sounds like "hey Duo" or "hey Krishna". */
let ort,sound,speech,names,left=0;
const raw=new Float32Array(1760),rows=new Float32Array(76*32),heard=new Float32Array(960);
async function start(m){ort=await import(m.ort);ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=m.wasm;
  const get=b=>ort.InferenceSession.create(b,{executionProviders:["wasm"],graphOptimizationLevel:"all"});sound=await get(m.sound);speech=await get(m.speech);names=await get(m.names);clear()}
const clear=()=>{raw.fill(0);rows.fill(0);heard.fill(0);left=19};/* pieces to go before there's enough to judge */
const run=async(s,x,d)=>(await s.run({[s.inputNames[0]]:new ort.Tensor("float32",x,d)}))[s.outputNames[0]].data;
const push=(a,b)=>{a.copyWithin(0,b.length);a.set(b,a.length-b.length)};
async function step(bit){push(raw,bit.map(v=>v*32767));push(rows,(await run(sound,raw,[1,1760])).slice(0,256).map(v=>v/10+2));
  if(left>9){left--;return 0}push(heard,await run(speech,rows,[1,76,32,1]));if(left>0){left--;return 0}
  const [d,k]=await run(names,heard,[1,960]);return Math.max(d,k*.93)}/* "hey Krishna" is said many ways, so it lets a little more through: ask it to be a bit surer */
let chain=Promise.resolve();
onmessage=e=>{const m=e.data;chain=chain.then(async()=>{if(m==="clear")clear();else if(m.ort){await start(m);postMessage({ready:1})}else postMessage({score:await step(m)})}).catch(x=>postMessage({err:String(x&&x.message||x)}))};

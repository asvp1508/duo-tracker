/* ---------- on-device camera tracking: getting the library (shared by every camera feature) ----------
   Google's MediaPipe, run right here in the browser, so no picture ever leaves the device. Pinned to 0.10.35: the 1.x versions
   send usage logs to Google. Nothing is downloaded until a camera feature opens. Every file is checked against its hash,
   then kept in its own cache (sw.js leaves VIS_CACHE alone), so the gym's bad signal only matters the first time.
     visFetch({u,n,h}, onBytes)  -> the file's bytes (u address, n size, h sha-384)
     visLib(onBytes)             -> {lib, files, at}: the module (at = its address, for a worker), and what createFromOptions wants as its first argument
   To use a new model, add it to your own feature and load it with visFetch. */
const VIS_CACHE="duo-vision",VIS_AT="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/";
const VIS_FILES=[
  {u:VIS_AT+"vision_bundle.mjs",n:136993,h:"Ll1OFMb+0geb9fpvYvxFbnpB/UjqBeQ2iVta6EtAGmIW2s0Oed/AhFDe+32PXnKs"},
  {u:VIS_AT+"wasm/vision_wasm_internal.js",n:322044,h:"Jtpn7naW+NTZaW0bqqphUxsw0EEkI57I7pi1BCbPmyTzQP/310qoQkvs8jx/gIh9"},
  {u:VIS_AT+"wasm/vision_wasm_internal.wasm",n:11153617,h:"DxwX646hT39NZpabveHTlqtRr10DJRNEQdxTe7aAg/UcsenCuu8o9NyMmSF6wHP+"}];
async function visFetch(f,onBytes){
  let box=null;try{box=await caches.open(VIS_CACHE);const hit=await box.match(f.u);if(hit){const b=new Uint8Array(await hit.arrayBuffer());if(b.length===f.n){if(onBytes)onBytes(f.n);return b}}}catch(e){}
  const r=await fetch(f.u,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});if(!r.ok||!r.body)throw new Error("download "+r.status);
  const out=new Uint8Array(f.n),rd=r.body.getReader();let at=0;
  for(;;){const {done,value}=await rd.read();if(done)break;if(at+value.length>f.n)throw new Error("wrong size");out.set(value,at);at+=value.length;if(onBytes)onBytes(value.length)}
  if(at!==f.n)throw new Error("cut off");
  if(btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-384",out))))!==f.h)throw new Error("wrong file");
  try{await box.put(f.u,new Response(out))}catch(e){/* no room: it downloads again next time */}
  return out}
let visGot=null;
function visLib(onBytes){return visGot=visGot||(async()=>{
  const [lib,loader,wasm]=await Promise.all(VIS_FILES.map(f=>visFetch(f,onBytes))),url=(b,type)=>URL.createObjectURL(new Blob([b],{type}));
  const at=url(lib,"text/javascript");return {at,lib:await import(at),files:{wasmLoaderPath:url(loader,"text/javascript"),wasmBinaryPath:url(wasm,"application/wasm")}}
})().catch(e=>{visGot=null;throw e})}

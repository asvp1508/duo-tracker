/* ---------- copy text: getting the reader ----------
   The words are read right here in the browser, so no photo ever leaves the device. Two parts are downloaded the first time only
   (about 15 MB) and then kept in their own cache, which sw.js leaves alone:
     the engine: Microsoft's ONNX Runtime from jsdelivr, checked against its hash
     the reader: PP-OCRv6 small by PaddleOCR (Apache 2.0), in models/copytext, cut down to half precision and CT_ABC's letters */
const CT_CACHE="duo-vision",CT_AT="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/";
const CT_FILES={
  ort:{u:CT_AT+"ort.wasm.bundle.min.mjs",n:77024,h:"6BIdAwCg9wGA2hDYLN3zCVAyr+OTK4s2qFUOqXyyOMHOmbTE+W9CyVIpApOKhHN8"},
  wasm:{u:CT_AT+"ort-wasm-simd-threaded.wasm",n:14848852,h:"bQJgW/bZhNOlc9KU45Zu0dyd0EFfNpkOZjfHyH/90dkZQSBBGkFTsAJaabSyYA4Z"},
  find:{u:"models/copytext/find.onnx",n:4973039},
  read:{u:"models/copytext/read.onnx",n:6206685}};
const CT_ALL=Object.values(CT_FILES).reduce((a,f)=>a+f.n,0);
async function ctFetch(f,onBytes){let box=null;
  try{box=await caches.open(CT_CACHE);const hit=await box.match(f.u);if(hit){const b=new Uint8Array(await hit.arrayBuffer());if(b.length===f.n){onBytes(f.n);return b}}}catch(e){}
  const r=await fetch(f.u,{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer"});if(!r.ok||!r.body)throw new Error("download "+r.status);
  const out=new Uint8Array(f.n),rd=r.body.getReader();let at=0;
  for(;;){const {done,value}=await rd.read();if(done)break;if(at+value.length>f.n)throw new Error("wrong size");out.set(value,at);at+=value.length;onBytes(value.length)}
  if(at!==f.n)throw new Error("cut off");
  if(f.h&&btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-384",out))))!==f.h)throw new Error("wrong file");
  try{await box.put(f.u,new Response(out))}catch(e){/* no room: it downloads again next time */}
  return out}
/* The running reader. onPart(0 to 1) follows the download. */
let ctGot=null,ctPart=null;
function ctReader(onPart){ctPart=onPart||ctPart;return ctGot=ctGot||(async()=>{let n=0;const L=Object.entries(CT_FILES);
  const F=Object.fromEntries(await Promise.all(L.map(async([k,f])=>[k,await ctFetch(f,b=>{n+=b;if(ctPart)ctPart(n/CT_ALL)})])));
  const w=new Worker("js/copytext/reader/reader.js",{type:"module"}),ort=URL.createObjectURL(new Blob([F.ort],{type:"text/javascript"}));
  await new Promise((ok,no)=>{w.onmessage=e=>e.data.ready?ok():no(new Error(e.data.err));w.onerror=()=>no(new Error("reader"));
    w.postMessage({go:"start",ort,wasm:F.wasm.buffer,find:F.find,read:F.read,abc:CT_ABC},[F.wasm.buffer,F.find.buffer,F.read.buffer])});
  URL.revokeObjectURL(ort);return w})().catch(e=>{ctGot=null;throw e})}
/* gives the memory back once the screen closes */
function ctReaderStop(){const g=ctGot;ctGot=ctPart=null;if(g)g.then(w=>w.terminate(),()=>{})}
/* reads one photo: on.found(boxes, turn), then on.line(i, {words, sure}) as each is read. Ends when all are done. */
let ctJob=0;
async function ctRead(photo,on,onPart){const w=await ctReader(onPart),id=++ctJob;
  await new Promise((ok,no)=>{w.onerror=()=>no(new Error("reader"));
    w.onmessage=e=>{const m=e.data;if(m.id!==id)return;if(m.err)no(new Error(m.err));else if(m.found)on.found(m.found,m.turn);else if(m.words)on.line(m.line,m);else if(m.done)ok()};
    w.postMessage({go:"read",id,photo},[photo.data.buffer])})}

/* ---------- copy text: the reader (runs on its own thread, so the screen never freezes) ----------
   Not in js/load.js: js/copytext/copytext-files.js starts it as a worker.
   In:  {go:"start", ort, wasm, find, read, abc}  then  {go:"read", id, photo: ImageData}
   Out: {ready}  {id, found: boxes, turn}  {id, line: i, words, sure}  {id, done}  or  {id, err} */
import {linesIn} from "./find-lines.js";
import {straighten} from "./bend.js";
import {cutLine,letters} from "./read-line.js";
let ort,find,read,abc,now=0;
const LONG=1280;
async function start(m){ort=await import(m.ort);ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=m.wasm;abc=m.abc;
  const o={executionProviders:["wasm"],graphOptimizationLevel:"all"};find=await ort.InferenceSession.create(m.find,o);read=await ort.InferenceSession.create(m.read,o)}
async function run(s,dots,w,h){const x=new ort.Tensor("float32",dots,[1,3,h,w]),r=await s.run({[s.inputNames[0]]:x});return r[s.outputNames[0]]}
/* every line of writing in the photo */
async function look(photo){const {width:W,height:H}=photo,k=Math.min(1.5,LONG/Math.max(W,H)),r=v=>Math.max(32,Math.round(v*k/32)*32),w=r(W),h=r(H);
  const a=new OffscreenCanvas(W,H);a.getContext("2d").putImageData(photo,0,0);const b=new OffscreenCanvas(w,h),g=b.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";g.drawImage(a,0,0,w,h);
  const D=g.getImageData(0,0,w,h).data,N=w*h,x=new Float32Array(N*3);for(let i=0;i<N;i++){x[i]=D[i*4+2]/127.5-1;x[N+i]=D[i*4+1]/127.5-1;x[N*2+i]=D[i*4]/127.5-1}
  const m=await run(find,x,w,h);return linesIn(m.data,w,h,W/w,H/h)}
async function line(photo,l){const c=cutLine(photo,l),r=await run(read,c.dots,c.pw,48);return letters(r.data,r.dims[1],r.dims[2],abc,c.w/c.pw)}
const turned=(l,k)=>straighten({q:l.q.map((_,i)=>l.q[(i+k)%4]),P:l.P}),wide=({q})=>Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]),tall=({q})=>Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1]);
/* Which way up is it? Reads the three longest lines each way round. Gives back how many quarter turns the letters lean right. */
async function lean(photo,Q){const T=Q.slice().sort((a,b)=>Math.max(wide(b),tall(b))-Math.max(wide(a),tall(a))).slice(0,3),side=T.filter(l=>tall(l)>wide(l)*1.3).length*2>T.length;
  const score=async k=>{let s=0;for(const l of T)s+=(await line(photo,turned(l,k))).sure;return s/T.length};
  const a=side?1:0,sa=await score(a);if(!side&&sa>.8)return a;const sb=await score(a+2);return sb>sa+.05?a+2:a}
async function all(id,photo){const Q=await look(photo);if(id!==now)return;const turn=Q.length?await lean(photo,Q):0;if(id!==now)return;
  const L=Q.map(l=>turned(l,turn));postMessage({id,found:L,turn});
  for(let i=0;i<L.length;i++){const r=await line(photo,L[i]);if(id!==now)return;postMessage({id,line:i,...r});await new Promise(r=>setTimeout(r))}
  postMessage({id,done:1})}
let chain=Promise.resolve();
onmessage=e=>{const m=e.data;if(m.go==="stop"){now=0;return}if(m.go==="read")now=m.id;
  chain=chain.then(()=>m.go==="start"?start(m).then(()=>postMessage({ready:1})):m.id===now&&all(m.id,m.photo)).catch(x=>postMessage({id:m.id,err:String(x&&x.message||x)}))};

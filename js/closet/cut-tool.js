/* ---------- digital closet: Google's cut-out model, running on your own device ----------
   MediaPipe "magic touch": you point at something in a photo and it finds the outline. About 9 MB the first time you add clothes,
   then it's kept on the device. The photo itself never leaves the device. Each file is checked against its fingerprint, so a changed file is
   refused. If it can't load (offline, or a school network blocks it), cut-plain.js cuts out a plain background instead. */
const CL_CDN="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/";
const CL_TOOL=[[CL_CDN+"vision_bundle.mjs","sha384-ab4SY/+FR9msCvHcCTSMNxTZGzrlfQPZBytYVX2byeIYBx6TOui9vvsLeq9cZJW4","text/javascript"],
  [CL_CDN+"wasm/vision_wasm_internal.js","sha384-MMmkTwRjsrcocMM4i/voctUk/2bgv860D1e8/H8lZlWQwII8hBPhO8nZRfVDWErY","text/javascript"],
  [CL_CDN+"wasm/vision_wasm_internal.wasm","sha384-5CHiizcG3SmHE9yb31ynp58+HxhuoCVp7RUsTP9sjbx28ItTh3QvnzETYPbiCp5U","application/wasm"],
  ["https://storage.googleapis.com/mediapipe-models/interactive_segmenter/magic_touch/float32/1/magic_touch.tflite","sha384-7bbysjN3gsNf2NUs4Ihqq42+np1aXSlSN3QAl/XiusEEYBiog3hvk5ZtVWMnEtrj","application/octet-stream"]];
let clToolJob=null;
async function clToolFile([u,integrity,type]){let c=null,r=null;try{c=await caches.open("duo-cutout");r=await c.match(u)}catch(e){}
  if(!r){r=await fetch(u,{integrity,mode:"cors",credentials:"omit"});if(!r.ok)throw new Error("cut-out tool "+r.status);if(c)try{await c.put(u,r.clone())}catch(e){}}
  return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type}))}
function clTool(){return clToolJob||(clToolJob=(async()=>{const U=await liveWait(Promise.all(CL_TOOL.map(clToolFile)),9e4),M=await import(U[0]);
  const t=await M.InteractiveSegmenter.createFromOptions({wasmLoaderPath:U[1],wasmBinaryPath:U[2]},{baseOptions:{modelAssetPath:U[3],delegate:"CPU"},outputConfidenceMasks:true,outputCategoryMask:false});
  U.forEach(u=>URL.revokeObjectURL(u));return t})().catch(e=>{clToolJob=null;throw e}))}

/* outline of whatever is at (x,y), each 0-1: one number 0-1 per pixel of the canvas */
async function clToolCut(cv,x,y){const t=await clTool();let out=null;
  t.segment(cv,{keypoint:{x,y}},r=>{const m=r.confidenceMasks[0];out={w:m.width,h:m.height,a:Float32Array.from(m.getAsFloat32Array())}});
  if(!out)throw new Error("no outline");return out}

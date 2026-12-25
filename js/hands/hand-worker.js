/* Control Duo: runs the hand model on its own thread, so looking at your hand never makes the app or a drawing stutter.
   hgAway(files, model, hands, cpu) gives {cpu, see(video), close()}; see() promises the raw hands. The picture is handed over inside
   the browser and dropped straight after: it never leaves the device. */
const hgWorkerCode=()=>{let t=null;
  self.onmessage=async({data:m})=>{
    try{
      if(m.model){const lib=await import(m.at),make=d=>lib.HandLandmarker.createFromOptions(m.files,{...m.opts,baseOptions:{modelAssetBuffer:m.model.slice(),delegate:d}});
        let cpu=m.cpu;if(!cpu)try{t=await make("GPU")}catch(e){cpu=true}
        if(!t)t=await make("CPU");self.postMessage({ok:true,cpu:!!cpu});return}
      let L;try{L=t.detectForVideo(m.pic,m.ms).landmarks||[]}finally{m.pic.close()}
      self.postMessage({ok:true,L:L.map(h=>h.map(p=>({x:p.x,y:p.y})))})}
    catch(e){self.postMessage({ok:false,why:String(e&&e.message||e)})}}};
async function hgAway({at,files},model,opts,cpu){
  const url=URL.createObjectURL(new Blob(["("+hgWorkerCode+")()"],{type:"text/javascript"})),w=new Worker(url);let wait=null,over=false;
  const ask=(m,move)=>new Promise((ok,no)=>{wait={ok,no};w.postMessage(m,move||[])});
  const fail=why=>{const q=wait;wait=null;if(q)q.no(new Error(why))};
  w.onmessage=({data:m})=>{if(!m.ok){fail(m.why);return}const q=wait;wait=null;if(q)q.ok(m)};w.onerror=e=>{e.preventDefault();fail("worker")};
  const close=()=>{if(over)return;over=true;w.terminate();URL.revokeObjectURL(url);const q=wait;wait=null;if(q)q.ok({L:[]})};
  try{const r=await ask({at,files,model,opts,cpu});
    return {cpu:r.cpu,away:true,close,see:async v=>{const pic=await createImageBitmap(v);if(over){pic.close();return []}return (await ask({pic,ms:performance.now()},[pic])).L}}}
  catch(e){close();throw e}}

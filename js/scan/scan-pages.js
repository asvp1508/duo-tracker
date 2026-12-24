/* ---------- page scanner: the pages you've scanned ----------
   SC (null when the scanner is closed) = {view:"cam"|"list"|"edit"|"done", pages:[page], look, name, ev, msg, busy}.
   page = {id, src: the photo (JPEG), sw, sh, q: corners, look, out: the flat page (JPEG), u: its address, w, h}.
   Everything stays in this browser's memory: no page is ever saved to Firebase or sent anywhere. */
let SC=null;
const SC_MOST=40,SC_SRC=3200;
const scCanvas=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const scJpeg=(c,q)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("jpeg")),"image/jpeg",q));
const scBreath=()=>new Promise(r=>setTimeout(r,20)); /* lets the screen draw between heavy steps */
function scDots(src,W,H,long){const k=Math.min(1,long/Math.max(W,H)),c=scCanvas(Math.max(1,Math.round(W*k)),Math.max(1,Math.round(H*k))),g=c.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";g.drawImage(src,0,0,c.width,c.height);return g.getImageData(0,0,c.width,c.height)}
/* finds the page in a picture: a quick look, then a precise one. guess: corners the camera already saw */
function scSeek(c,guess){const a=scDots(c,c.width,c.height,256),r=scQuad(a.data,a.width,a.height),q=r?r.q:guess;if(!q)return null;
  const b=scDots(c,c.width,c.height,1000);return scTighten(q,b.data,b.width,b.height,7).map(p=>p.map(v=>Math.min(1,Math.max(0,v))))}
async function scOpenPic(file){try{return await createImageBitmap(file,{imageOrientation:"from-image"})}
  catch(e){const im=new Image(),u=URL.createObjectURL(file);try{im.src=u;await im.decode();return im}finally{setTimeout(()=>URL.revokeObjectURL(u),0)}}}
/* the photo as a canvas, no bigger than it needs to be */
function scShrink(src){const W=src.videoWidth||src.naturalWidth||src.width,H=src.videoHeight||src.naturalHeight||src.height;if(!W||!H)throw new Error("empty");
  const k=Math.min(1,SC_SRC/Math.max(W,H)),c=scCanvas(Math.round(W*k),Math.round(H*k)),g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(src,0,0,c.width,c.height);return c}
/* flattens and cleans a page from its photo; c is the photo when it's already open */
async function scMake(p,c){if(!c){const im=await scOpenPic(p.src);c=scShrink(im);if(im.close)im.close()}
  const W=c.width,H=c.height,q=p.q.map(z=>[z[0]*W,z[1]*H]),mx=q.reduce((a,z)=>a+z[0]/4,0),my=q.reduce((a,z)=>a+z[1]/4,0);
  /* a hair inside the edge, so no sliver of table shows */
  const Q=q.map(z=>[z[0]+(mx-z[0])*.008,z[1]+(my-z[1])*.008]),[w,h]=scSize(Q,W,H),flat=scFlat(c.getContext("2d").getImageData(0,0,W,H),Q,w,h);
  await scBreath();scClean(flat,p.look);const o=scCanvas(w,h);o.getContext("2d").putImageData(flat,0,0);
  const out=await scJpeg(o,.8);if(p.u)URL.revokeObjectURL(p.u);Object.assign(p,{out,w,h,u:URL.createObjectURL(out)});return p}
/* a photo becomes a page. Gives back the page, or null if the scanner was closed meanwhile */
async function scAdd(src,guess){const X=SC,c=scShrink(src);await scBreath();const found=scSeek(c,guess);await scBreath();
  const p={id:uid(),src:await scJpeg(c,.92),sw:c.width,sh:c.height,q:found||SC_FULL(),seen:!!found,look:X.look};await scMake(p,c);
  if(SC!==X){URL.revokeObjectURL(p.u);return null}X.pages.push(p);X.saved=false;return p}
async function scFiles(files){const L=[...files];if(!L.length||!SC||SC.busy)return;const X=SC;let bad=0,lost=0;scCamStop();X.view="list";
  const room=SC_MOST-X.pages.length,go=L.slice(0,Math.max(0,room));
  for(let i=0;i<go.length;i++){X.busy=go.length>1?`Cleaning page ${i+1} of ${go.length}…`:"Cleaning your page…";scPaint();await scBreath();
    try{const im=await scOpenPic(go[i]),p=await scAdd(im);if(im.close)im.close();if(SC!==X)return;if(p&&!p.seen)lost++}catch(e){if(SC!==X)return;bad++}}
  X.busy="";X.msg=L.length>go.length?`One PDF holds up to ${SC_MOST} pages, so ${L.length-go.length} didn't fit.`:bad?`${bad===1?"One picture":bad+" pictures"} couldn't be opened. Try a JPG or a screenshot.`:lost?`Couldn't find the page edges on ${lost===1?"one page":lost+" pages"}. Tap it to set the corners.`:"";scPaint()}
/* after new corners, a turn or another look */
async function scAgain(L,msg){const X=SC;if(!X||X.busy)return;X.busy=msg||"Cleaning your page…";X.saved=false;scPaint();await scBreath();
  try{for(const p of L)await scMake(p)}catch(e){X.msg="Something went wrong with that page. Try again."}
  if(SC!==X){L.forEach(p=>URL.revokeObjectURL(p.u));return}X.busy="";scPaint()}

/* ---------- digital closet: the pictures ----------
   A cut-out needs see-through edges, which small JPEGs can't hold and not every phone can save as WebP. So each picture is one
   JPEG with the clothes on the top half and a black and white outline on the bottom half. Here the two are put back together,
   with a soft shadow painted in once, so nothing has to be blurred while an outfit moves under your finger. */
const CLP={};let clPicsJob=null;/* id -> {u: picture address, w, h} */
const CL_PAD=.07;
function clPicsForget(){for(const k in CLP){URL.revokeObjectURL(CLP[k].u);delete CLP[k]}}
function clPicsDrop(id){if(CLP[id]){URL.revokeObjectURL(CLP[id].u);delete CLP[id]}}
const clImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const clCanvas=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};

/* clothes canvas + outline (0-255 per pixel) -> one JPEG */
function clPack(cv,mask){const w=cv.width,h=cv.height,out=clCanvas(w,h*2),g=out.getContext("2d"),m=clCanvas(w,h),mg=m.getContext("2d"),id=mg.createImageData(w,h);
  for(let i=0;i<mask.length;i++){id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=mask[i];id.data[i*4+3]=255}
  mg.putImageData(id,0,0);g.drawImage(cv,0,0);g.drawImage(m,0,h);
  for(const q of [.84,.74,.6,.45]){const d=out.toDataURL("image/jpeg",q);if(d.length<9e4||q===.45)return d}}
/* and back: a canvas with see-through edges */
async function clCut(pic){const im=await clImg(pic),w=im.naturalWidth,h=im.naturalHeight>>1,c=clCanvas(w,h),g=c.getContext("2d",{willReadFrequently:true});
  g.drawImage(im,0,-h);const m=g.getImageData(0,0,w,h).data;g.clearRect(0,0,w,h);g.drawImage(im,0,0);const a=g.getImageData(0,0,w,h);
  for(let i=0;i<m.length;i+=4){const v=m[i];a.data[i+3]=v<24?0:v>231?255:(v-24)*1.232}
  g.putImageData(a,0,0);return c}
async function clPicMake(pic){const c=await clCut(pic),p=Math.round(Math.max(c.width,c.height)*CL_PAD),o=clCanvas(c.width+p*2,c.height+p*2),g=o.getContext("2d");
  g.shadowColor="rgba(40,28,12,.42)";g.shadowBlur=p*.8;g.shadowOffsetY=p*.38;g.drawImage(c,p,p);g.shadowColor="transparent";g.drawImage(c,p,p);
  const b=await new Promise(r=>o.toBlob(r,"image/webp",.9));return {u:URL.createObjectURL(b),w:o.width,h:o.height}}
async function clPicsPut(id,pic){const u=me;if(!/^data:image\/jpeg;base64,/.test(pic||""))return;try{const x=await clPicMake(pic);if(u!==me)return URL.revokeObjectURL(x.u);clPicsDrop(id);CLP[id]=x;clShow()}catch(e){}}

/* fetches the packs this device is missing pictures from: its own cache first, your account only if that's not enough */
function clPicsLoad(){return clPicsJob||(clPicsJob=(async()=>{const u=me,need={};if(!db)return;
  clItems().forEach(x=>{if(!CLP[x.id])(need[x.p]=need[x.p]||[]).push(x.id)});
  for(const p in need){const ref=clDoc("pics-"+p);let d=null;
    try{const s=await ref.get({source:"cache"});d=s.exists?s.data():null}catch(e){}
    if(!d||need[p].some(id=>!d[id])){try{const s=await liveWait(ref.get(),3e4);d=s.exists?s.data():d}catch(e){}}
    if(u!==me)return;if(!d)continue;
    await Promise.all(need[p].map(async id=>{if(d[id]&&!CLP[id])try{const x=await clPicMake(d[id]);if(u===me)CLP[id]=x;else URL.revokeObjectURL(x.u)}catch(e){}}));clShow()}
})().finally(()=>{clPicsJob=null}))}

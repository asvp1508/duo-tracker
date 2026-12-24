/* ---------- digital closet: from a photo to a cut-out piece ---------- */
const CL_SIDE=1024,CL_SAVE=480;
async function clOpenPhoto(file){let src;try{src=await createImageBitmap(file,{imageOrientation:"from-image"})}catch(e){const u=URL.createObjectURL(file);try{src=await clImg(u)}finally{URL.revokeObjectURL(u)}}
  const W=src.naturalWidth||src.width,H=src.naturalHeight||src.height;if(!W||!H)throw 0;const k=Math.min(1,CL_SIDE/Math.max(W,H)),c=clCanvas(W*k,H*k),g=c.getContext("2d",{willReadFrequently:true});
  g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(src,0,0,c.width,c.height);if(src.close)src.close();return c}
const clCover=a=>{let n=0;for(let i=0;i<a.length;i+=5)if(a[i]>127)n++;return n*5/a.length};
const clJoin=(a,b)=>{const o=a.slice();for(let i=0;i<o.length;i++)if(b[i]>o[i])o[i]=b[i];return o};
async function clCutAt(cv,x,y){const m=await clToolCut(cv,x,y),b=new Uint8ClampedArray(m.a.length);for(let i=0;i<b.length;i++)b[i]=m.a[i]*255;return clFull({w:m.w,h:m.h,a:clParts(b,m.w,m.h).a},cv.width,cv.height)}

/* first try: the plain cut says where the clothes are (two spots for a pair of shoes), then the model does it properly */
async function clCutFirst(cv){const p=clPlain(cv),pc=clCover(p.a),good=pc>.02&&pc<.9,mid=good?clParts(p.a,p.w,p.h).mid:[],at=mid.length?mid:[{x:.5,y:.5}];
  try{let a=await clCutAt(cv,at[0].x,at[0].y);if(at[1]&&at[1].n>at[0].n*.4&&a[Math.floor(at[1].y*cv.height)*cv.width+Math.floor(at[1].x*cv.width)]<128)a=clJoin(a,await clCutAt(cv,at[1].x,at[1].y));
    const c=clCover(a);if(c>.01&&c<.97)return {a,by:"tool"}}catch(e){console.warn("closet cut-out",e)}
  return good?{a:clFull(p,cv.width,cv.height),by:"plain"}:{a:clWhole(cv),by:"none"}}
const clWhole=cv=>new Uint8ClampedArray(cv.width*cv.height).fill(255);

/* trims to the piece, shrinks it, reads its colors, and fills what's outside with the main color so the saved picture has clean edges */
function clPiece(cv,mask){const w=cv.width,h=cv.height;let x0=w,y0=h,x1=0,y1=0;for(let i=0;i<mask.length;i++)if(mask[i]>60){const x=i%w,y=(i-x)/w;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1-x0<12||y1-y0<12)return null;const m=clCanvas(w,h),mg=m.getContext("2d"),d=mg.createImageData(w,h);for(let i=0;i<mask.length;i++){d.data[i*4]=mask[i];d.data[i*4+3]=255}mg.putImageData(d,0,0);
  const bw=x1-x0+1,bh=y1-y0+1,k=Math.min(1,CL_SAVE/Math.max(bw,bh)),W=Math.max(8,Math.round(bw*k)),H=Math.max(8,Math.round(bh*k)),cut=s=>{const c=clCanvas(W,H),g=c.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";g.drawImage(s,x0,y0,bw,bh,0,0,W,H);return [c,g,g.getImageData(0,0,W,H)]};
  const [c,g,px]=cut(cv),mk=cut(m)[2].data,a=new Uint8ClampedArray(W*H);for(let i=0;i<a.length;i++)a[i]=mk[i*4];
  const col=clMainColors(px.data,a),v=parseInt((col[0]||"#888888").slice(1),16);for(let i=0;i<a.length;i++)if(a[i]<20){px.data[i*4]=v>>16;px.data[i*4+1]=v>>8&255;px.data[i*4+2]=v&255}
  g.putImageData(px,0,0);return {pic:clPack(c,a),c:col,r:W/H}}
/* a first guess from the shape, shown already picked so a right guess needs no tap */
const clGuess=r=>r>1.3?"sneakers":r<.62?"jeans":"tee";

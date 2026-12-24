/* ---------- copy text: the photo and what's on it ----------
   CT (null when closed) = {view:"cam"|"photo", c: the photo as a canvas, L: lines, W: words in reading order, from, to: the words you
   picked (null = all), st:"get"|"look"|"read"|"ok"|"none"|"err", part, camErr}. Nothing is saved to Firebase or sent anywhere. */
let CT=null;
const CT_LONG=2600,CT_SURE=.55;
const ctCanvas=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
function ctShrink(src){const W=src.videoWidth||src.naturalWidth||src.width,H=src.videoHeight||src.naturalHeight||src.height;if(!W||!H)throw new Error("empty");
  const k=Math.min(1,CT_LONG/Math.max(W,H)),c=ctCanvas(W*k,H*k),g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(src,0,0,c.width,c.height);return c}
async function ctOpenPic(file){try{return await createImageBitmap(file,{imageOrientation:"from-image"})}
  catch(e){const im=new Image(),u=URL.createObjectURL(file);try{im.src=u;await im.decode();return im}finally{setTimeout(()=>URL.revokeObjectURL(u),0)}}}
/* a sideways photo is turned upright, and its boxes with it */
function ctTurn(X,L,turn){if(!turn)return L;const c=X.c,W=c.width,H=c.height,o=turn%2?ctCanvas(H,W):ctCanvas(W,H),g=o.getContext("2d",{willReadFrequently:true});
  const spin={1:p=>[p[1],W-p[0]],2:p=>[W-p[0],H-p[1]],3:p=>[H-p[1],p[0]]}[turn];
  g.setTransform(...{1:[0,-1,1,0,0,W],2:[-1,0,0,-1,W,H],3:[0,1,-1,0,H,0]}[turn]);g.drawImage(c,0,0);X.c=o;return L.map(l=>({...l,q:l.q.map(spin)}))}
async function ctPhoto(src){const X=CT;if(!X)return;ctCamStop();Object.assign(X,{view:"photo",L:[],W:[],from:null,to:null,edit:null,st:"get",part:0});
  try{X.c=ctShrink(src);if(src.close)src.close()}catch(e){X.st="err";X.err="Couldn't open that picture. Try a screenshot or a JPG.";X.c=null;ctPaint();return}
  ctPaint();return ctGo()}
async function ctGo(){const X=CT,run=X.run=(X.run||0)+1,here=()=>CT===X&&X.run===run;X.st="get";ctSay();
  const c=X.c,photo=c.getContext("2d").getImageData(0,0,c.width,c.height);
  try{const w=ctReader(p=>{if(here()&&X.st==="get"){X.part=p;ctSay()}});await w;if(!here())return;X.st="look";ctSay();
    await ctRead(photo,{found:(L,turn)=>{if(!here())return;X.L=ctTurn(X,L,turn);X.st="read";if(turn)ctPaint();else{ctMarks();ctSay()}},
      line:(i,m)=>{if(!here())return;const l=X.L[i];l.read=true;l.words=m.sure>=CT_SURE?m.words.filter(z=>z.t):[];ctMark(i)}});
    if(!here())return;X.W=ctWords(X.L);X.st=X.W.reduce((a,w)=>a+w.t.length,0)>1?"ok":"none";ctMarks();ctSay()}
  catch(e){if(!here())return;ctReaderStop();X.st="err";X.err=navigator.onLine===false?"You're offline. The reader has to download once, then it works offline too.":"Couldn't start the reader. Check your internet and try again.";ctSay()}}
/* the four corners of part of a line, from a to b (0 to 1), following its bend */
function ctBit(l,a,b){const q=l.q,mix=(p,z,u)=>[p[0]+(z[0]-p[0])*u,p[1]+(z[1]-p[1])*u],dx=(q[3][0]-q[0][0])*(l.bend||0),dy=(q[3][1]-q[0][1])*(l.bend||0),n=l.bend?Math.max(1,Math.ceil((b-a)*12)):1,T=[],B=[];
  for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,f=4*u*(1-u);for(const [S,m] of [[T,mix(q[0],q[1],u)],[B,mix(q[3],q[2],u)]])S.push([m[0]+dx*f,m[1]+dy*f])}
  return T.concat(B.reverse())}
/* the word at a spot on the photo, or the closest one within reach */
function ctNear(p,reach){const X=CT;let best=-1,bd=reach;X.W.forEach((w,i)=>{const P=ctBit(w.l,w.a,w.b);let d=0;const s=P.map((a,k)=>{const b=P[(k+1)%P.length],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return ((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/n});
    if(!s.every(v=>v>=0))d=Math.min(...P.map((a,k)=>{const b=P[(k+1)%P.length],x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t)}));
    if(d<bd){bd=d;best=i}});return best}

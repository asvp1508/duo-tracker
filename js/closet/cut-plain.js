/* ---------- digital closet: outlines without the model, and cleaning any outline up ----------
   clPlain works for clothes on a plain bed or floor: colors found along the photo's border are background, and it spreads inwards
   from the border until the color changes. It also tells the model (cut-tool.js) where to point. */
function clPlain(cv){const k=200/Math.max(cv.width,cv.height),w=Math.max(8,Math.round(cv.width*k)),h=Math.max(8,Math.round(cv.height*k)),c=clCanvas(w,h),g=c.getContext("2d");g.drawImage(cv,0,0,w,h);
  const d=g.getImageData(0,0,w,h).data,at=i=>[d[i*4],d[i*4+1],d[i*4+2]],far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),edge=[];
  for(let x=0;x<w;x++)edge.push(x,x+w*(h-1));for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
  const G=[];edge.forEach(i=>{const p=at(i),o=G.find(o=>far(o.p,p)<30);if(o)o.n++;else G.push({p,n:1})});const bg=G.filter(o=>o.n>edge.length*.06).map(o=>o.p);
  const a=new Uint8Array(w*h).fill(255),q=[],near=i=>bg.some(b=>far(b,at(i))<44);edge.forEach(i=>{if(a[i]&&near(i)){a[i]=0;q.push(i)}});
  while(q.length){const i=q.pop(),x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&a[j]&&near(j)&&far(at(i),at(j))<34){a[j]=0;q.push(j)}}
  return {w,h,a:clParts(a,w,h).a}}

/* keeps the big parts of an outline (both shoes, not the crumbs), and says where the middle of each one is */
function clParts(a,w,h){const id=new Int32Array(w*h),P=[{n:0}],st=[];
  for(let s=0;s<a.length;s++){if(a[s]<128||id[s])continue;const p={n:0,l:[]},k=P.push(p)-1;id[s]=k;st.push(s);
    while(st.length){const i=st.pop(),x=i%w;p.n++;if(p.n%7===0)p.l.push(i);if(x&&a[i-1]>127&&!id[i-1]){id[i-1]=k;st.push(i-1)}if(x<w-1&&a[i+1]>127&&!id[i+1]){id[i+1]=k;st.push(i+1)}if(i>=w&&a[i-w]>127&&!id[i-w]){id[i-w]=k;st.push(i-w)}if(i+w<a.length&&a[i+w]>127&&!id[i+w]){id[i+w]=k;st.push(i+w)}}}
  const max=Math.max(1,...P.map(p=>p.n)),keep=P.map(p=>p.n>max*.14),out=a.map((v,i)=>v>127&&!keep[id[i]]?0:v);
  const mid=P.filter((p,i)=>i&&keep[i]&&p.l.length).map(p=>{let x=0,y=0;p.l.forEach(i=>{x+=i%w;y+=Math.floor(i/w)});x/=p.l.length;y/=p.l.length;
    const b=p.l.reduce((m,i)=>Math.hypot(i%w-x,Math.floor(i/w)-y)<Math.hypot(m%w-x,Math.floor(m/w)-y)?i:m,p.l[0]);return {x:(b%w+.5)/w,y:(Math.floor(b/w)+.5)/h,n:p.n/(w*h)}}).sort((p,q)=>q.n-p.n);
  return {a:clFill(out,w,h),mid}}
/* fills pinholes inside a piece, but not real gaps like the one between a sleeve and the body */
function clFill(a,w,h){const seen=new Uint8Array(w*h);let all=0;for(const v of a)if(v>127)all++;
  for(let s=0;s<a.length;s++){if(a[s]>127||seen[s])continue;const l=[s];seen[s]=1;let open=false;
    for(let n=0;n<l.length;n++){const i=l[n],x=i%w;if(!x||x===w-1||i<w||i>=w*(h-1))open=true;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<a.length&&a[j]<128&&!seen[j]){seen[j]=1;l.push(j)}}
    if(!open&&l.length<all*.012)l.forEach(i=>{a[i]=255})}
  return a}
/* an outline of any size -> one 0-255 number per pixel of the photo, pulled in slightly so no background shows at the edge */
function clFull(m,w,h){const s=clCanvas(m.w,m.h),g=s.getContext("2d"),d=g.createImageData(m.w,m.h);for(let i=0;i<m.a.length;i++){d.data[i*4]=m.a[i];d.data[i*4+3]=255}g.putImageData(d,0,0);
  const c=clCanvas(w,h),o=c.getContext("2d");o.imageSmoothingQuality="high";o.drawImage(s,0,0,w,h);const p=o.getImageData(0,0,w,h).data,a=new Uint8ClampedArray(w*h);
  for(let i=0;i<a.length;i++){const x=i%w,v=Math.min(p[i*4],x?p[i*4-4]:0,x<w-1?p[i*4+4]:0,i>=w?p[(i-w)*4]:0,i+w<a.length?p[(i+w)*4]:0);a[i]=(v-90)*2.6}
  return a}

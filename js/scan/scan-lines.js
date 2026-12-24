/* ---------- page scanner: finding straight edges ----------
   Works on a small grey copy of the photo. Every line keeps the side its bright part is on, because paper is nearly
   always lighter than the table: only edges that face inwards can be the edge of a page. */
/* grey, softened a little so wood grain and small print fade out */
function scnGrey(d,w,h){const g=new Float32Array(w*h);for(let i=0,j=0;i<g.length;i++,j+=4)g[i]=d[j]*.3+d[j+1]*.59+d[j+2]*.11;
  const t=new Float32Array(w*h),at=(a,b,n)=>a<0?0:a>=n?n-1:a;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const r=y*w;t[r+x]=(g[r+at(x-1,0,w)]+2*g[r+x]+g[r+at(x+1,0,w)])/4}
  for(let y=0;y<h;y++){const u=at(y-1,0,h)*w,m=y*w,b=at(y+1,0,h)*w;for(let x=0;x<w;x++)g[m+x]=(t[u+x]+2*t[m+x]+t[b+x])/4}
  return g}
/* how fast the brightness changes, and which way it gets brighter; lv: what counts as a strong change in this photo */
function scnSlope(g,w,h){const gx=new Float32Array(w*h),gy=new Float32Array(w*h),H=new Uint32Array(256);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,a=g[i-w-1],b=g[i-w],c=g[i-w+1],e=g[i+w-1],f=g[i+w],k=g[i+w+1];
    gx[i]=(c+2*g[i+1]+k-a-2*g[i-1]-e)/8;gy[i]=(e+2*f+k-a-2*b-c)/8;H[Math.min(255,Math.hypot(gx[i],gy[i])*2|0)]++}
  let n=w*h*.03,v=255;while(v>0&&(n-=H[v])>0)v--;
  return {gx,gy,w,h,g,lv:Math.max(4,Math.min(16,v/2*.6))}}
/* Every edge dot votes for the lines it could be on. A line is {a: angle towards the bright side, r: distance from the middle}. */
function scnLines(s,most=110){const {gx,gy,w,h,lv}=s,A=120,cx=w/2,cy=h/2,R=Math.ceil(Math.hypot(cx,cy)/1.5)+2,N=R*2,V=new Float32Array(A*N),C=[],Z=[];
  for(let a=0;a<A;a++){C.push(Math.cos(a*Math.PI/60));Z.push(Math.sin(a*Math.PI/60))}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,m=Math.hypot(gx[i],gy[i]);if(m<lv*.6)continue;
    const a0=Math.round(Math.atan2(gy[i],gx[i])/Math.PI*60),v=Math.min(1.5,m/lv);
    for(let k=-3;k<=3;k++){const a=(a0+k+A*2)%A,r=((x-cx)*C[a]+(y-cy)*Z[a])/1.5+R;const f=r|0,p=r-f;V[a*N+f]+=v*(1-p);V[a*N+f+1]+=v*p}}
  const L=[],min=Math.min(w,h)*.16;
  for(let a=0;a<A;a++)for(let r=1;r<N-1;r++){const v=V[a*N+r];if(v>min&&v>=V[a*N+r-1]&&v>V[a*N+r+1])L.push({a,r,v})}
  L.sort((x,y)=>y.v-x.v);const out=[];
  for(const l of L){if(out.length>=most)break;
    if(!out.some(o=>{const d=Math.abs(o.a-l.a);return Math.min(d,A-d)<4&&Math.abs(o.r-l.r)<4}))out.push(l)}
  return out.map(l=>({a:l.a*3,nx:C[l.a],ny:Z[l.a],r:(l.r-R)*1.5+cx*C[l.a]+cy*Z[l.a],v:l.v}))}
/* where two lines cross */
function scnCross(p,q){const d=p.nx*q.ny-p.ny*q.nx;return Math.abs(d)<.2?null:[(p.r*q.ny-q.r*p.ny)/d,(p.nx*q.r-q.nx*p.r)/d]}

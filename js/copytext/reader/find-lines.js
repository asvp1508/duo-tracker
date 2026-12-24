/* ---------- copy text: where the lines of writing are ----------
   The finder model gives a glow map: how likely each dot is to be writing. Each glowing patch becomes a tilted box:
   four corners in photo dots (q), starting top left and going clockwise. P is the patch's outline. */
const GLOW=.3,SURE=.5,GROW=1.6;
const hull=P=>{P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=L=>{const H=[];for(const p of L){while(H.length>1){const a=H[H.length-2],b=H[H.length-1];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;H.pop()}H.push(p)}H.pop();return H};
  return P.length<3?P:half(P).concat(half(P.slice().reverse()))};
/* the smallest tilted box around some points, made a little bigger because the glow is thinner than the letters */
function tightBox(P){const H=hull(P);let best=null;
  for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length],n=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!n)continue;const ux=(b[0]-a[0])/n,uy=(b[1]-a[1])/n;
    let x0=1/0,x1=-1/0,y0=1/0,y1=-1/0;for(const p of H){const x=p[0]*ux+p[1]*uy,y=p[1]*ux-p[0]*uy;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const A=(x1-x0)*(y1-y0);if(!best||A<best.A)best={A,ux,uy,x0,x1,y0,y1}}
  if(!best)return null;const w=best.x1-best.x0,h=best.y1-best.y0;if(Math.min(w,h)<3)return null;
  const d=w*h*GROW/(2*(w+h)),{ux,uy}=best,at=(x,y)=>[x*ux-y*uy,x*uy+y*ux],x0=best.x0-d,x1=best.x1+d,y0=best.y0-d,y1=best.y1+d;
  const q=[at(x0,y0),at(x1,y0),at(x1,y1),at(x0,y1)];let s=0;q.forEach((p,i)=>{if(p[0]+p[1]<q[s][0]+q[s][1])s=i});
  return q.map((_,i)=>q[(s+i)%4])}
/* m: the glow map, w by h. kx, ky: from map dots to photo dots */
export function linesIn(m,w,h,kx,ky){const seen=new Uint8Array(w*h),out=[],stack=new Int32Array(w*h);
  /* touching dots count as one patch, and so do dots one step apart */
  const on=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(m[y*w+x]>GLOW){on[y*w+x]=1;if(x+1<w)on[y*w+x+1]=1;if(y+1<h){on[y*w+w+x]=1;if(x+1<w)on[y*w+w+x+1]=1}}
  for(let s=0;s<w*h;s++){if(!on[s]||seen[s])continue;let n=0,sum=0,count=0;const P=[];stack[n++]=s;seen[s]=1;
    while(n){const i=stack[--n],x=i%w,y=(i-x)/w;sum+=m[i];count++;
      const L=x>0&&on[i-1],R=x<w-1&&on[i+1],U=y>0&&on[i-w],D=y<h-1&&on[i+w];
      if(!(L&&R&&U&&D)){P.push([x,y])}
      if(L&&!seen[i-1]){seen[i-1]=1;stack[n++]=i-1}if(R&&!seen[i+1]){seen[i+1]=1;stack[n++]=i+1}
      if(U&&!seen[i-w]){seen[i-w]=1;stack[n++]=i-w}if(D&&!seen[i+w]){seen[i+w]=1;stack[n++]=i+w}}
    if(count<10||sum/count<SURE)continue;const q=tightBox(P);if(q){const big=p=>[(p[0]+.5)*kx,(p[1]+.5)*ky];out.push({q:q.map(big),P:P.map(big)})}}
  return out}

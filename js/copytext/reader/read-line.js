/* ---------- copy text: from one line's picture to its letters ---------- */
const TALL=48,WIDEST=3200;
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
/* cuts a tilted box out of the photo, straightened, as the reader model wants it: 48 dots tall, blue first, -1 to 1 */
export function cutLine(photo,{q,bend}){const {data:D,width:W,height:H}=photo,bw=(far(q[0],q[1])+far(q[3],q[2]))/2,bh=(far(q[0],q[3])+far(q[1],q[2]))/2;
  const w=Math.min(WIDEST,Math.max(8,Math.round(TALL*bw/bh))),pw=Math.max(160,Math.ceil(w/8)*8),out=new Float32Array(3*TALL*pw),N=TALL*pw;
  /* a big photo is averaged over a few spots per dot, so thin strokes don't vanish */
  const s=Math.min(4,Math.max(1,Math.round(bh/TALL))),S=s*s;
  for(let y=0;y<TALL;y++)for(let x=0;x<w;x++){let r=0,g=0,b=0;
    for(let j=0;j<s;j++)for(let i=0;i<s;i++){const u=(x+(i+.5)/s)/w,v=(y+(j+.5)/s)/TALL+bend*4*u*(1-u);
      let X=(q[0][0]*(1-u)+q[1][0]*u)*(1-v)+(q[3][0]*(1-u)+q[2][0]*u)*v-.5,Y=(q[0][1]*(1-u)+q[1][1]*u)*(1-v)+(q[3][1]*(1-u)+q[2][1]*u)*v-.5;
      X=X<0?0:X>W-1.001?W-1.001:X;Y=Y<0?0:Y>H-1.001?H-1.001:Y;const x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,k=(y0*W+x0)*4,l=k+W*4,A=(1-fx)*(1-fy),B=fx*(1-fy),C=(1-fx)*fy,E=fx*fy;
      r+=D[k]*A+D[k+4]*B+D[l]*C+D[l+4]*E;g+=D[k+1]*A+D[k+5]*B+D[l+1]*C+D[l+5]*E;b+=D[k+2]*A+D[k+6]*B+D[l+2]*C+D[l+6]*E}
    const o=y*pw+x;out[o]=b/S/127.5-1;out[N+o]=g/S/127.5-1;out[N*2+o]=r/S/127.5-1}
  return {dots:out,w,pw}}
/* The model says, for each narrow slice, which letter it sees (0 = none). Repeats of one letter are the same letter.
   Gives back the text, how sure it is, and each word with where it starts and ends along the line (0 to 1). */
export function letters(P,steps,kinds,abc,used){let was=0,sum=0,n=0;const C=[];
  for(let t=0;t<steps;t++){let k=0,v=0;for(let i=0,o=t*kinds;i<kinds;i++)if(P[o+i]>v){v=P[o+i];k=i}
    if(k&&k!==was){C.push({c:abc[k],a:t,b:t+1});sum+=v;n++}else if(k&&k===was)C[C.length-1].b=t+1;was=k}
  const words=[];let w=null;const at=t=>Math.min(1,Math.max(0,t/steps/used));
  for(const x of C){if(x.c===" "){w=null;continue}if(!w)words.push(w={t:"",a:x.a,b:x.b});w.t+=x.c;w.b=x.b}
  return {sure:n?sum/n:0,words:words.map(z=>({t:z.t,a:at(z.a-.3),b:at(z.b+.3)}))}}

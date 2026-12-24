/* ---------- draw in the air: the lines of light ----------
   A drawing is a list of strokes {c: colour number, p: [[x,y,z],…]} around the middle of the screen, about 1.5 units to each side.
   To send one, airPack turns it into a short text: every point becomes three small numbers, so a big drawing is about 20 KB
   and never needs live writes. airUnpack checks everything, since that text comes from someone else's device. */
const AIR_MAX=3000,AIR_GAP=.03,AIR_SPAN=2;
const AIR_COLS=[["Gold",[1,.68,.2]],["Sky",[.15,.72,1]],["Pink",[1,.2,.62]],["Green",[.2,1,.45]],["Violet",[.6,.32,1]],["White",[.85,.9,1]],["Rainbow",null]];
/* The colour of a stroke u units along. Rainbow keeps changing as the line gets longer. */
function airCol(c,u){const a=(AIR_COLS[c]||AIR_COLS[0])[1];if(a)return a;const h=u*1.6;return [0,2.1,4.2].map(o=>.12+.88*Math.pow(.5+.5*Math.cos(h-o),1.3))}
const airDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const airCount=L=>L.reduce((n,s)=>n+s.p.length,0);
/* Rounds off a finished stroke: a smooth curve through its points (Catmull-Rom), then evenly spaced, so fast strokes have no corners. */
function airSmooth(p){
  if(p.length<3)return p;const out=[p[0]],at=i=>p[Math.max(0,Math.min(p.length-1,i))];
  for(let i=0;i<p.length-1;i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2),n=Math.max(1,Math.min(24,Math.ceil(airDist(b,c)/AIR_GAP)));
    for(let k=1;k<=n;k++){const t=k/n,q=[0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t));
      if(airDist(q,out[out.length-1])>=AIR_GAP*.8||(i===p.length-2&&k===n))out.push(q)}}
  return out}
/* Turns a point by the view: yaw (left and right), then pitch (up and down). */
function airTurn(p,yaw,pitch){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),x=p[0]*cy+p[2]*sy,z=p[2]*cy-p[0]*sy;return [x,p[1]*cp-z*sp,p[1]*sp+z*cp]}
/* The same turn backwards: from what you see to where it sits in the drawing. */
function airUnturn(p,yaw,pitch){const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),y=p[1]*cp+p[2]*sp,z=p[2]*cp-p[1]*sp;return [p[0]*cy-z*sy,y,p[0]*sy+z*cy]}
/* Centres a drawing, makes it a standard size, and faces it the way you were looking at it. */
function airFit(L,yaw=0,pitch=0){
  const T=L.map(s=>({c:s.c,p:s.p.map(p=>airTurn(p,yaw,pitch))})),lo=[1/0,1/0,1/0],hi=[-1/0,-1/0,-1/0];
  T.forEach(s=>s.p.forEach(p=>p.forEach((v,j)=>{lo[j]=Math.min(lo[j],v);hi[j]=Math.max(hi[j],v)})));
  const m=lo.map((v,j)=>(v+hi[j])/2);let r=.2;T.forEach(s=>s.p.forEach(p=>{r=Math.max(r,airDist(p,m))}));
  const k=1.35/r;return T.map(s=>({c:s.c,p:s.p.map(p=>p.map((v,j)=>(v-m[j])*k))}))}
function airPack(L){
  return JSON.stringify(L.map(s=>{const b=new Uint8Array(s.p.length*6),v=new DataView(b.buffer);
    s.p.forEach((p,i)=>p.forEach((x,j)=>v.setInt16(i*6+j*2,Math.round(Math.max(-1,Math.min(1,x/AIR_SPAN))*32767))));
    let t="";for(const x of b)t+=String.fromCharCode(x);return [s.c,btoa(t)]}))}
function airUnpack(g){
  try{if(typeof g!=="string"||g.length>2e5)return null;let left=AIR_MAX*2;const out=[];
    for(const [c,t] of JSON.parse(g)){const s=atob(t),n=Math.min(left,Math.floor(s.length/6)),v=new DataView(Uint8Array.from(s,x=>x.charCodeAt(0)).buffer),p=[];
      for(let i=0;i<n;i++)p.push([0,1,2].map(j=>v.getInt16(i*6+j*2)/32767*AIR_SPAN));
      left-=n;if(p.length)out.push({c:AIR_COLS[c]?+c:0,p})}
    return out.length?out:null}catch(e){return null}}

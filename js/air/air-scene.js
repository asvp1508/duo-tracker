/* ---------- draw in the air: the scene ----------
   Turns strokes into glow pieces, keeps the view (turn, tilt, zoom) and draws a frame. AIR is the open screen, or null. */
const AIR_FAR=4.2,AIR_LENS=1.35,AIR_WIDE=.017;
let AIR=null;
/* Faint floating specks. They turn with the drawing, so you can feel the depth. */
const AIR_DUST=[...Array(110)].map((_,i)=>{const r=n=>{const s=Math.sin(i*127.1+n*311.7)*43758.5453;return s-Math.floor(s)};return [(r(1)-.5)*7,(r(2)-.5)*5,(r(3)-.5)*5,.0025+.004*r(4),r(5)]});
/* All the pieces, 12 numbers each: from (x y z width), to (x y z width), colour and how far along the line it is. */
function airPieces(L){
  const f=new Float32Array((AIR_DUST.length+airCount(L))*12);let n=0;const put=(...v)=>{f.set(v,n*12);n++};
  AIR_DUST.forEach(([x,y,z,w,k])=>put(x,y,z,w,x,y,z,w,.16+.1*k,.2+.1*k,.36,-.01-k));
  L.forEach(s=>{const N=s.p.length;let u=0;if(N===1){const p=s.p[0],w=AIR_WIDE*1.5;put(...p,w,...p,w,...airCol(s.c,0),0);return}
    const wide=i=>AIR_WIDE*(.3+.7*Math.min(1,i/9,(N-1-i)/9));
    for(let i=1;i<N;i++){const a=s.p[i-1],b=s.p[i];u+=airDist(a,b);put(...a,wide(i-1),...b,wide(i),...airCol(s.c,u),u)}});
  return {f:f.subarray(0,n*12),n}}
function airDraw(A,show){
  if(A.dirty){const r=airPieces(A.now?[...A.lines,A.now]:A.lines);A.gl.fill(r.f);A.n=r.n;A.dirty=false}
  A.gl.draw(show==null?A.n:Math.min(A.n,AIR_DUST.length+show),{yaw:A.yaw,pitch:A.pitch,zoom:A.zoom,time:(performance.now()-A.t0)/1000})}
function airSize(A){const r=A.cv.getBoundingClientRect(),k=Math.min(devicePixelRatio||1,2)*(A.sharp||1);A.w=r.width;A.h=r.height;A.cv.width=Math.max(1,Math.round(r.width*k));A.cv.height=Math.max(1,Math.round(r.height*k))}
/* Where a spot on the screen is in the drawing, at a given depth. It stays exactly under your finger, whatever the depth. */
function airSpot(A,x,y,deep){const s=Math.min(A.w,A.h)*A.zoom*AIR_LENS,d=(AIR_FAR-deep)/s;return airUnturn([(x-A.w/2)*d,(A.h/2-y)*d,deep],A.yaw,A.pitch)}
/* How deep a finger stroke is u units along. The line drifts nearer and further, so even a flat doodle turns into a 3D shape. */
const airWave=u=>.3*Math.sin(u*1.7);
const airMove=(A,dx,dy)=>{A.yaw+=dx*.008;A.pitch=Math.max(-1.45,Math.min(1.45,A.pitch+dy*.008))};
const airZoom=(A,k)=>{A.zoom=Math.max(.4,Math.min(3,A.zoom*k))};
/* Falling behind (a big drawing, a slow device): fewer pixels, so it stays smooth. */
function airPace(A,dt){A.gap=(A.gap||16)*.95+dt*.05;if(A.gap>23&&(A.late=(A.late||0)+1)>30&&(A.sharp||1)>.5){A.sharp=(A.sharp||1)*.75;A.late=0;A.gap=16;airSize(A)}}
/* Each frame: replay the light being drawn, keep gliding after a spin, turn slowly by itself in the viewer. */
function airLoop(A){
  let last=0;const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const frame=ts=>{if(AIR!==A)return;A.raf=requestAnimationFrame(frame);if(document.hidden)return;const dt=Math.min(50,last?ts-last:16);last=ts;airPace(A,dt);
    if(!A.held){airMove(A,A.vx,A.vy);const k=Math.pow(.95,dt/16);A.vx*=k;A.vy*=k;if(A.view&&!still)A.yaw+=dt*.00035}
    if(A.play!=null){A.play+=dt;const all=A.n-AIR_DUST.length,ms=Math.max(1400,Math.min(6000,all*4));if(A.play>=ms)A.play=null;else return airDraw(A,Math.floor(all*A.play/ms))}
    airDraw(A)};
  A.raf=requestAnimationFrame(frame)}
/* A square picture of the drawing on its dark background: the chat picture, and what Save gives you. */
function airPicture(L,side){
  const cv=document.createElement("canvas"),out=document.createElement("canvas");cv.width=cv.height=out.width=out.height=side;const gl=airGL(cv);if(!gl)return null;
  const g=out.getContext("2d"),bg=g.createRadialGradient(side/2,side/2,0,side/2,side/2,side*.72);bg.addColorStop(0,"#0d1024");bg.addColorStop(1,"#04050b");g.fillStyle=bg;g.fillRect(0,0,side,side);
  airDraw({gl,lines:L,dirty:true,yaw:0,pitch:0,zoom:.92,t0:performance.now()});g.drawImage(cv,0,0);gl.end();return out.toDataURL("image/jpeg",.86)}

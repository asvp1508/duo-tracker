/* Control Duo: the glowing dots on your fingers, drawn over everything. No blur filters: the glow is one small picture reused. */
const HG_LINES=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]],HG_TIPS=[4,8,12,16,20];
let hgGlow=null;
function hgSprite(){if(hgGlow)return hgGlow;const c=hgGlow=document.createElement("canvas"),x=(c.width=c.height=64,c.getContext("2d")),g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,"#fff");g.addColorStop(.16,"rgba(190,243,255,.95)");g.addColorStop(.4,"rgba(70,200,255,.35)");g.addColorStop(1,"rgba(40,150,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return c}
function hgDots(cv,H,as,t){
  const x=cv.getContext("2d"),d=Math.min(2,devicePixelRatio||1),W=innerWidth,h=innerHeight;
  if(cv.width!==Math.round(W*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(W*d);cv.height=Math.round(h*d)}
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,h);const G=hgSprite(),timer=S.timer||S.paused;
  for(const o of H){const P=o.pts.map(p=>hgPx(p,as)),fade=Math.max(0,1-(t-o.seen)/HG_LOST),big=hgClamp(hgD(P[0],P[9])/9,9,26);
    x.globalAlpha=.42*fade;x.strokeStyle="#6fd6ff";x.lineWidth=1.5;x.beginPath();for(const L of HG_LINES)L.forEach((n,i)=>i?x.lineTo(P[n].x,P[n].y):x.moveTo(P[n].x,P[n].y));x.stroke();
    P.forEach((p,i)=>{const s=(HG_TIPS.includes(i)?2.1:1.1)*big;x.globalAlpha=(HG_TIPS.includes(i)?1:.6)*fade;x.drawImage(G,p.x-s/2,p.y-s/2,s,s)});
    x.globalAlpha=fade;x.strokeStyle="#d9f8ff";x.lineWidth=3;
    if(o.pinch){x.beginPath();x.arc((P[4].x+P[8].x)/2,(P[4].y+P[8].y)/2,big*1.1,0,6.283);x.stroke()}
    if(o.k>.15&&timer&&!hc3D()){const r=hgD(P[0],P[9])*.62,c={x:(P[0].x+P[9].x)/2,y:(P[0].y+P[9].y)/2};x.lineWidth=5;x.beginPath();x.arc(c.x,c.y,r,-1.571,-1.571+6.283*o.k);x.stroke()}}
  x.globalAlpha=1}

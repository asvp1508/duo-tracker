/* ---------- AI spotter: the glowing skeleton ----------
   Drawn as layered see-through strokes that add up to light (no blur filters: slow on phones, and Safari has none on canvas).
   pts are screen pixels. o = {col, col2, hot:[joint names that are slipping], joints:[joints of this lift], side, p, trail, t}. */
const SP_BONES=[[11,12],[23,24],[11,23],[12,24],[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]];
const SP_HOT="#ff5b4d",SP_DOTS=[11,12,13,14,15,16,23,24,25,26,27,28];
function spGlow(x,a,b,w,col,k){x.strokeStyle=col;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);
  for(const [m,al] of [[11,.022],[8.6,.03],[6.6,.04],[5,.055],[3.7,.075],[2.7,.1],[1.9,.16],[1,.7]]){x.globalAlpha=al*k;x.lineWidth=w*m;x.stroke()}
  x.globalAlpha=.9*k;x.strokeStyle="#fff";x.lineWidth=Math.max(1,w*.34);x.stroke()}
function spDot(x,p,r,col,k){x.globalAlpha=k;const s=r*7;x.drawImage(vxSprite(col,64),p.x-s/2,p.y-s/2,s,s)}
/* the ring around the working joint: fills as you reach full range, with a mark where the rep starts to count */
function spGauge(x,c,r,p,need,col){const a0=-Math.PI/2,full=Math.PI*2,q=Math.max(0,Math.min(1,p));x.lineCap="butt";
  x.globalAlpha=.25;x.strokeStyle="#fff";x.lineWidth=r*.1;x.beginPath();x.arc(c.x,c.y,r,0,full);x.stroke();
  x.globalAlpha=.95;x.strokeStyle=col;x.lineWidth=r*.2;x.beginPath();x.arc(c.x,c.y,r,a0,a0+full*q);x.stroke();
  const m=a0+full*need;x.strokeStyle="#fff";x.lineWidth=r*.09;x.beginPath();x.moveTo(c.x+Math.cos(m)*r*.8,c.y+Math.sin(m)*r*.8);x.lineTo(c.x+Math.cos(m)*r*1.22,c.y+Math.sin(m)*r*1.22);x.stroke();x.lineCap="round"}
function spDraw(x,pts,o){
  const sh=spMid(pts[11],pts[12]),hp=spMid(pts[23],pts[24]),size=Math.max(40,spDist(sh,hp)),w=Math.max(2.5,size*.035);
  const idx=j=>[SPJ[j],SPJ[j]+1],hot=new Set((o.hot||[]).flatMap(idx)),seen=i=>Math.max(0,Math.min(1,((pts[i].v??1)-.25)*2));
  x.save();x.lineCap="round";x.lineJoin="round";x.globalCompositeOperation="lighter";
  /* path of the bar (or your hips): where the working joint has been for the last second and a bit */
  const T=o.trail||[];for(let i=1;i<T.length;i++){const k=i/T.length;x.globalAlpha=k*k*.6;x.strokeStyle=o.col2;x.lineWidth=w*(.4+k*1.6);x.beginPath();x.moveTo(T[i-1].x,T[i-1].y);x.lineTo(T[i].x,T[i].y);x.stroke()}
  for(const [a,b] of SP_BONES){const k=Math.min(seen(a),seen(b));if(k<=0)continue;const bad=hot.has(a)&&hot.has(b);
    spGlow(x,pts[a],pts[b],bad?w*1.35:w,bad?SP_HOT:a%2?o.col:o.col2,k);
    /* light running down the bones */
    if(!reduce){const u=(o.t*.0006+a*.13)%1,q={x:pts[a].x+(pts[b].x-pts[a].x)*u,y:pts[a].y+(pts[b].y-pts[a].y)*u};spDot(x,q,w*.8,bad?SP_HOT:"#ffffff",k*.5*Math.sin(u*Math.PI))}}
  const hd=pts[0];if(seen(0)>0){const r=size*.2;x.globalAlpha=.8*seen(0);spGlowRing(x,hd,r,w*.8,o.col)}
  const nk=spMid(sh,hd);if(seen(0)>0)spGlow(x,sh,nk,w*.8,o.col,seen(0)*.8);
  for(const i of SP_DOTS){const k=seen(i);if(k>0)spDot(x,pts[i],w*(hot.has(i)?2:1.4),hot.has(i)?SP_HOT:i%2?o.col:o.col2,k)}
  if(o.gauge)for(const i of o.gauge)if(seen(i)>0)spGauge(x,pts[i],size*.19,o.p,o.need,o.hot&&o.hot.length?SP_HOT:o.col);
  x.restore()}
function spGlowRing(x,c,r,w,col){x.strokeStyle=col;x.beginPath();x.arc(c.x,c.y,r,0,7);const k=x.globalAlpha;for(const [m,a] of [[9,.025],[6.5,.04],[4.6,.06],[3.1,.09],[2,.15],[1,.75]]){x.globalAlpha=k*a;x.lineWidth=w*m;x.stroke()}x.globalAlpha=1}
/* a counted rep: a ring of light from the middle of your body */
function spWave(x,c,age,col,W){if(age>=1||reduce)return;x.save();x.globalCompositeOperation="lighter";x.globalAlpha=(1-age)*(1-age)*.8;x.strokeStyle=col;x.lineWidth=(1-age)*18+1;x.beginPath();x.arc(c.x,c.y,W*.08+age*W*.75,0,7);x.stroke();x.restore()}

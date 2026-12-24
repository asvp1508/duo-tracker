/* ---------- desk mode: the clock (Dec 24) ----------
   A watch dial drawn once on a canvas (metal rim, engraved rosette, raised hour marks) in your theme's colours.
   Only the hands move, and the browser turns those by itself, so a phone can sit on it for hours. */
function deskColours(){const T=themeOf(themeNow()),gold=!!(T.gold||T.metal);
  return {face:mixC(T.bg,T.hi,.75),deep:mixC(T.bg,"#000000",.55),accent:T.red,
    hi:gold?T.sun1:mixC("#ffffff",T.ink,.5),mid:gold?T.red:mixC("#aab2bb",T.red,.1),low:gold?mixC(T.g1,"#000000",.45):mixC("#3b4149",T.bg,.3)}}
const dkA=(h,a)=>`rgba(${hx(h).join()},${a})`;
/* light comes from the top left, so metal is bright there and at the opposite edge */
function dkMetal(x,C,turn=0){const g=x.createConicGradient(turn-Math.PI*.75,0,0);
  [[0,C.hi],[.09,C.mid],[.24,C.low],[.38,C.mid],[.5,C.hi],[.6,C.mid],[.76,C.low],[.9,C.mid],[1,C.hi]].forEach(([p,c])=>g.addColorStop(p,c));return g}
function dkRing(x,r1,r2,fill){const o=Math.PI*2;x.beginPath();x.arc(0,0,r1,0,o);if(r2){x.moveTo(r2,0);x.arc(0,0,r2,0,o,true)}x.fillStyle=fill;x.fill()}
/* one engraved line: a dark cut with a lit edge beside it */
function dkCut(x,C,path,w=1.6){const lit=x.createConicGradient(-Math.PI*.75,0,0);
  [[0,.5],[.2,.08],[.36,.1],[.5,.36],[.66,.08],[.84,.12],[1,.5]].forEach(([p,a])=>lit.addColorStop(p,dkA(C.hi,a)));
  x.lineWidth=w;x.strokeStyle="rgba(0,0,0,.42)";path(1.3);x.strokeStyle=lit;path(0)}
function dkRosette(x,C){
  for(let i=0;i<48;i++){const a=i/48*Math.PI*2;dkCut(x,C,o=>{x.beginPath();x.arc(Math.cos(a)*105+o,Math.sin(a)*105+o,105,0,7);x.stroke()},1.1)}
  const petals=(r,len,w,n,off)=>{for(let i=0;i<n;i++)dkCut(x,C,o=>{x.save();x.translate(o,o);x.rotate((i+off)/n*Math.PI*2);x.beginPath();
    x.moveTo(0,-r);x.quadraticCurveTo(w,-r-len*.45,0,-r-len);x.quadraticCurveTo(-w,-r-len*.45,0,-r);x.stroke();x.restore()})};
  petals(214,78,30,24,0);petals(222,54,17,24,0);petals(214,78,30,24,.5);
  for(const r of [212,298,304])dkCut(x,C,o=>{x.beginPath();x.arc(o,o,r,0,7);x.stroke()})}
function dkMarks(x,C){
  for(let i=0;i<60;i++){x.save();x.rotate(i*Math.PI/30);x.fillStyle=dkA(C.hi,i%5?.5:.9);x.fillRect(i%5?-1:-1.8,-410,i%5?2:3.6,i%5?12:16);x.restore()}
  /* raised batons, two faces each, with a real shadow */
  const bar=dx=>{x.save();x.shadowColor="rgba(0,0,0,.7)";x.shadowBlur=9;x.shadowOffsetX=4;x.shadowOffsetY=5;x.fillStyle=C.mid;x.fillRect(dx-8,-388,16,66);x.restore();
    x.fillStyle=C.hi;x.fillRect(dx-8,-388,8,66);x.fillStyle=mixC(C.mid,C.low,.55);x.fillRect(dx,-388,8,66)};
  for(let i=0;i<12;i++){x.save();x.rotate(i*Math.PI/6);if(i)bar(0);else{bar(-12);bar(12)}x.restore()}}
function deskDial(cv,C){const px=Math.round(cv.clientWidth*Math.min(3,devicePixelRatio||1));if(px<2)return;cv.width=cv.height=px;
  const x=cv.getContext("2d");x.scale(px/1000,px/1000);x.translate(500,500);
  dkRing(x,474,440,dkMetal(x,C));dkRing(x,442,426,dkMetal(x,C,Math.PI));
  const f=x.createRadialGradient(-90,-120,30,0,0,428);f.addColorStop(0,mixC(C.face,C.hi,.14));f.addColorStop(.6,C.face);f.addColorStop(1,C.deep);dkRing(x,428,0,f);
  x.save();x.beginPath();x.arc(0,0,428,0,7);x.clip();
  const s=x.createConicGradient(-Math.PI*.75,0,0);[[0,.24],[.13,0],[.38,0],[.5,.14],[.62,0],[.87,0],[1,.24]].forEach(([p,a])=>s.addColorStop(p,dkA(C.hi,a)));x.fillStyle=s;x.fillRect(-430,-430,860,860);
  dkRosette(x,C);dkMarks(x,C);
  /* the rim's shadow on the dial */
  const v=x.createRadialGradient(10,16,372,10,16,440);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.6)");x.fillStyle=v;x.fillRect(-430,-430,860,860);x.restore()}
/* hands: each is a shadow and the hand itself, turned together so the shadow always falls the same way */
function deskHands(C){const leaf=(len,w,tail)=>[`M0 ${tail} L${-w} 0 L0 ${-len}Z`,`M0 ${tail} L${w} 0 L0 ${-len}Z`];
  const svg=(cls,d)=>`<svg class="dkh ${cls}" viewBox="-500 -500 1000 1000">${d}</svg>`,
    hand=(k,len,w,tail)=>{const [l,r]=leaf(len,w,tail);return svg(k+" sh",`<path d="M0 ${tail} L${-w} 0 L0 ${-len} L${w} 0Z" fill="#000" opacity=".4"/>`)+svg(k,`<path d="${l}" fill="${C.hi}"/><path d="${r}" fill="${mixC(C.mid,C.low,.45)}"/>`)};
  const sec=c=>`<path d="M-2.2 96 L2.2 96 L1.2 -396 L-1.2 -396Z" fill="${c}"/><circle cy="70" r="13" fill="${c}"/>`;
  return hand("h",236,17,48)+hand("m",366,13,54)+svg("s sh",`<g opacity=".35">${sec("#000")}</g>`)+svg("s",sec(C.accent))
    +svg("pin",`<circle r="17" fill="${C.low}"/><circle r="15" fill="${C.mid}"/><circle cx="-4" cy="-4" r="7" fill="${C.hi}" opacity=".8"/>`)}

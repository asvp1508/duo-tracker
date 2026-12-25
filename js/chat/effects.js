/* ---------- text effects ----------
   The message carries fx. It plays once for the sender when it's sent and once for my duo when they see it (.fxT remembers
   the newest one played on this device), and "↻" under the text plays it again. */
const FX={confetti:"Confetti",hearts:"Hearts",slam:"Slam"},FX_IC={confetti:"🎉",hearts:"💕",slam:"💥"},SLAM_MS=650;
let fxRun=null,fxRaf=0;
const fxCalm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function fxCheck(){
  slamPaint();if(!document.getElementById("chatLog")||document.visibilityState!=="visible"||!rlOpen)return;
  const from=Math.max(+lsGet(".fxT",0)||0,Date.now()-7*864e5),x=chatAll().filter(m=>FX[m.fx]&&m.from!==me&&m.t>from).pop();if(!x)return;
  lsSet(".fxT",x.t);setTimeout(()=>{if(tab==="chat")fxPlay(x)},350)}
function fxPlay(x){if(!FX[x.fx]||fxCalm())return;if(x.fx==="slam"){fxRun={id:x.id,at:performance.now()};slamPaint();return}fxRain(x.fx)}
/* a repaint can replace the bubble mid-slam, so it picks up where it was */
function slamPaint(){
  const r=fxRun;if(!r)return;const t=performance.now()-r.at,log=document.getElementById("chatLog");if(t>SLAM_MS||!log){fxRun=null;return}
  const b=log.querySelector(`[data-mid="${CSS.escape(r.id)}"] .brow`);if(!b||b.classList.contains("slam"))return;
  b.style.animationDelay=log.style.animationDelay=-Math.round(t)+"ms";b.classList.add("slam");log.classList.add("quake");
  setTimeout(()=>{b.classList.remove("slam");log.classList.remove("quake")},SLAM_MS-t+30)}
function fxStop(){cancelAnimationFrame(fxRaf);const c=document.getElementById("fxCv");if(c)c.remove()}
function fxRain(kind){
  fxStop();const R=Math.random,W=innerWidth,H=innerHeight,k=Math.min(2,devicePixelRatio||1),cv=document.createElement("canvas"),g=cv.getContext("2d"),heart=kind==="hearts";
  cv.id="fxCv";cv.width=W*k;cv.height=H*k;cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);
  const n=heart?Math.min(42,16+W/40):Math.min(150,60+W/12),cols=["#ff5d73","#ffd23f","#3bceac","#4d9de0","#b388ff","#ff9f43"];
  const P=[...Array(Math.round(n))].map((_,i)=>heart?{x:R()*W,y:H+30+R()*H*.7,v:220+R()*230,s:16+R()*30,p:R()*6.3,c:["#ff4d6d","#ff758f","#ff8fa3","#e63965"][i%4]}
    :{x:i%2?-10:W+10,y:H*(.35+R()*.3),vx:(i%2?1:-1)*(150+R()*W*.75),vy:-(250+R()*520),s:6+R()*7,p:R()*6.3,w:4+R()*9,c:cols[i%6]});
  const t0=performance.now();let last=t0;
  const step=now=>{const t=(now-t0)/1e3,dt=Math.min(.05,(now-last)/1e3);last=now;const life=heart?3.4:3;if(t>life||!cv.isConnected)return fxStop();
    g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);g.globalAlpha=Math.min(1,(life-t)/.6);
    for(const p of P){g.fillStyle=p.c;
      if(heart){p.y-=p.v*dt;const x=p.x+Math.sin(p.p+t*2)*18,s=p.s/2;g.beginPath();g.moveTo(x,p.y+s);g.bezierCurveTo(x-s*1.9,p.y-s*.3,x-s*.9,p.y-s*1.5,x,p.y-s*.45);g.bezierCurveTo(x+s*.9,p.y-s*1.5,x+s*1.9,p.y-s*.3,x,p.y+s);g.fill()}
      else{p.vx*=1-1.5*dt;p.vy+=620*dt;p.vy=Math.min(p.vy,230);p.x+=p.vx*dt;p.y+=p.vy*dt;g.save();g.translate(p.x+Math.sin(p.p+t*3)*8,p.y);g.rotate(p.p+t*p.w*.4);g.scale(1,Math.cos(p.p+t*p.w));g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);g.restore()}}
    fxRaf=requestAnimationFrame(step)};
  fxRaf=requestAnimationFrame(step)}

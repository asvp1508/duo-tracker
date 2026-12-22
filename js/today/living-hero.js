/* ---------- living hero ---------- */
const HERO_DAYS=28;
function heroItems(X,N=HERO_DAYS){
  const t=today(X),out=[],from=addDays(t,-N+1),inR=d=>d>=from&&d<=t,di=d=>N-1+daysUntil(d,X);
  X.time.filter(e=>e.cat==="Study").forEach(e=>{const d=dayOf(e.start,X);if(inR(d))out.push({cat:"study",day:di(d),w:Math.min(2.2,.7+entryMs(e)/36e5*.6),label:"Study · "+(subjOf(X,e.subjectId)?.name||"session")+" · "+fmtDur(entryMs(e))+" · "+niceDate(d)})});
  const g={};X.sets.forEach(x=>{if(inR(x.date))g[x.date]=(g[x.date]||0)+1});Object.entries(g).forEach(([d,n])=>out.push({cat:"gym",day:di(d),w:Math.min(2.2,.8+n*.12),label:"Gym · "+n+" sets · "+niceDate(d)}));
  movesOf(X).forEach(m=>{if(inR(m.date)&&MOVES[m.kind])out.push({cat:"gym",day:di(m.date),w:Math.min(2.2,.7+(+m.min||0)/60),label:MOVES[m.kind].l+" · "+(m.type?m.type+" · ":"")+(+m.min||0)+" min · "+niceDate(m.date)})});
  X.sleep.forEach(e=>{if(inR(e.date)){const h=sleepHrs(e);out.push({cat:"sleep",day:di(e.date),w:.6+Math.min(1.4,h/8),label:"Sleep · "+h.toFixed(1)+"h · "+niceDate(e.date)})}});
  X.skills.forEach(sk=>Object.keys(sk.days).forEach(d=>{if(inR(d))out.push({cat:"skill",day:di(d),w:1,label:sk.name+" · "+niceDate(d)})}));
  const f=new Set(X.food.filter(x=>inR(x.date)).map(x=>x.date));f.forEach(d=>out.push({cat:"food",day:di(d),w:.8,label:"Food logged · "+niceDate(d)}));
  return out;
}
const heroCount=X=>heroItems(X).length;
let heroAng=0.6,heroRAF=0;
function startHero(){
  cancelAnimationFrame(heroRAF);
  const cv=document.getElementById("heroCv");if(!cv)return;
  const box=cv.parentElement,tip=document.getElementById("heroTip"),ctx=cv.getContext("2d");if(!ctx)return;
  const cs=getComputedStyle(document.documentElement),C={me:cs.getPropertyValue("--red").trim(),bud:cs.getPropertyValue("--blue").trim(),ink:cs.getPropertyValue("--ink").trim(),sun:cs.getPropertyValue("--sun1").trim()};
  const weak=(navigator.hardwareConcurrency||4)<=2||matchMedia("(max-width:700px)").matches;
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const BAND={skill:.62,study:.28,food:-.05,gym:-.32,sleep:-.6};
  const pts=[];
  [me,...buddyIds()].forEach((id,wi)=>{const X=id===me?S:buddies[id];if(!X)return;heroItems(X).forEach(it=>{const lon=it.day/HERO_DAYS*Math.PI*2+(wi?.11:0)+(rnd()-.5)*.16,lat=(BAND[it.cat]+(rnd()-.5)*.16)*Math.PI/2,r=.86+rnd()*.14;pts.push({x:Math.cos(lat)*Math.cos(lon)*r,y:Math.sin(lat)*r,z:Math.cos(lat)*Math.sin(lon)*r,w:it.w,c:wi?C.bud:C.me,today:it.day===HERO_DAYS-1,label:(wi?firstName(id)+": ":"")+it.label,key:wi+it.cat})})});
  const dust=[],N=weak?140:260;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,rr=Math.sqrt(1-y*y),th=i*2.399963;const k=1.02+rnd()*.25;dust.push({x:Math.cos(th)*rr*k,y:y*k,z:Math.sin(th)*rr*k})}
  const links=[];const byKey={};pts.forEach((p,i)=>(byKey[p.key]=byKey[p.key]||[]).push(i));Object.values(byKey).forEach(a=>{a.sort((i,j)=>Math.atan2(pts[i].z,pts[i].x)-Math.atan2(pts[j].z,pts[j].x));for(let k=1;k<a.length;k++)links.push([a[k-1],a[k]])});
  let W=0,H=0,dpr=Math.min(1.5,devicePixelRatio||1),tilt=.32,drag=null,vel=reduce?0:.0016,proj=[],visible=true,last=0;
  const size=()=>{W=box.clientWidth;H=box.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  const ro=new ResizeObserver(()=>{size();if(reduce)draw(0)});ro.observe(box);size();
  const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting});io.observe(box);
  const alpha=(hex,a)=>{const h=hex.replace("#","");if(h.length!==6)return hex;return `rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)},${a})`};
  // one soft glow per colour, painted once and stamped for every dot
  const G={},glow=c=>{if(G[c])return G[c];const e=G[c]=document.createElement("canvas");e.width=e.height=64;const x=e.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,alpha(c,.55));g.addColorStop(1,alpha(c,0));x.fillStyle=g;x.fillRect(0,0,64,64);return e};
  function draw(t){
    if(W<2||H<2)return;
    const narrow=W<700,cx=narrow?W/2:W*.68,cy=narrow?H*.68:H/2,wide=box._fig&&W>=900?1.75:1,R=Math.min(narrow?W*.42:W*.3,H*.42),ca=Math.cos(heroAng),sa=Math.sin(heroAng),ct=Math.cos(tilt),st=Math.sin(tilt);
    const P=q=>{const x=q.x*ca-q.z*sa,z0=q.x*sa+q.z*ca,y=q.y*ct-z0*st,z=q.y*st+z0*ct,s=3/(3+z);return {X:cx+x*R*wide*s,Y:cy-y*R*s,z,s}};
    ctx.clearRect(0,0,W,H);
    const g=ctx.createRadialGradient(cx,cy,R*.1,cx,cy,R*1.25);g.addColorStop(0,alpha(C.sun,.10));g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.fillStyle=C.ink;for(const d of dust){const p=P(d);ctx.globalAlpha=.08+.22*(1-p.z)/2;ctx.fillRect(p.X,p.Y,1.3*p.s,1.3*p.s)}
    proj=pts.map(p=>({...P(p),p}));
    ctx.lineWidth=1;for(const [i,j] of links){const a=proj[i],b=proj[j];ctx.globalAlpha=.10+.18*(2-a.z-b.z)/4;ctx.strokeStyle=a.p.c;ctx.beginPath();ctx.moveTo(a.X,a.Y);ctx.lineTo(b.X,b.Y);ctx.stroke()}
    const order=proj.map((_,i)=>i).filter(i=>!hid(proj[i].X,proj[i].Y)).sort((i,j)=>proj[j].z-proj[i].z);
    for(const i of order){const q=proj[i],front=(1-q.z)/2,pulse=q.p.today&&!reduce?1+.35*Math.sin(t/300+i):1,r=(1.6+q.p.w*2.2)*q.s*pulse;
      ctx.globalAlpha=.25+.75*front;ctx.drawImage(glow(q.p.c),q.X-r*3.2,q.Y-r*3.2,r*6.4,r*6.4);
      ctx.fillStyle=q.p.c;ctx.beginPath();ctx.arc(q.X,q.Y,r,0,7);ctx.fill();if(q.p.today){ctx.fillStyle="#fff";ctx.globalAlpha=.8*front;ctx.beginPath();ctx.arc(q.X,q.Y,r*.4,0,7);ctx.fill()}}
    ctx.globalAlpha=1;
  }
  function loop(t){
    if(!cv.isConnected){ro.disconnect();io.disconnect();return}
    heroRAF=requestAnimationFrame(loop);
    if(!visible||document.hidden)return;if(!drag&&t-last<(uiBusy()?62:31))return;
    if(!drag)heroAng+=vel*Math.min(4,(t-last)/16.7);last=t;draw(t);
  }
  // dots behind Krishna can't be seen, so they don't answer the mouse either
  const hid=(x,y)=>{const f=box._fig;return !!f&&((x-f.x)/f.rx)**2+((y-f.y)/f.ry)**2<.6};
  const near=(x,y)=>{if(hid(x,y))return null;let best=null,bd=16*16;for(const q of proj){const d=(q.X-x)**2+(q.Y-y)**2;if(d<bd&&q.z<.4){bd=d;best=q}}return best};
  cv.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,a:heroAng,t:tilt};cv.setPointerCapture(e.pointerId);cv.style.cursor="grabbing"});
  cv.addEventListener("pointerup",()=>{drag=null;cv.style.cursor=""});
  cv.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(drag){heroAng=drag.a+(e.clientX-drag.x)*.008;tilt=Math.max(-.9,Math.min(.9,drag.t+(e.clientY-drag.y)*.005));if(reduce)draw(0);tip.style.display="none";return}
    const q=near(x,y);if(q){tip.textContent=q.p.label;tip.style.left=q.X+"px";tip.style.top=q.Y+"px";tip.style.display="block"}else tip.style.display="none"});
  cv.addEventListener("pointerleave",()=>{tip.style.display="none"});
  if(reduce)draw(0);else heroRAF=requestAnimationFrame(loop);
}

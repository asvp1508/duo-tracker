/* ===== 1. Year galaxy: a full-screen 3D spiral of the last 12 months. Five arms, one per kind of log; the newest stars sit on the rim.
   A day with 4+ kinds of logs becomes a bright white star with spikes. Your duo's galaxy spins beside yours. ===== */
function gxBuild(X,sd,who,dustN){
  const R=vxRand(sd),G=()=>(R()+R()+R()-1.5)/1.5,N=365,TW=3.3,ARM={study:0,skill:1,gym:2,food:3,sleep:4};
  const pos=(arm,r,sp)=>{const a=arm*Math.PI*2/5+r*TW+G()*sp*(1.25-r*.45),rr=Math.max(.02,r*(1+G()*sp*.6));return [Math.cos(a)*rr,G()*.04*(1.35-r),Math.sin(a)*rr]};
  const stars=[],dust=[],days={},cnt={study:0,gym:0,sleep:0,skill:0,food:0};let items=[];try{items=heroItems(X,N)}catch(e){}
  for(const it of items){cnt[it.cat]=(cnt[it.cat]||0)+1;(days[it.day]=days[it.day]||new Set()).add(it.cat);const r=.16+.84*((it.day+R())/N),[x,y,z]=pos(ARM[it.cat]??R()*5,r,.12);stars.push({x,y,z,r,w:it.w,c:it.cat,label:(who?who+": ":"")+it.label})}
  const good=Object.keys(days).filter(d=>days[d].size>=4);
  for(const d of good){const r=.16+.84*((+d+.5)/N),[x,y,z]=pos(((R()*5)|0)+.5,r,.04);stars.push({x,y,z,r,w:2.8,c:"good",good:1,label:(who?who+": ":"")+"Great day · "+[...days[d]].map(k=>VX_LBL[k]).join(", ")+" · "+niceDate(addDays(today(X),+d-N+1))})}
  const cols=["study","skill","gym","food","sleep"];
  for(let i=0;i<dustN;i++){if(R()<.2){const r=Math.abs(G())*.2,a=R()*6.283;dust.push({x:Math.cos(a)*r,y:G()*.06*(1-r*2),z:Math.sin(a)*r,r:r*.5,w:.5+R()*.8,c:R()<.6?"core":"good",a:.5})}
    else{const arm=(R()*5)|0,r=.06+Math.pow(R(),.75)*1.02,[x,y,z]=pos(arm+(R()-.5)*.25,r,.2);dust.push({x,y,z,r,w:.3+R()*.55,c:R()<.55?cols[arm]:"dust",a:.22+R()*.2})}}
  for(let i=0;i<70;i++){const arm=(R()*5)|0,r=.1+R()*.95,[x,y,z]=pos(arm,r,.1);dust.push({x,y,z,r,w:5+R()*5,c:R()<.5?cols[arm]:R()<.5?"dust":"haze",a:.05+R()*.04})}
  return {stars,dust,cnt,good:good.length,total:items.length}}
let gxOpenNow=false;
function galaxyOpen(){
  if(gxOpenNow||!me)return;gxOpenNow=true;const weak=vxWeak(),dustN=weak?700:1700;
  const ids=[me,...buddyIds().slice(0,1)],gals=ids.map((id,i)=>{const X=id===me?S:buddies[id];return {id,X,...gxBuild(X,7+i*101,i?firstName(id):"",dustN)}}).filter(g=>g.X);
  const el=document.createElement("div");el.id="galaxy";el.setAttribute("role","dialog");el.setAttribute("aria-label","Your year as a galaxy");
  el.innerHTML=`<canvas aria-hidden="true"></canvas><div class="gx-top"><div><small>YOUR YEAR</small><h2>The galaxy you built</h2><p>Every study session, workout, night of sleep, skill and meal from the last 12 months is a star. Newest stars are on the rim. White stars with spikes are your best days.</p></div><button class="gx-x" data-gx="close" aria-label="Close">✕</button></div>
   <div class="gx-names">${gals.map((g,i)=>`<div class="gx-n" data-i="${i}"><b>${esc(g.id===me?"You":firstName(g.id))}</b><span>${g.total} stars · ${g.good} great day${g.good===1?"":"s"}</span></div>`).join("")}</div>
   <div class="gx-leg">${Object.keys(VX_LBL).map(k=>`<span><i style="--c:${VX_CAT[k]}"></i>${VX_LBL[k]}</span>`).join("")}<span><i class="gd"></i>Great day</span></div>
   <div class="gx-tip" hidden></div><div class="gx-hint">Drag to turn · scroll or pinch to zoom · tap a star</div>`;
  document.body.appendChild(el);document.documentElement.classList.add("gx-on");
  const cv=el.querySelector("canvas"),ctx=cv.getContext("2d"),tip=el.querySelector(".gx-tip"),names=[...el.querySelectorAll(".gx-n")];
  let W=0,H=0,dpr=Math.min(weak?1.25:1.75,devicePixelRatio||1),bg=null,raf=0,yaw=.4,pitch=1.02,zoom=1,spin=0,t0=performance.now(),last=t0,hits=[],drag=null;const ptrs=new Map();
  const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";
    bg=document.createElement("canvas");bg.width=Math.ceil(W/2);bg.height=Math.ceil(H/2);const b=bg.getContext("2d"),R=vxRand(99),w=bg.width,h=bg.height;
    const g=b.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.75);g.addColorStop(0,"#0c0a22");g.addColorStop(.55,"#05061a");g.addColorStop(1,"#010108");b.fillStyle=g;b.fillRect(0,0,w,h);
    for(const [x,y,r,c] of [[.2,.3,.45,"#5b2a8a"],[.82,.72,.5,"#14507a"],[.6,.18,.35,"#7a2a55"],[.35,.85,.4,"#1d3f7a"]]){const n=b.createRadialGradient(w*x,h*y,0,w*x,h*y,Math.max(w,h)*r);n.addColorStop(0,vxA(c,.28));n.addColorStop(1,vxA(c,0));b.fillStyle=n;b.fillRect(0,0,w,h)}
    for(let i=0;i<(w*h)/700;i++){b.globalAlpha=.15+R()*.6;b.fillStyle=R()<.15?"#ffe6c4":R()<.3?"#c4d4ff":"#fff";const s=R()<.06?1.2:.55;b.fillRect(R()*w,R()*h,s,s)}b.globalAlpha=1};
  size();addEventListener("resize",size);
  const close=()=>{cancelAnimationFrame(raf);removeEventListener("resize",size);removeEventListener("keydown",key);el.remove();document.documentElement.classList.remove("gx-on");gxOpenNow=false};
  const key=e=>{if(e.key==="Escape")close()};addEventListener("keydown",key);
  el.querySelector("[data-gx=close]").onclick=close;el.querySelector("[data-gx=close]").focus();
  const ease=k=>1-Math.pow(1-Math.max(0,Math.min(1,k)),3);
  function frame(now){
    const dt=Math.max(0,Math.min(50,now-last));last=now;const t=Math.max(0,(now-t0)/1000),intro=reduce?1:t/2.6;
    if(!reduce){spin+=dt*.00006;if(!drag)yaw+=dt*.000035}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.drawImage(bg,0,0,W,H);
    const two=gals.length>1,tall=H>W*1.15,base=two?(tall?Math.min(W*.4,H*.18):Math.min(W*.2,H*.33)):Math.min(W*.4,H*.38),D=3.4,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    ctx.globalCompositeOperation="lighter";hits=[];
    gals.forEach((g,gi)=>{const CX=two&&!tall?W*(gi?.73:.27):W/2,CY=two&&tall?H*(gi?.7:.38):H*.55,sn=Math.sin(spin+gi*1.7),cs=Math.cos(spin+gi*1.7),tl=two?(gi?-.22:.22):0,ct=Math.cos(tl),st=Math.sin(tl);
      const P=(p)=>{const m=ease(intro*1.25-p.r*.55),x1=(p.x*cs-p.z*sn)*m,z1=(p.x*sn+p.z*cs)*m,y0=p.y*m,x2=x1*ct-y0*st,y2=x1*st+y0*ct;
        const xc=x2*cy-z1*sy,zc=x2*sy+z1*cy,yc=y2*cp-zc*sp,zz=y2*sp+zc*cp,f=base*zoom*D/(D+zz);return [CX+xc*f,CY-yc*f,f,zz,m]};
      for(const p of g.dust){const [X,Y,f,,m]=P(p);if(m<=0)continue;const s=p.w*f*.06;if(X<-s||X>W+s||Y<-s||Y>H+s)continue;ctx.globalAlpha=p.a*Math.min(1,m*1.4);ctx.drawImage(vxSprite(VX_CAT[p.c],32),X-s/2,Y-s/2,s,s)}
      let my=CY;for(const p of g.stars){const [X,Y,f,zz,m]=P(p);if(m<=0)continue;if(Y>my&&Y<H)my=Y;const tw=reduce?1:.85+.15*Math.sin(t*2.2+p.x*40),s=(p.good?.11:.05+p.w*.03)*f*tw;ctx.globalAlpha=Math.min(1,m*1.3)*(.75+.25*(1-zz/2));
        ctx.drawImage(vxSprite(VX_CAT[p.c]),X-s/2,Y-s/2,s,s);if(p.good){const k=s*1.5;ctx.globalAlpha*=.65;ctx.save();ctx.translate(X,Y);if(!reduce)ctx.rotate(t*.15);ctx.drawImage(vxSpikes(),-k/2,-k/2,k,k);ctx.restore()}
        hits.push([X,Y,p])}
      const c=P({x:0,y:0,z:0,r:0}),core=base*zoom*.55*Math.min(1,intro+.2);ctx.globalAlpha=.55;ctx.drawImage(vxSprite("#ffcf9a",64),c[0]-core/2,c[1]-core/2,core,core);
      const n=names[gi];if(n){n.style.transform=`translate(${Math.round(c[0])}px,${Math.round(Math.min(H-(tall?160:120),my+12))}px) translateX(-50%)`;n.style.opacity=Math.min(1,intro)}});
    if(!reduce)raf=requestAnimationFrame(frame)}
  const kick=()=>{if(reduce){cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}};
  el.hgSpin={turn:(dx,dy)=>{yaw+=dx*.006;pitch=Math.max(.15,Math.min(1.5,pitch+dy*.004));kick()},zoom:k=>{zoom=Math.max(.5,Math.min(3.2,zoom*k));kick()}}; /* hand control */
  cv.addEventListener("pointerdown",e=>{ptrs.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,moved:0,d:0}});
  cv.addEventListener("pointermove",e=>{if(!ptrs.has(e.pointerId))return;const pr=ptrs.get(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);
    if(ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag.d)zoom=Math.max(.5,Math.min(3.2,zoom*d/drag.d));drag.d=d;drag.moved=99;kick();return}
    if(!drag)return;const dx=e.clientX-pr[0],dy=e.clientY-pr[1];drag.moved+=Math.abs(dx)+Math.abs(dy);yaw+=dx*.006;pitch=Math.max(.15,Math.min(1.5,pitch+dy*.004));kick()});
  const up=e=>{ptrs.delete(e.pointerId);if(drag&&drag.moved<6&&!ptrs.size){let best=null,bd=22*22;for(const [x,y,p] of hits){const d=(x-e.clientX)**2+(y-e.clientY)**2;if(d<bd){bd=d;best=[x,y,p]}}
      if(best){tip.hidden=false;tip.textContent=best[2].label;tip.style.left=Math.min(W-240,Math.max(10,best[0]+14))+"px";tip.style.top=Math.max(10,best[1]-14)+"px"}else tip.hidden=true}
    if(!ptrs.size)drag=null};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.5,Math.min(3.2,zoom*Math.exp(-e.deltaY*.0012)));kick()},{passive:false});
  raf=requestAnimationFrame(frame);
}
const gxBanner=()=>`<section class="card wide gx-ban"><div class="grow"><small>NEW · YOUR YEAR</small><b>Your year as a galaxy</b><span class="mute">Every session, workout, night and skill from the last 12 months as a star you can spin.${buddyIds().length?" "+esc(firstName(buddyIds()[0]))+"'s spins beside yours.":""}</span></div><button class="go" data-act="galaxy">✦ Open galaxy</button></section>`;

function startBloom(cv,opt){
  if(!opt.keep)cancelAnimationFrame(bloomRAF);if(!cv)return;const ctx=cv.getContext("2d");if(!ctx)return;const box=cv.parentElement;
  const openF=typeof opt.open==="function"?opt.open:()=>opt.open??1,P=opt.pal||{core:"#fff1f6",mid:"#cdb6ff",tip:"#8fb0ff"};
  const weak=(navigator.hardwareConcurrency||4)<=2||matchMedia("(max-width:700px)").matches;
  let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const rgba=(hex,a)=>{const h=String(hex).replace("#","");if(h.length!==6)return `rgba(220,210,255,${a})`;return `rgba(${parseInt(h.slice(0,2),16)},${parseInt(h.slice(2,4),16)},${parseInt(h.slice(4,6),16)},${a})`};
  const stars=opt.stars===false?[]:[...Array(weak?160:300)].map(()=>({x:rnd(),y:rnd(),r:rnd()*1.1+.2,a:rnd()*.6+.15,tw:rnd()*6.28,sp:.4+rnd()*1.2,z:rnd()}));
  const layers=[{n:10,len:1,th:1.32,wid:.5},{n:9,len:.9,th:1.08,wid:.5},{n:8,len:.78,th:.84,wid:.48},{n:7,len:.64,th:.6,wid:.46},{n:6,len:.5,th:.38,wid:.44},{n:5,len:.36,th:.2,wid:.42}];
  const petals=[];layers.forEach((L,li)=>{for(let i=0;i<L.n;i++)petals.push({li,a:(i/L.n)*Math.PI*2+li*.41+(rnd()-.5)*.14,len:L.len*(.9+rnd()*.2),th:L.th+(rnd()-.5)*.1,wid:L.wid*(.88+rnd()*.24),ph:rnd()*6.28})});
  const riseF=typeof opt.rise==="function"?opt.rise:null;let artBox=null,artOn=false;const artImgs=[],artOp=[];
  const KART=kartSet(),KN=KART.length-2,KUP=Math.max(...KART.slice(0,KN+1).map(k=>k.by/k.u));// KN = index of the finished stage; KUP = most lotus units any stage reaches above the base
  if(cv._raf)cancelAnimationFrame(cv._raf);if(cv._kart)cv._kart.remove();
  if(riseF){artBox=cv._kart=document.createElement("div");artBox.className="kart"+(opt.artClass?" "+opt.artClass:"");artBox.setAttribute("aria-hidden","true");cv.after(artBox)}
  // only the stage on screen and the next one are fetched; later ones load as the session gets there
  const artImg=i=>{if(artImgs[i])return artImgs[i];const k=KART[i],im=new Image();im.decoding="async";if(k.mt)im.style.setProperty("--mt",k.mt);im.alt="";im.draggable=false;im.style.opacity=0;artOp[i]=0;
    im.onload=()=>{if(reduce&&cv.isConnected)draw(0)};
    if(opt.artClass&&document.documentElement.style.colorScheme==="light")unscreen(k.src,u=>{im.src=u});else im.src=k.src;
    artBox.appendChild(im);artImgs[i]=im;if(artGeo)artPlace(im,i);return im};
  // every picture is sized and placed the moment it's made, not only when the layout changes. Stages created later in the
  // session (or all at once after coming back from another tab) used to sit at their natural size in the top-left corner.
  let artGeo=null;const artPlace=(im,j)=>{const g=artGeo,k=KART[j],f=g.s/k.u;
    im.style.width=k.w*f+"px";im.style.height=k.h*f+"px";im.style.left=g.bx-k.bx*f+"px";im.style.top=g.by-k.by*f+"px"};
  const ready=im=>im&&im.complete&&im.naturalWidth>0;let artKey="";
  const drift=[];let W=0,H=0,dpr=riseF?1:Math.min(1.5,devicePixelRatio||1),last=0,nextDrift=0,visible=true,mx=0,my=0;
  const size=()=>{const w=box.clientWidth,h=box.clientHeight;if((w<2||h<2)&&W)return;W=w;H=h;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  const ro=new ResizeObserver(()=>{size();if(reduce)draw(0)});ro.observe(box);size();
  const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting});io.observe(box);
  // no cursor parallax: Arjun wants the art and stars to sit still (mx/my stay 0)
  function petal(x,y,tx,ty,wid,alpha,t,ph,curl){
    const dx=tx-x,dy=ty-y,L=Math.hypot(dx,dy)||1,ux=-dy/L,uy=dx/L,Wd=wid*L,ex=dx/L,ey=dy/L;
    const flut=Math.sin(t/1100+ph)*.05*L,cu=(curl||0)*L;
    const c1x=x+dx*.3+ux*Wd*1.05,c1y=y+dy*.3+uy*Wd*1.05,c2x=x+dx*.92+ux*Wd*.6+ex*cu+flut,c2y=y+dy*.92+uy*Wd*.6+ey*cu;
    const c3x=x+dx*.92-ux*Wd*.6+ex*cu+flut,c3y=y+dy*.92-uy*Wd*.6+ey*cu,c4x=x+dx*.3-ux*Wd*1.05,c4y=y+dy*.3-uy*Wd*1.05;
    const g=ctx.createLinearGradient(x,y,tx,ty);g.addColorStop(0,rgba(P.core,.11*alpha));g.addColorStop(.5,rgba(P.mid,.13*alpha));g.addColorStop(1,rgba(P.tip,.07*alpha));
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(c1x,c1y,c2x,c2y,tx,ty);ctx.bezierCurveTo(c3x,c3y,c4x,c4y,x,y);ctx.fill();
    ctx.strokeStyle=rgba(P.core,.20*alpha);ctx.lineWidth=.7;ctx.stroke();
    ctx.strokeStyle=rgba(P.core,.08*alpha);ctx.beginPath();for(let k=-2;k<=2;k++){ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.5+ux*Wd*.22*k,y+dy*.5+uy*Wd*.22*k,x+dx*.86+ux*Wd*.2*k,y+dy*.86+uy*Wd*.2*k)}ctx.stroke();
  }
  function draw(t){const open=openF();
    ctx.clearRect(0,0,W,H);
    const cx=W*(opt.cx??.5)+mx*14,cy=H*(opt.cy??.45)+my*10,R=Math.min(W*(opt.size??.24)*(W<700?1.9:1),H*(opt.hmax??.34));
    for(const s of stars){const tw=reduce?1:.6+.4*Math.sin(t/1000*s.sp+s.tw);ctx.fillStyle=`rgba(235,232,255,${s.a*tw})`;const px=((s.x+(reduce?0:t*0.000004*(s.z+.2)))%1)*W-mx*s.z*20,py=s.y*H-my*s.z*14;ctx.beginPath();ctx.arc(px,py,s.r,0,7);ctx.fill()}
    const gl=ctx.createRadialGradient(cx,cy,0,cx,cy,R*2.2);gl.addColorStop(0,rgba(P.mid,.14));gl.addColorStop(.5,rgba(P.tip,.04));gl.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);
    if(riseF&&art(cx,cy,R,t))return;
    const st=opt.stem??1;ctx.strokeStyle=rgba(P.mid,.25);ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(cx,cy+R*.05);ctx.bezierCurveTo(cx-R*.1,cy+R*.45*st,cx+R*.08,cy+R*.75*st,cx-R*.05,cy+R*1.05*st);ctx.stroke();
    ctx.globalCompositeOperation="lighter";
    const spin=reduce?0:t/30000,breath=reduce?1:1+Math.sin(t/2800)*.03,e=.42+my*.12,ce=Math.cos(e),se=Math.sin(e);
    const proj=petals.map(p=>{const a=p.a+spin*(p.li%2?-.7:1),th=Math.min(1.5,p.th*(.45+.55*open)+(1-open)*.05)*breath,l=R*p.len*breath;
      const x3=Math.sin(th)*Math.cos(a),y3=Math.cos(th),z3=Math.sin(th)*Math.sin(a);const y2=y3*ce-z3*se,z2=y3*se+z3*ce;
      return {p,tx:cx+x3*l,ty:cy-y2*l,z:z2,face:Math.abs(Math.sin(th))}});
    proj.sort((A,B)=>A.z-B.z);
    for(const q of proj){const front=(q.z+1)/2;petal(cx,cy,q.tx,q.ty,q.p.wid*(.55+.45*q.face),(.5+.5*front)*(1-.13*q.p.li),t,q.p.ph,.06+.08*q.p.li/5)}
    const cg=ctx.createRadialGradient(cx,cy-R*.08,0,cx,cy-R*.08,R*.22);cg.addColorStop(0,rgba(P.core,.32));cg.addColorStop(1,rgba(P.core,0));ctx.fillStyle=cg;ctx.beginPath();ctx.arc(cx,cy-R*.08,R*.22,0,7);ctx.fill();
    if(!reduce&&opt.drift!==false&&t>nextDrift){nextDrift=t+2600+Math.random()*3200;const a=Math.random()*6.28;drift.push({x:cx+Math.cos(a)*R*.8,y:cy+Math.sin(a)*R*.35-R*.2,vx:(Math.cos(a)*.18+.08)*(Math.random()+.5),vy:-.05-Math.random()*.12,rot:a,vr:(Math.random()-.5)*.004,life:0,len:R*(.18+Math.random()*.12)})}
    for(let k=drift.length-1;k>=0;k--){const d=drift[k];d.life+=16;d.x+=d.vx;d.y+=d.vy+Math.sin(d.life/900)*.15;d.rot+=d.vr;const al=Math.min(1,d.life/1200)*Math.max(0,1-d.life/14000);if(al<=0&&d.life>2000){drift.splice(k,1);continue}petal(d.x,d.y,d.x+Math.cos(d.rot)*d.len,d.y+Math.sin(d.rot)*d.len*.7,.45,al*1.6,t,k,.1)}
    ctx.globalCompositeOperation="source-over";
  }
  // Krishna rising out of the lotus, stage by stage through the set. rise 0 = first stage, 1 = the finished piece.
  // Each stage holds for most of its share of the session, then crossfades into the next over the last 40% of it.
  const ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  function art(cx,cy,R,t){const r=Math.max(0,Math.min(1,riseF()));let i,b;
    if(opt.fullOnly){i=KN+1;b=0}else if(r>=1){i=KN;b=0}else{const p=r*KN;i=Math.min(KN-1,Math.floor(p));b=ss((p-i-.6)/.4)}
    // a hidden tab or a backgrounded phone can report a zero-size box: keep the last good layout instead of shrinking to nothing
    if(W<2||H<2)return !!artGeo;
    // the 7-stage pictures are whole scenes with the moon high above the lotus: shrink them if the moon would leave the top
    const L=R*2.3*(W<700?1.2:1),bx=cx,by=cy+R*.1,s=Math.min(L/770,(by-H*.03)/KUP),key=Math.round(bx)+","+Math.round(by)+","+s.toFixed(4);
    if(key!==artKey){artKey=key;artGeo={s,bx,by};artImgs.forEach((im,j)=>{if(im)artPlace(im,j)})}
    const A=artImg(i);if(!opt.fullOnly&&i<KN)artImg(i+1);if(!ready(A))return false;
    const B=b>0&&i<KN?artImg(i+1):null;if(B&&!ready(B))b=0;
    // the crossfade only touches opacity, which the browser composites without redrawing the pictures
    artImgs.forEach((im,j)=>{if(!im)return;const o=j===i?1-b:(B&&j===i+1)?b:0;if(Math.abs(o-artOp[j])>.004||(o===0)!==(artOp[j]===0)){artOp[j]=o;im.style.opacity=o.toFixed(3)}});
    artBox.style.transform=`translate3d(${(mx*R*.07).toFixed(1)}px,${(my*R*.035).toFixed(1)}px,0)`;
    if(!artOn){artOn=true;artBox.classList.add("on")}
    // soft halo behind him, brighter as he comes up
    const hg=ctx.createRadialGradient(bx,by-R*.6,0,bx,by-R*.6,R*1.3);hg.addColorStop(0,rgba(P.mid,.05+.12*r));hg.addColorStop(1,rgba(P.mid,0));
    ctx.globalCompositeOperation="lighter";ctx.fillStyle=hg;ctx.beginPath();ctx.arc(bx,by-R*.6,R*1.3,0,7);ctx.fill();
    ctx.globalCompositeOperation="source-over";return true}
  function loop(t){if(!cv.isConnected){ro.disconnect();io.disconnect();if(artBox)artBox.remove();return}const id=requestAnimationFrame(loop);if(opt.keep)cv._raf=id;else bloomRAF=id;if(!visible||document.hidden)return;if((weak||opt.keep||riseF)&&t-last<32)return;last=t;draw(t)}
  if(reduce)draw(0);else{const id=requestAnimationFrame(loop);if(opt.keep)cv._raf=id;else bloomRAF=id}
}

// Today's hero Krishna: fully risen, lotus open, no stars or drifting petals (the constellation is the sky there)
function startHeroK(){const cv=document.getElementById("heroK");if(!cv||matchMedia("(max-width:700px)").matches)return;
  startBloom(cv,{keep:true,stars:false,drift:false,cx:.64,cy:.74,size:.3,hmax:.44,stem:.3,pal:{core:"#fff1f6",mid:"#cdb6ff",tip:"#8fb0ff"},open:()=>.72,rise:()=>1,fullOnly:true,artClass:"hero-k"})}

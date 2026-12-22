/* ===== 3. Duo bond pond (Duo tab): two lotuses on a moonlit pond, one each. Bloom grows with your best streak and showing up today;
   they lean in when you're both in today and droop a little when you've both missed today and yesterday. ===== */
function bondOf(X){const it=(()=>{try{return heroItems(X,2)}catch(e){return []}})(),on=(()=>{try{return xpToday(X)>0}catch(e){return false}})()||it.some(i=>i.day===1),yd=it.some(i=>i.day===0),st=(()=>{try{return topStreak(X)}catch(e){return 0}})();
  return {on,yd,st,bloom:Math.max(.12,Math.min(1,.18+Math.min(st,21)/21*.55+(on?.27:0))),droop:on?0:yd?.3:1}}
function pondCard(){const id=buddyIds()[0];if(!id||!buddies[id])return "";const a=bondOf(S),b=bondOf(buddies[id]),bn=esc(firstName(id));
  const cap=a.on&&b.on?"You're both in today. Your lotuses are leaning in.":a.on?`You showed up. ${bn}'s lotus is waiting on ${bn}.`:b.on?`${bn} is in today. Log anything and yours leans back.`:"Both lotuses are drooping a little. One small log each wakes them up.";
  return `<section class="card wide pond"><canvas id="pondCv" aria-hidden="true"></canvas><div class="pond-over"><small>YOUR BOND</small><h2>${cap}</h2><p class="mute">Bloom grows with your best streak and with showing up today. Yours ${Math.round(a.bloom*100)}% · ${bn} ${Math.round(b.bloom*100)}%.</p><button class="pond-gx" data-act="galaxy">✦ Your year as a galaxy</button></div></section>`}
let pondRAF=0;
function startPond(){cancelAnimationFrame(pondRAF);const cv=document.getElementById("pondCv");if(!cv)return;const id=buddyIds()[0];if(!id||!buddies[id])return;
  const box=cv.parentElement,ctx=cv.getContext("2d"),weak=vxWeak(),R=vxRand(23),A=bondOf(S),B=bondOf(buddies[id]),C={a:vxVar("--red")||"#ff7aa8",b:vxVar("--blue")||"#7cc4ff"};
  const lean=A.on&&B.on?1:A.on||B.on?.35:0;let W=0,H=0,dpr=Math.min(1.5,devicePixelRatio||1),vis=true,lastF=0;
  const stars=[...Array(70)].map(()=>({x:R(),y:R()*.36,s:R()*1.3+.3,p:R()*6.28}));
  const flies=[...Array(weak?8:16)].map(()=>({x:R(),y:.35+R()*.45,p:R()*6.28,q:R()*6.28}));
  const pads=[...Array(7)].map((_,i)=>({x:.04+R()*.92,y:.74+R()*.22,s:.5+R()*.6,r:R()*6.28}));
  const size=()=>{W=box.clientWidth;H=box.clientHeight;cv.width=W*dpr;cv.height=H*dpr};const ro=new ResizeObserver(()=>{size();if(reduce)draw(1)});ro.observe(box);size();
  const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting});io.observe(box);
  let GA=1;function lotus(cx,cy,s,o,d,col,side,t,tilt){ctx.save();ctx.translate(cx,cy);ctx.rotate(tilt+d*.55*side+(reduce?0:Math.sin(t*.9+side)*.025));
    const deep=vxMix(col,"#2a1630",.25+d*.35),tipc=vxMix(vxMix(col,"#ffffff",.6),"#6b6070",d*.5);
    const halo=ctx.createRadialGradient(0,-s*.45,0,0,-s*.45,s*1.5);halo.addColorStop(0,vxA(col,.28*o*(1-d*.6)));halo.addColorStop(1,vxA(col,0));ctx.fillStyle=halo;ctx.fillRect(-s*1.6,-s*2,s*3.2,s*3);
    const layers=[[9,1.12,.4,1.3,.75],[7,1,.38,.95,.88],[5,.86,.34,.55,1],[3,.7,.3,.2,1]],op=.15+.85*o;
    for(const [n,len,wid,spread,lt] of layers){for(let j=0;j<n;j++){const k=n>1?(j/(n-1))*2-1:0,ord=[...Array(n).keys()].sort((p,q)=>Math.abs((q/(n-1))*2-1)-Math.abs((p/(n-1))*2-1))[j],kk=(ord/(n-1))*2-1;
      ctx.save();ctx.rotate(kk*spread*op+(reduce?0:Math.sin(t*1.3+ord)*.015));const L=s*len*(.72+.28*o),g=ctx.createLinearGradient(0,0,0,-L);g.addColorStop(0,deep);g.addColorStop(.55,vxMix(col,tipc,.45));g.addColorStop(1,tipc);
      ctx.fillStyle=g;ctx.globalAlpha=lt*GA;vxPetal(ctx,L,s*wid*(.6+.4*o));ctx.fill();ctx.globalAlpha=.35*lt*GA;ctx.strokeStyle=vxMix(tipc,"#ffffff",.5);ctx.lineWidth=.8;ctx.stroke();ctx.restore()}}
    if(o>.45){const c=ctx.createRadialGradient(0,-s*.18,0,0,-s*.18,s*.22);c.addColorStop(0,"rgba(255,240,170,"+(o-.45)*1.6+")");c.addColorStop(1,"rgba(255,200,90,0)");ctx.globalAlpha=GA;ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,-s*.18,s*.22,0,7);ctx.fill()}
    ctx.restore()}
  const ov=box.querySelector(".pond-over"),geo=()=>{const nar=W<640,top=nar&&ov?ov.offsetHeight-10:0,h=H-top;return {nar,top,y0:top+h*(nar?.6:.7),s:Math.min(W*(nar?.17:.11),h*(nar?.3:.27)),xs:nar?[.3,.7]:[.56,.8]}};
  function scene(t,refl){const G=geo(),y0=G.y0,s=G.s;
    [[A,C.a,-1,G.xs[0]],[B,C.b,1,G.xs[1]]].forEach(([P,col,side,fx])=>{const bx=W*fx,tilt=-side*lean*.2,o=P.bloom*(1-P.droop*.35),s2=s*(.65+.35*P.bloom),sway=reduce?0:Math.sin(t*.7+side)*3;
      const tx=bx+Math.sin(tilt)*s*.9+sway,ty=y0-s*(.95-P.droop*.25);
      ctx.strokeStyle=vxMix("#3f7a52","#4a4a40",P.droop*.6);ctx.lineWidth=Math.max(2,s*.045);ctx.beginPath();ctx.moveTo(bx,y0+2);ctx.quadraticCurveTo(bx+sway*.3,y0-s*.4,tx,ty);ctx.stroke();
      lotus(tx,ty,s2,o,P.droop,col,side,t,tilt*1.2);
      if(!refl){ctx.globalAlpha=.85;ctx.fillStyle=vxVar("--ink")||"#eee";ctx.font="700 12px Manrope,sans-serif";ctx.textAlign="center";ctx.shadowColor="rgba(0,0,0,.8)";ctx.shadowBlur=6;ctx.fillText(side<0?"You":firstName(id),bx,y0+20);ctx.shadowBlur=0;ctx.globalAlpha=1}})}
  function draw(t){if(W<2||H<2)return; /* hidden (another phone section is open): drawing at size 0 crashed the page */
    ctx.setTransform(dpr,0,0,dpr,0,0);const G=geo(),y0=G.y0;
    const sky=ctx.createLinearGradient(0,0,0,y0);sky.addColorStop(0,"#060a1e");sky.addColorStop(1,"#1a1c44");ctx.fillStyle=sky;ctx.fillRect(0,0,W,y0);
    for(const s of stars){ctx.globalAlpha=.35+.45*(reduce?.6:.5+.5*Math.sin(t*1.7+s.p));ctx.fillStyle="#fff";ctx.fillRect(s.x*W,s.y*H,s.s,s.s)}ctx.globalAlpha=1;
    const mx=W*(G.nar?.86:.93),my=G.nar?G.top+(y0-G.top)*.22:H*.16,mr=Math.min(W,H)*.06,mg=ctx.createRadialGradient(mx,my,mr*.6,mx,my,mr*5);mg.addColorStop(0,"rgba(255,240,215,.35)");mg.addColorStop(1,"rgba(255,240,215,0)");ctx.fillStyle=mg;ctx.fillRect(0,0,W,y0);
    ctx.fillStyle="#fff4e0";ctx.beginPath();ctx.arc(mx,my,mr,0,7);ctx.fill();
    ctx.fillStyle="#0a0c1c";ctx.beginPath();ctx.moveTo(0,y0);for(let x=0;x<=W;x+=W/24)ctx.lineTo(x,y0-H*.05-Math.abs(Math.sin(x*.013)*Math.cos(x*.007))*H*.09);ctx.lineTo(W,y0);ctx.fill();
    const wt=ctx.createLinearGradient(0,y0,0,H);wt.addColorStop(0,"#151a3e");wt.addColorStop(1,"#05070f");ctx.fillStyle=wt;ctx.fillRect(0,y0,W,H-y0);
    for(let i=0;i<14;i++){const yy=y0+6+i*i*.9*(H-y0)/190;ctx.globalAlpha=.25-i*.014;ctx.fillStyle="#fff0d0";const w=mr*(1.2+i*.25)*(reduce?1:1+.25*Math.sin(t*2+i));ctx.fillRect(mx-w/2+(reduce?0:Math.sin(t*1.3+i*.8)*4),yy,w,1.4)}ctx.globalAlpha=1;
    ctx.save();ctx.beginPath();ctx.rect(0,y0,W,H-y0);ctx.clip();ctx.translate(0,y0*1.6);ctx.scale(1,-.6);ctx.globalAlpha=.12;GA=.12;scene(t,1);GA=1;ctx.restore();ctx.globalAlpha=1;
    for(const p of pads){const px=p.x*W,py=p.y*H,r=Math.min(W,H)*.06*p.s;if(py<y0+r*.4||G.xs.some(x=>Math.abs(px-W*x)<r*1.8))continue;ctx.save();ctx.translate(px,py+(reduce?0:Math.sin(t+p.r)*1.2));ctx.scale(1,.34);ctx.fillStyle="#173a2c";ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,p.r,p.r+5.8);ctx.closePath();ctx.fill();ctx.strokeStyle="rgba(120,200,150,.25)";ctx.stroke();ctx.restore()}
    if(!reduce)for(const fx of G.xs){const k=(t*.35+fx)%1;ctx.strokeStyle="rgba(200,220,255,"+(.35*(1-k))+")";ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(W*fx,y0+3,10+k*Math.min(W,H)*.22,(10+k*Math.min(W,H)*.22)*.22,0,0,7);ctx.stroke()}
    scene(t,0);ctx.globalCompositeOperation="lighter";
    for(const f of flies){const x=(f.x+(reduce?0:Math.sin(t*.21+f.p)*.05))*W,y=(f.y+(reduce?0:Math.sin(t*.33+f.q)*.04))*H,a=reduce?.6:.5+.5*Math.sin(t*2.4+f.p*3);ctx.globalAlpha=a;ctx.drawImage(vxSprite("#e8ff9a",32),x-9,y-9,18,18)}
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1}
  const loop=now=>{if(!cv.isConnected){ro.disconnect();io.disconnect();return}if(vis&&!document.hidden&&now-lastF>32){lastF=now;draw(now/1000)}pondRAF=requestAnimationFrame(loop)};
  if(reduce){draw(1);return}pondRAF=requestAnimationFrame(loop)}

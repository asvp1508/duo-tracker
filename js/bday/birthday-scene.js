function bdCSS(){if(document.getElementById("bdCss"))return;const s=document.createElement("style");s.id="bdCss";s.textContent=`
.bday{position:fixed;inset:0;z-index:70;background:#05030a;color:#fff7ea;overflow:hidden;animation:fin .6s ease;font-family:inherit}
.bday canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.bday .bdtop{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:14px 18px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:rgba(255,236,200,.55);font-weight:700;z-index:2}
.bday .bdx{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#fff;border-radius:999px;width:38px;height:38px;font-size:16px;cursor:pointer}
.bday .bdprompt{position:absolute;left:0;right:0;bottom:9%;text-align:center;font-weight:700;font-size:clamp(16px,2.4vw,20px);color:#ffe7bf;transition:opacity .6s;z-index:2;pointer-events:none}
.bday .bdprompt small{display:block;font-weight:600;font-size:13px;color:rgba(255,231,191,.6);margin-top:6px}
.bday .bdmsg{position:absolute;left:50%;transform:translateX(-50%);width:min(600px,92vw);bottom:14px;overflow:auto;overscroll-behavior:contain;padding-bottom:6px;text-align:center;z-index:2;opacity:0;transition:opacity 1.2s ease,transform 1.2s ease}
.bday .bdmsg.in{opacity:1}
.bday .bdeye{position:absolute;left:0;right:0;text-align:center;z-index:2;font-weight:700;letter-spacing:.32em;text-transform:uppercase;font-size:clamp(12px,1.8vw,15px);color:#ffd9a0;opacity:0;transition:opacity 1.4s ease}
.bday .bdeye.in{opacity:1}
.bday .bdnote{background:rgba(22,10,8,.72);border:1px solid rgba(255,214,150,.25);border-radius:18px;padding:16px 18px;font-size:clamp(15px,1.9vw,17px);line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;text-align:left;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}

/* staged entrance: rise and de-blur in sequence, the signature writes in left to right */
@keyframes bdrise{from{opacity:0;filter:blur(10px);transform:translateY(14px)}to{opacity:1;filter:none;transform:none}}
.bday .bdprompt{animation:bdrise 1.6s cubic-bezier(.2,.7,.2,1) .4s both}
.bday .bdeye{filter:blur(10px);transform:translateY(10px);letter-spacing:.6em;transition:opacity 1.6s ease,filter 1.6s ease,transform 1.6s cubic-bezier(.2,.7,.2,1),letter-spacing 2.4s cubic-bezier(.2,.7,.2,1)}
.bday .bdeye.in{filter:none;transform:none;letter-spacing:.32em}
.bday .bdeye{font-family:"Cormorant Garamond","Playfair Display",Georgia,serif;font-style:italic;font-weight:500;text-transform:none;font-size:clamp(18px,2.6vw,24px);color:#f3d29a}.bday .bdeye.in{letter-spacing:.08em}
.bday .bdmsg{transition:opacity .9s ease}
.bday .bdnote{opacity:0;transform:translateY(18px) scale(.985);filter:blur(6px);transition:opacity 1.2s ease .1s,transform 1.4s cubic-bezier(.2,.7,.2,1) .1s,filter 1.2s ease .1s}
.bday .bdmsg.in .bdnote{opacity:1;transform:none;filter:none}
.bday .bdl{display:block;opacity:0;filter:blur(8px);transform:translateY(10px);transition:opacity 1.1s ease var(--d),filter 1.1s ease var(--d),transform 1.3s cubic-bezier(.2,.7,.2,1) var(--d)}
.bday .bdmsg.in .bdl{opacity:1;filter:none;transform:none}
.bday .bdnote i{clip-path:inset(0 100% 0 0);transition:clip-path 1.6s cubic-bezier(.6,0,.2,1) var(--d)}
.bday .bdmsg.in .bdnote i{clip-path:inset(0 0 0 0)}
.bday .bdbtns{opacity:0;transform:translateY(8px);transition:opacity .9s ease 2.4s,transform 1.1s cubic-bezier(.2,.7,.2,1) 2.4s}
.bday .bdmsg.in .bdbtns{opacity:1;transform:none}
.bday .bdline{opacity:0;filter:blur(8px);transition:opacity 1.2s ease .2s,filter 1.2s ease .2s}.bday .bdmsg.in .bdline{opacity:1;filter:none}
@media (prefers-reduced-motion:reduce){.bday *,.bday{animation:none!important;transition:none!important}.bday .bdeye,.bday .bdnote,.bday .bdl,.bday .bdbtns,.bday .bdline{filter:none!important;transform:none!important}.bday .bdnote i{clip-path:none!important}}
.bday .bdmsg{pointer-events:none}.bday .bdmsg.in>*{pointer-events:auto}
.bday .bdnote i{display:block;text-align:right;margin-top:8px;color:#ffd9a0;font-style:normal;font-weight:700}
.bday .bdline{font-size:clamp(15px,2.1vw,18px);font-weight:600;color:#ffe9c9;margin:0 0 12px}
.bday .bdbtns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px}
.bday .bdbtns button{border-radius:999px;padding:11px 20px;font-weight:800;font-size:15px;cursor:pointer;border:1px solid rgba(255,214,150,.35);background:rgba(255,255,255,.06);color:#fff3df}
.bday .bdbtns button.go{background:linear-gradient(90deg,#ffb347,#ff7a59);border-color:transparent;color:#2a0f05}
.bdcard{position:relative;overflow:hidden;border-color:color-mix(in srgb,#ffb347 55%,var(--line))!important;background:linear-gradient(90deg,rgba(12,7,3,.93),rgba(12,7,3,.8) 60%,rgba(12,7,3,.55)),url(img/wisdom.webp) 70% 40%/cover!important;color:#fff3df!important}.bdcard .mute{color:rgba(255,236,210,.7)!important}.bdcard button{background:rgba(255,255,255,.08);color:#fff3df;border-color:rgba(255,214,150,.35)}
.bdcard{flex-wrap:wrap}.bdcard .grow{min-width:min(220px,60vw)}.bdcard h2{margin:0 0 4px}.bdcard .bdlamp{font-size:34px;line-height:1;filter:drop-shadow(0 0 10px #ffb347)}
.bdcard .bdq{white-space:pre-wrap;margin:8px 0 0;font-weight:600}
#bdAmb{position:fixed;inset:0;pointer-events:none;z-index:50;width:100%;height:100%}
.bdedit{position:fixed;inset:0;z-index:72;background:rgba(3,6,12,.72);display:grid;place-items:center;padding:16px}
.bdedit form{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px;width:min(520px,100%);display:grid;gap:10px}
.bdedit textarea{min-height:170px;font:inherit}
`;document.head.appendChild(s)}

/* hand-drawn night: a clay diya, its flame, lanterns, fireworks, and the stars spelling her name */
function bdScene(cv,her,hooks){
  const ctx=cv.getContext("2d");if(!ctx)return ()=>{};const weak=(navigator.hardwareConcurrency||4)<=2||matchMedia("(max-width:700px)").matches;
  const cs=getComputedStyle(document.documentElement),tv=n=>cs.getPropertyValue(n).trim();
  const PAL=["#ffd36b","#ffb347","#ff7a59","#ff9ec4","#fff1d6",tv("--red")||"#2dd4bf",tv("--blue")||"#7cc4ff"].filter(c=>/^#[0-9a-f]{6}$/i.test(c));
  const rgba=(hex,a)=>`rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a})`;
  let W=0,H=0,dpr=Math.min(weak?1.25:1.75,devicePixelRatio||1);
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);name=null};
  const R=Math.random;let name=null,lit=-1,t0=performance.now(),last=t0;
  const stars=[...Array(weak?120:240)].map(()=>({x:R(),y:R()*.85,r:R()*1.2+.2,a:R()*.5+.15,tw:R()*6.3}));
  const lanterns=[],rockets=[],sparks=[],paper=[],dots=[];
  const st={lamp:0,lampY:.56,reveal:0,nextRocket:0,nextLantern:0,burstDone:false,cu:.5};
  /* Arjun's painting: the room starts dark with only the diya, her tap carries its light to the armillary sphere and the room wakes up */
  const IMG=hooks.img||null,iw=IMG?IMG.naturalWidth:1,ih=IMG?IMG.naturalHeight:1,DIYA={u:.905,v:.655},SPH={u:.522,v:.338},narrow=()=>W/H<1.3;
  const camT=()=>narrow()?(lit<0?DIYA.u-.06:SPH.u+.05):.5;
  const view=()=>{const sc=Math.max(W/iw,H/ih)*st.z,cw=W/sc,ch=H/sc,sx=Math.max(0,Math.min(iw-cw,st.cu*iw-cw/2+st.px*iw*.012)),sy=Math.max(0,Math.min(ih-ch,.5*ih-ch/2+st.py*ih*.012));return {sc,sx,sy,cw,ch}};
  st.z=1.03;st.px=0;st.py=0;let ptx=0,pty=0;cv.addEventListener("pointermove",e=>{ptx=e.clientX/W*2-1;pty=e.clientY/H*2-1});
  const grain=document.createElement("canvas");grain.width=grain.height=160;{const g=grain.getContext("2d"),d=g.createImageData(160,160);for(let i=0;i<d.data.length;i+=4){const v=R()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)}const gpat=ctx.createPattern(grain,"repeat");
  const toS=(q)=>{const v=view();return {x:(q.u*iw-v.sx)*v.sc,y:(q.v*ih-v.sy)*v.sc,sc:v.sc}};
  const dark=document.createElement("canvas"),dctx=dark.getContext("2d");
  const dust=[...Array(weak?40:80)].map(()=>({x:R(),y:R(),r:.6+R()*1.4,vx:(R()-.5)*.0002,vy:-(.00005+R()*.00018),ph:R()*6.3}));
  const carry=[];
  const lamp=()=>{const s=Math.min(W*.2,H*.13,110);return {s,x:W/2-s*.12,y:H*st.lampY}};
  const wick=()=>{if(IMG)return toS(DIYA);const L=lamp();return {x:L.x+L.s*1.16,y:L.y-L.s*.2}};
  st.cu=IMG?camT():.5;
  function scene(t,since){st.z+=((since<0?1.03:1.03+.05*Math.min(1,since/14000))-st.z)*.02;st.px+=(ptx-st.px)*.03;st.py+=(pty-st.py)*.03;const v=view(),k2=since<0?0:Math.max(0,Math.min(1,(since-1900)/1500)),e2=k2*k2*(3-2*k2);st.cu+=(camT()-st.cu)*(since<0?1:.022);
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;ctx.drawImage(IMG,v.sx,v.sy,v.cw,v.ch,0,0,W,H);
    const w=toS(DIYA),sp=toS(SPH),U=Math.max(W,H);
    if(dark.width!==cv.width||dark.height!==cv.height){dark.width=cv.width;dark.height=cv.height}
    dctx.setTransform(dpr,0,0,dpr,0,0);dctx.globalCompositeOperation="source-over";dctx.clearRect(0,0,W,H);
    const lvl=since<0?.965:.965-.62*e2+(st.burstDone?.12:0);dctx.fillStyle=`rgba(6,3,1,${lvl})`;dctx.fillRect(0,0,W,H);dctx.globalCompositeOperation="destination-out";
    const hole=(x,y,r,a)=>{if(r<=0)return;const g=dctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.55})`);g.addColorStop(1,"rgba(0,0,0,0)");dctx.fillStyle=g;dctx.beginPath();dctx.arc(x,y,r,0,7);dctx.fill()};
    const fl=1+.05*Math.sin(t/90)+.04*Math.sin(t/37),g1=since<0?.55+.12*Math.sin(t/500):Math.min(1,.55+since/1500);
    hole(w.x,w.y,(since<0?70:70+Math.min(1,since/1400)*U*.22)*w.sc*fl*1.4,g1);hole(sp.x,sp.y,U*.55*e2,.95*e2);
    ctx.drawImage(dark,0,0,W,H);
    ctx.save();ctx.globalCompositeOperation="lighter";
    const fg=ctx.createRadialGradient(w.x,w.y,0,w.x,w.y,60*fl*(since<0?1:1.5));fg.addColorStop(0,`rgba(255,200,120,${since<0?.35:.55})`);fg.addColorStop(1,"rgba(255,140,60,0)");ctx.fillStyle=fg;ctx.beginPath();ctx.arc(w.x,w.y,90*fl,0,7);ctx.fill();
    if(since>500&&since<2600&&R()<.6)carry.push({p:0,sp:.006+R()*.006,o:(R()-.5)*60,a:1});
    for(let i=carry.length-1;i>=0;i--){const c=carry[i];c.p+=c.sp;if(c.p>=1){carry.splice(i,1);continue}const q=c.p,mx=(w.x+sp.x)/2+c.o,my=Math.min(w.y,sp.y)-H*.18,x=(1-q)*(1-q)*w.x+2*(1-q)*q*mx+q*q*sp.x,y=(1-q)*(1-q)*w.y+2*(1-q)*q*my+q*q*sp.y;
      ctx.globalAlpha=Math.sin(q*Math.PI);ctx.fillStyle="#ffd9a0";ctx.beginPath();ctx.arc(x,y,2.2,0,7);ctx.fill();ctx.globalAlpha=.25*Math.sin(q*Math.PI);ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill()}
    if(e2>0){const pul=1+.06*Math.sin(t/420),R0=Math.min(W,H)*.5*e2*pul;
      const sg=ctx.createRadialGradient(sp.x,sp.y,0,sp.x,sp.y,R0);sg.addColorStop(0,`rgba(255,245,220,${.9*e2})`);sg.addColorStop(.08,`rgba(255,214,140,${.6*e2})`);sg.addColorStop(.35,`rgba(255,160,70,${.18*e2})`);sg.addColorStop(1,"rgba(255,120,40,0)");ctx.fillStyle=sg;ctx.globalAlpha=1;ctx.beginPath();ctx.arc(sp.x,sp.y,R0,0,7);ctx.fill();
      ctx.translate(sp.x,sp.y);ctx.rotate(t/9000);for(let i=0;i<16;i++){const a=i/16*Math.PI*2,L=R0*(1.1+.4*Math.sin(t/700+i*1.7));ctx.globalAlpha=.07*e2;ctx.fillStyle="#ffd9a0";ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a-.03)*L,Math.sin(a-.03)*L);ctx.lineTo(Math.cos(a+.03)*L,Math.sin(a+.03)*L);ctx.fill()}
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=.35*e2;ctx.fillStyle="#fff1d6";ctx.beginPath();ctx.ellipse(sp.x,sp.y,R0*.9,2.2,0,0,7);ctx.fill();
      for(let i=0;i<3;i++){const ox=W*(1.02-i*.08),br=.05*e2*(.7+.3*Math.sin(t/1500+i));const rg=ctx.createLinearGradient(ox,0,ox-W*.5,H);rg.addColorStop(0,`rgba(255,214,150,${br})`);rg.addColorStop(1,"rgba(255,214,150,0)");ctx.globalAlpha=1;ctx.fillStyle=rg;ctx.beginPath();ctx.moveTo(ox,-10);ctx.lineTo(ox-W*.06,-10);ctx.lineTo(ox-W*.62,H);ctx.lineTo(ox-W*.42,H);ctx.fill()}}
    const dv=since<0?.25:.25+.75*e2;for(const d of dust){d.x+=d.vx;d.y+=d.vy;if(d.y<-.02){d.y=1.02;d.x=R()}if(d.x<0)d.x+=1;if(d.x>1)d.x-=1;ctx.globalAlpha=dv*(.3+.3*Math.sin(t/800+d.ph));ctx.fillStyle="#ffe2b0";ctx.beginPath();ctx.arc(d.x*W,d.y*H,d.r,0,7);ctx.fill()}
    ctx.restore();
    if(st.burstDone){const tg=ctx.createLinearGradient(0,0,0,H*.5);tg.addColorStop(0,"rgba(5,3,2,.55)");tg.addColorStop(1,"rgba(5,3,2,0)");ctx.fillStyle=tg;ctx.fillRect(0,0,W,H*.5)}
    const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
    if(gpat){ctx.save();ctx.globalAlpha=.055;ctx.globalCompositeOperation="overlay";ctx.translate((R()*160)|0,(R()*160)|0);ctx.fillStyle=gpat;ctx.fillRect(-160,-160,W+320,H+320);ctx.restore()}}
  function light(){if(lit>=0)return;lit=performance.now();for(let i=0;i<(weak?10:16);i++){const w=wick();lanterns.push(newLantern(w.x,w.y-10,true))}hooks.lit&&hooks.lit()}
  function newLantern(x,y,fromFlame){const s=5+R()*8;return {x,y,s,vx:fromFlame?(R()-.5)*1.6:(R()-.5)*.2,vy:-(.35+R()*.55)*(fromFlame?1.6:1),ph:R()*6.3,a:0,age:0,hue:IMG?(R()<.5?"#ffd9a0":"#ffb867"):R()<.25?"#ff9ec4":R()<.5?"#ffd36b":"#ffb347"}}
  function rocket(){const x=W*(.12+R()*.76);rockets.push({x,y:H+10,vx:(R()-.5)*1.2,vy:-(H*.0105+R()*H*.004),ty:H*(.1+R()*.32),c:PAL[(R()*PAL.length)|0],trail:[]})}
  function burst(x,y,c,n){const c2=PAL[(R()*PAL.length)|0];n=n||(weak?50:90);for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R()*.1,v=1.4+R()*2.6;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,dec:.008+R()*.008,c:R()<.7?c:c2,tw:R()<.3})}}
  function confetti(n){for(let i=0;i<n;i++){const left=i%2===0;paper.push({x:left?-10:W+10,y:H*(.55+R()*.35),vx:(left?1:-1)*(3+R()*6),vy:-(5+R()*6),rot:R()*6.3,vr:(R()-.5)*.25,fl:R()*6.3,vf:.08+R()*.14,w:6+R()*6,h:9+R()*8,c:PAL[(R()*PAL.length)|0]})}}
  function buildName(){const fs=Math.min(W*.2,H*.16,180),off=document.createElement("canvas"),oc=off.getContext("2d");off.width=W;off.height=H;
    oc.font=`800 ${fs}px Manrope, system-ui, sans-serif`;oc.textAlign="center";oc.textBaseline="middle";oc.fillStyle="#fff";oc.fillText(BD.name,W/2,H*(her?.27:.27));
    const d=oc.getImageData(0,0,W,H).data,step=Math.max(3,Math.round(fs/(weak?20:28))),pts=[];for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step)if(d[(y*W+x)*4+3]>140)pts.push({x,y});
    const w=IMG?toS(SPH):wick();dots.length=0;pts.forEach((p,i)=>dots.push({tx:p.x+(R()-.5)*1.2,ty:p.y+(R()-.5)*1.2,sx:w.x,sy:w.y,x:w.x,y:w.y,d:R()*.9+(p.x/W)*.6,tw:R()*6.3,c:R()<.12?"#ff9ec4":R()<.3?"#ffd36b":"#fff3df"}));name=true}
  function drawLamp(t,glow){const L=lamp(),{s,x,y}=L;
    if(glow>0){const g=ctx.createRadialGradient(x+s*1.1,y-s*.6,0,x+s*1.1,y-s*.6,Math.max(W,H)*(.25+glow*.55));g.addColorStop(0,`rgba(255,190,110,${.30*glow})`);g.addColorStop(.35,`rgba(255,140,70,${.10*glow})`);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    ctx.save();ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(x+s*.1,y+s*.72,s*.9,s*.1,0,0,7);ctx.fill();
    ctx.fillStyle="#6b2a12";ctx.beginPath();ctx.ellipse(x,y+s*.62,s*.34,s*.09,0,0,7);ctx.fill();
    const b=ctx.createLinearGradient(0,y-s*.2,0,y+s*.65);b.addColorStop(0,"#d9773c");b.addColorStop(.55,"#a9441d");b.addColorStop(1,"#6e2611");ctx.fillStyle=b;
    ctx.beginPath();ctx.moveTo(x-s,y);ctx.bezierCurveTo(x-s*.95,y+s*.48,x-s*.45,y+s*.62,x,y+s*.62);ctx.bezierCurveTo(x+s*.55,y+s*.62,x+s*.95,y+s*.3,x+s*1.22,y-s*.18);ctx.quadraticCurveTo(x+s*1.0,y+s*.02,x+s*.62,y+s*.04);ctx.closePath();ctx.fill();
    ctx.strokeStyle="rgba(255,210,150,.35)";ctx.lineWidth=Math.max(1,s*.025);ctx.beginPath();ctx.moveTo(x-s*.92,y+s*.18);ctx.bezierCurveTo(x-s*.6,y+s*.44,x+s*.3,y+s*.46,x+s*.86,y+s*.14);ctx.stroke();
    ctx.fillStyle="#ffd36b";for(let i=0;i<9;i++){const k=i/8,px=x-s*.78+k*s*1.5,py=y+s*.3+Math.sin(k*Math.PI)*s*.13;ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(px,py,s*.035,0,7);ctx.fill()}ctx.globalAlpha=1;
    ctx.fillStyle="#e79a5f";ctx.beginPath();ctx.ellipse(x-s*.02,y,s*.98,s*.2,0,0,7);ctx.fill();
    const o=ctx.createRadialGradient(x,y,0,x,y,s);o.addColorStop(0,glow>0?"#f7c15a":"#8a5a1c");o.addColorStop(1,"#5c3410");ctx.fillStyle=o;ctx.beginPath();ctx.ellipse(x-s*.02,y+s*.01,s*.86,s*.14,0,0,7);ctx.fill();
    const w=wick();ctx.strokeStyle="#2a160a";ctx.lineWidth=Math.max(1.5,s*.04);ctx.lineCap="round";ctx.beginPath();ctx.moveTo(w.x-s*.16,w.y+s*.08);ctx.quadraticCurveTo(w.x-s*.04,w.y+s*.06,w.x,w.y);ctx.stroke();ctx.restore();
    return w}
  function drawFlame(t,k,w){if(k<=0)return;const s=lamp().s,fl=1+.07*Math.sin(t/90)+.05*Math.sin(t/37),fh=s*.95*k*fl,fw=s*.26*k,sw=Math.sin(t/260)*s*.06*k,x=w.x,y=w.y;
    ctx.save();ctx.globalCompositeOperation="lighter";const g=ctx.createRadialGradient(x,y-fh*.45,0,x,y-fh*.45,fh*1.6);g.addColorStop(0,`rgba(255,200,120,${.55*k})`);g.addColorStop(1,"rgba(255,120,40,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y-fh*.45,fh*1.6,0,7);ctx.fill();
    const shape=(h,wd,c0,c1)=>{const f=ctx.createLinearGradient(0,y-h,0,y);f.addColorStop(0,c0);f.addColorStop(1,c1);ctx.fillStyle=f;ctx.beginPath();ctx.moveTo(x+sw,y-h);ctx.bezierCurveTo(x+wd+sw*.4,y-h*.48,x+wd*.85,y,x,y+wd*.15);ctx.bezierCurveTo(x-wd*.85,y,x-wd+sw*.4,y-h*.48,x+sw,y-h);ctx.fill()};
    shape(fh,fw,"rgba(255,120,40,0)","rgba(255,150,50,.95)");shape(fh*.72,fw*.62,"rgba(255,220,120,.2)","rgba(255,240,190,1)");shape(fh*.38,fw*.34,"rgba(255,255,255,.6)","rgba(255,255,255,1)");
    ctx.fillStyle="rgba(120,170,255,.55)";ctx.beginPath();ctx.ellipse(x,y-fw*.08,fw*.3,fw*.2,0,0,7);ctx.fill();ctx.restore()}
  function frame(now){const t=now-t0,dt=Math.min(3,(now-last)/16.7);last=now;
    const since=lit>=0?now-lit:-1,glow=since<0?0:Math.min(1,since/900);
    if(since>0)if(since>1200)st.lampY+=((st.burstDone?.95:.8)-st.lampY)*Math.min(1,.02*dt);
    if(IMG)scene(t,since);else{ctx.globalCompositeOperation="source-over";ctx.fillStyle=since>1600?"rgba(5,3,12,.28)":"#05030a";ctx.fillRect(0,0,W,H);
    const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,"rgba(18,10,40,.35)");sky.addColorStop(1,`rgba(60,20,10,${.18+glow*.2})`);ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    for(const s of stars){ctx.globalAlpha=s.a*(.6+.4*Math.sin(t/700+s.tw));ctx.fillStyle="#fff7e6";ctx.fillRect(s.x*W,s.y*H,s.r,s.r)}ctx.globalAlpha=1}
    if(since<0&&!IMG){const k=.5+.5*Math.sin(t/500),w=wick();ctx.save();ctx.globalCompositeOperation="lighter";const g=ctx.createRadialGradient(w.x,w.y,0,w.x,w.y,26);g.addColorStop(0,`rgba(255,180,90,${.25+.25*k})`);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.beginPath();ctx.arc(w.x,w.y,26,0,7);ctx.fill();ctx.restore()}
    if(since>(IMG?3400:2400)&&now>st.nextLantern&&lanterns.length<(weak?26:48)){lanterns.push(newLantern(W*(.05+R()*.9),H+20,false));st.nextLantern=now+260+R()*500}
    ctx.save();ctx.globalCompositeOperation="lighter";
    for(let i=lanterns.length-1;i>=0;i--){const l=lanterns[i];l.age+=dt;l.a=Math.min(1,l.a+.02*dt);l.vx*=.99;l.x+=(l.vx+Math.sin(t/900+l.ph)*.25)*dt;l.y+=l.vy*dt;if(l.vy<-.5)l.vy*=.995;if(l.y<-30){lanterns.splice(i,1);continue}
      const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.s*3.2);g.addColorStop(0,rgba(l.hue,.5*l.a));g.addColorStop(1,rgba(l.hue,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(l.x,l.y,l.s*3.2,0,7);ctx.fill();
      ctx.fillStyle=rgba(l.hue,.85*l.a);ctx.beginPath();ctx.moveTo(l.x-l.s*.55,l.y-l.s*.7);ctx.lineTo(l.x+l.s*.55,l.y-l.s*.7);ctx.lineTo(l.x+l.s*.42,l.y+l.s*.7);ctx.lineTo(l.x-l.s*.42,l.y+l.s*.7);ctx.closePath();ctx.fill();
      ctx.fillStyle=`rgba(255,250,230,${.9*l.a})`;ctx.beginPath();ctx.arc(l.x,l.y+l.s*.45,l.s*.18,0,7);ctx.fill()}
    if(!IMG&&since>2600&&now>st.nextRocket){rocket();st.nextRocket=now+(weak?900:600)+R()*900}
    for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy*=Math.pow(.985,dt);ctx.fillStyle=r.c;ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(r.x,r.y,1.8,0,7);ctx.fill();
      ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(r.x-r.vx*2,r.y-r.vy*2,1.2,0,7);ctx.fill();if(r.y<=r.ty||r.vy>-1.5){burst(r.x,r.y,r.c);rockets.splice(i,1)}}
    for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.vx*=Math.pow(.97,dt);p.vy=p.vy*Math.pow(.97,dt)+(IMG?-.004:.045)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=p.dec*dt;if(p.life<=0){sparks.splice(i,1);continue}
      ctx.globalAlpha=Math.max(0,p.life)*(p.tw?.5+.5*Math.sin(t/40+i):1);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,1.6+p.life,0,7);ctx.fill()}
    ctx.globalAlpha=1;ctx.restore();
    const NS=IMG?3600:3000;if(IMG&&since>NS){const k=Math.min(1,(since-NS)/3200),a=k*k*(3-2*k),fs=Math.min(W*.19,H*.15,170),y=H*.27,sp=toS(SPH);
      ctx.save();ctx.font=`italic 500 ${fs}px "Cormorant Garamond", "Playfair Display", Georgia, "Times New Roman", serif`;ctx.textAlign="center";ctx.textBaseline="middle";
      const tw=ctx.measureText(BD.name).width,gx=W/2-tw/2;const gg=ctx.createLinearGradient(gx,y-fs/2,gx+tw,y+fs/2);gg.addColorStop(0,"#c8913f");gg.addColorStop(.45,"#ffe6b0");gg.addColorStop(.6,"#f3c66e");gg.addColorStop(1,"#b77a2e");
      try{ctx.filter=`blur(${((1-a)*9).toFixed(2)}px)`}catch(e){}ctx.globalAlpha=a;ctx.shadowColor="rgba(255,190,100,.55)";ctx.shadowBlur=28*a;ctx.fillStyle=gg;ctx.fillText(BD.name,W/2,y+(1-a)*14);ctx.shadowBlur=0;try{ctx.filter="none"}catch(e){}
      const ph=((since-NS)/5200)%1.6-.3,sw=ctx.createLinearGradient(gx+tw*(ph-.15),0,gx+tw*(ph+.15),0);sw.addColorStop(0,"rgba(255,248,230,0)");sw.addColorStop(.5,`rgba(255,248,230,${.55*a})`);sw.addColorStop(1,"rgba(255,248,230,0)");ctx.globalCompositeOperation="lighter";ctx.fillStyle=sw;ctx.fillText(BD.name,W/2,y+(1-a)*14);
      ctx.globalCompositeOperation="source-over";ctx.globalAlpha=a*.5;ctx.strokeStyle="#e8b86a";ctx.lineWidth=1;const lw=Math.min(tw*.35,140)*a;ctx.beginPath();ctx.moveTo(W/2-lw,y+fs*.62);ctx.lineTo(W/2+lw,y+fs*.62);ctx.stroke();ctx.restore();
      if(!st.burstDone&&k>.7){st.burstDone=true;for(let i=0;i<(weak?18:34);i++){const an=R()*Math.PI*2,v=.3+R()*.9;sparks.push({x:sp.x,y:sp.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-.6,life:1,dec:.004+R()*.004,c:R()<.5?"#ffd9a0":"#ffe9c4",tw:true})}hooks.reveal&&hooks.reveal()}}
    else if(since>NS){if(!name)buildName();const k=Math.min(1,(since-NS)/2600);
      ctx.save();ctx.globalCompositeOperation="lighter";for(const d of dots){const e=Math.max(0,Math.min(1,(k*1.6-d.d*.6)));const ee=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;
        d.x=d.sx+(d.tx-d.sx)*ee+Math.sin(d.tw+t/300)*(1-ee)*20;d.y=d.sy+(d.ty-d.sy)*ee-Math.sin(ee*Math.PI)*H*.12;if(e<=0)continue;
        const tw=.65+.35*Math.sin(t/260+d.tw);ctx.globalAlpha=Math.min(1,e*2)*tw*.35;ctx.fillStyle=d.c;ctx.beginPath();ctx.arc(d.x,d.y,4.2,0,7);ctx.fill();ctx.globalAlpha=Math.min(1,e*2)*tw;ctx.beginPath();ctx.arc(d.x,d.y,1.5,0,7);ctx.fill()}
      ctx.restore();if(!st.burstDone&&k>.75){st.burstDone=true;confetti(weak?70:140);burst(W*.25,H*.2,"#ffd36b",weak?40:70);burst(W*.75,H*.22,"#ff9ec4",weak?40:70);hooks.reveal&&hooks.reveal()}}
    for(let i=paper.length-1;i>=0;i--){const p=paper[i];p.vx*=Math.pow(.985,dt);p.vy=Math.min(2.2,p.vy+.12*dt);p.x+=(p.vx+Math.sin(p.fl)*.6)*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;p.fl+=p.vf*dt;if(p.y>H+30){paper.splice(i,1);continue}
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(1,Math.cos(p.fl));ctx.fillStyle=p.c;ctx.globalAlpha=.6+.4*Math.abs(Math.cos(p.fl));ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore()}
    if(!IMG){const w=drawLamp(t,glow);drawFlame(t,since<0?0:Math.min(1,since/500),w)}
  }
  let alive=true;const ro=new ResizeObserver(()=>size());ro.observe(cv);size();
  if(!her)setTimeout(()=>light(),700);
  function loop(now){if(!alive||!cv.isConnected){ro.disconnect();return}bdRAF=requestAnimationFrame(loop);if(document.hidden)return;frame(now)}
  if(reduce){lit=performance.now()-9000;st.lampY=.8;st.cu=IMG?camT():.5;buildName();dots.forEach(d=>{d.d=0});const now=performance.now();last=now;for(let i=0;i<3;i++)frame(now);hooks.reveal&&hooks.reveal()}else bdRAF=requestAnimationFrame(loop);
  cv.addEventListener("pointerdown",e=>{if(lit<0){light();return}const r=cv.getBoundingClientRect();if(!reduce){if(IMG){const x=e.clientX-r.left,y=e.clientY-r.top;for(let i=0;i<14;i++){const an=R()*Math.PI*2,v=.3+R()*.8;sparks.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-.4,life:1,dec:.006+R()*.006,c:"#ffd9a0",tw:true})}}else burst(e.clientX-r.left,e.clientY-r.top,PAL[(R()*PAL.length)|0],weak?36:60)}});
  return {light,stop:()=>{alive=false;cancelAnimationFrame(bdRAF);ro.disconnect()}};
}

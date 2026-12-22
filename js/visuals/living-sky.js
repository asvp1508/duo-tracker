/* ===== 4. Living sky behind the Today hero: follows the real sun (from the weather spot if you added one, else your time zone),
   with a sun, a starry night and the moon in its real phase. Weather adds clouds, rain, snow, fog or a storm. Everything is in the
   theme's own colours and the card's background shows through. When Krishna is there his moon is the only one, so no sun or moon. ===== */
function vxSun(d,la,lo){const doy=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5),decl=-23.44*Math.cos(2*Math.PI/365*(doy+10))*Math.PI/180;
  const lon=lo??-d.getTimezoneOffset()/4,lat=(la??40)*Math.PI/180,sol=d.getUTCHours()+d.getUTCMinutes()/60+lon/15,ha=((sol-12)*15)*Math.PI/180;
  const el=Math.asin(Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(ha))*180/Math.PI,hs=Math.acos(Math.max(-1,Math.min(1,-Math.tan(lat)*Math.tan(decl))));
  const ph=((d.getTime()/864e5-10957.76)/29.530589)%1;return {el,ha:Math.atan2(Math.sin(ha),Math.cos(ha)),hs,ph:(ph+1)%1,lat}}
function vxWxKind(c){c=+c;if(c==null||isNaN(c))return {cl:1};if(c>=95)return {cl:3,rain:1,storm:1};if((c>=71&&c<=77)||c===85||c===86)return {cl:3,snow:1};if((c>=51&&c<=67)||(c>=80&&c<=82))return {cl:3,rain:1};if(c===45||c===48)return {cl:2,fog:1};return {cl:Math.min(3,c)}}
let skyRAF=0;
function startSky(){cancelAnimationFrame(skyRAF);const hero=document.getElementById("hero");if(!hero||lsGet(".sky",1)===0)return;
  let cv=document.getElementById("heroSky");if(!cv){cv=document.createElement("canvas");cv.id="heroSky";cv.setAttribute("aria-hidden","true");hero.prepend(cv)}hero.classList.add("sky");
  const ctx=cv.getContext("2d"),at=lsGet(".wx.at",null),wk=vxWxKind(WX?WX.code:(window.__SKYWX??null)),weak=vxWeak(),R=vxRand(41),sunC=vxVar("--sun1")||"#fff2d0",ink=vxVar("--ink")||"#fff",puff=vxMix(vxVar("--panel")||"#222",ink,.3);
  let W=0,H=0,dpr=Math.min(1.5,devicePixelRatio||1),base=null,stamp=0,sun=null,vis=true,lastF=0,flash=0,nextBolt=4,shoot=null;
  const stars=[...Array(weak?90:170)].map(()=>({x:R(),y:Math.pow(R(),1.4)*.85,s:R()<.08?1.6:.4+R()*.8,p:R()*6.28}));
  const clouds=[...Array(wk.cl===3?9:wk.cl===2?5:wk.cl===1?2:0)].map((_,i)=>({x:R(),y:.05+R()*.4,s:.6+R()*.8,v:.004+R()*.006,puffs:[...Array(6)].map(()=>[(R()-.5)*1.6,(R()-.5)*.5,.35+R()*.45])}));
  const drops=[...Array(wk.rain?(weak?70:140):wk.snow?(weak?50:100):0)].map(()=>({x:R(),y:R(),v:.6+R()*.6,p:R()*6.28}));
  const size=()=>{W=hero.clientWidth;H=hero.clientHeight;cv.width=W*dpr;cv.height=H*dpr;stamp=0};const ro=new ResizeObserver(()=>{size();if(reduce)draw(1)});ro.observe(hero);size();
  const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting});io.observe(hero);
  function bake(){const d=new Date(window.__SKYAT||Date.now());sun=vxSun(d,at&&at.la,at&&at.lo);base=document.createElement("canvas");base.width=Math.ceil(W*dpr);base.height=Math.ceil(H*dpr);const b=base.getContext("2d");b.scale(dpr,dpr);
    const e=sun.el,dim=wk.cl===3?.45:wk.cl===2?.2:0;stamp=Date.now();if(hero._fig)return;
    const sx=W*(.5+.42*sun.ha/Math.max(.5,sun.hs)),sy=H*(.88-Math.max(-.3,e)/45*.8);
    if(e>-3){const r=Math.min(W,H)*.06,sc=sunC,gl=b.createRadialGradient(sx,sy,0,sx,sy,r*7);gl.addColorStop(0,vxA(sc,.55*(1-dim)));gl.addColorStop(.25,vxA(sc,.18*(1-dim)));gl.addColorStop(1,vxA(sc,0));b.fillStyle=gl;b.fillRect(0,0,W,H);b.fillStyle=vxA(sc,1-dim*.8);b.beginPath();b.arc(sx,sy,r*.55,0,7);b.fill()}
    else{const mha=sun.ha-sun.ph*2*Math.PI,mh=Math.atan2(Math.sin(mha),Math.cos(mha)),mel=Math.asin(Math.cos(sun.lat)*Math.cos(mh))*180/Math.PI;
      if(mel>0){const mx=W*(.5+.42*mh/(Math.PI/2)),my=H*(.85-mel/60*.75),r=Math.min(W,H)*.045,gl=b.createRadialGradient(mx,my,0,mx,my,r*6);gl.addColorStop(0,vxA(sunC,.3*(1-dim)));gl.addColorStop(1,vxA(sunC,0));b.fillStyle=gl;b.fillRect(0,0,W,H);
        b.save();b.fillStyle=vxMix(sunC,"#ffffff",.5);b.globalAlpha=1-dim*.7;b.beginPath();b.arc(mx,my,r,0,7);b.fill();const ill=sun.ph<.5?1-sun.ph*2:(sun.ph-.5)*2;b.globalCompositeOperation="source-atop";b.fillStyle="rgba(10,14,40,.92)";b.beginPath();b.ellipse(mx+(sun.ph<.5?-1:1)*r*(1-ill)*1.05,my,r,r,0,0,7);b.fill();b.restore()}}}
  function cloud(c,t,night){const x=((c.x+(reduce?0:t*c.v*.02))%1.3-.15)*W,y=c.y*H,s=c.s*Math.min(W,H)*.22,a=night?.3:.24;
    for(const [px,py,r] of c.puffs){const g=ctx.createRadialGradient(x+px*s,y+py*s,0,x+px*s,y+py*s,r*s);g.addColorStop(0,vxA(puff,a));g.addColorStop(1,vxA(puff,0));ctx.fillStyle=g;ctx.fillRect(x+px*s-r*s,y+py*s-r*s,r*s*2,r*s*2)}}
  function draw(t){if(W<2||H<2)return;if(!base||Date.now()-stamp>6e4)bake();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(base,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);const e=sun.el,night=e<-4,starA=Math.max(0,Math.min(1,(-e-4)/10))*(1-(wk.cl>=2?.75:0));
    if(starA>0){ctx.fillStyle=ink;for(const s of stars){ctx.globalAlpha=starA*(reduce?.7:.45+.55*Math.abs(Math.sin(t*.9+s.p)));ctx.fillRect(s.x*W,s.y*H,s.s,s.s)}
      if(!reduce&&!weak&&starA>.6){if(!shoot&&R()<.0025)shoot={x:R()*W*.8+W*.2,y:R()*H*.35,k:0};if(shoot){shoot.k+=.025;const x=shoot.x-shoot.k*W*.3,y=shoot.y+shoot.k*H*.18,g=ctx.createLinearGradient(x,y,x+60,y-36);g.addColorStop(0,"rgba(255,255,255,"+(1-shoot.k)+")");g.addColorStop(1,"rgba(255,255,255,0)");ctx.globalAlpha=1;ctx.strokeStyle=g;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+60,y-36);ctx.stroke();if(shoot.k>=1)shoot=null}}}
    ctx.globalAlpha=1;for(const c of clouds)cloud(c,t,night);
    if(wk.fog){for(let i=0;i<3;i++){const y=H*(.55+i*.14)+(reduce?0:Math.sin(t*.2+i)*6),g=ctx.createLinearGradient(0,y-30,0,y+30);g.addColorStop(0,vxA(ink,0));g.addColorStop(.5,vxA(ink,.12));g.addColorStop(1,vxA(ink,0));ctx.fillStyle=g;ctx.fillRect(0,y-30,W,60)}}
    if(wk.rain&&!reduce){ctx.strokeStyle=vxA(ink,.3);ctx.lineWidth=1;ctx.beginPath();for(const d of drops){d.y+=.022*d.v;if(d.y>1){d.y=0;d.x=R()}const x=d.x*W-d.y*H*.12,y=d.y*H;ctx.moveTo(x,y);ctx.lineTo(x-3,y+12)}ctx.stroke()}
    if(wk.snow&&!reduce){ctx.fillStyle=vxA(ink,.75);for(const d of drops){d.y+=.0035*d.v;d.p+=.02;if(d.y>1){d.y=0;d.x=R()}ctx.beginPath();ctx.arc(d.x*W+Math.sin(d.p)*8,d.y*H,1+d.v*1.2,0,7);ctx.fill()}}
    if(wk.storm&&!reduce){if(t>nextBolt){flash=1;nextBolt=t+7+R()*9}if(flash>0){ctx.fillStyle=vxA(ink,flash*.16);ctx.fillRect(0,0,W,H);flash-=.05}}}
  const loop=now=>{if(!cv.isConnected){ro.disconnect();io.disconnect();return}if(vis&&!document.hidden&&now-lastF>(uiBusy()?62:0)+(weak?48:drops.length||shoot||flash>0?32:80)){lastF=now;draw(now/1000)}skyRAF=requestAnimationFrame(loop)};
  if(reduce){draw(1);return}skyRAF=requestAnimationFrame(loop)}

/* ===== 2. Celebration moments: level up, a goal reached, a streak milestone. Full-screen rays, falling lotus petals, sparks,
   and the person's own Krishna art rising (shown as is: same file, no filters). Only fires for things new on this device. ===== */
const VX_MS=[3,7,14,21,30,50,75,100,150,200,365];
function celebState(){const L=lvOf(xpTotal(S)).n,st=topStreak(S),g=(S.goals||[]).filter(x=>+x.target>0&&+x.cur>=+x.target).map(x=>x.id);return {lv:L,st,g}}
function celebCheck(){
  if(!me||peek||loading||!S.updated||lsGet(".celeb",1)===0)return;
  if(document.querySelector("#celeb,#focus,#galaxy,#trailer,.bday,#vcall.on"))return;
  let now;try{now=celebState()}catch(e){return}const seen=lsGet(".celebSeen",null);
  if(!seen){lsSet(".celebSeen",{...now,day:{}});return}
  const day=seen.day||{},t=today();let ev=null;
  if(now.lv>seen.lv)ev={k:"lv",n:now.lv};
  else{const ng=now.g.find(id=>!(seen.g||[]).includes(id));if(ng)ev={k:"goal",g:S.goals.find(x=>x.id===ng)};
    else{const ms=VX_MS.filter(m=>m>(seen.st||0)&&m<=now.st).pop();if(ms&&day["st"+ms]!==t)ev={k:"streak",n:ms}}}
  if(ev&&ev.k==="streak")day["st"+ev.n]=t;
  lsSet(".celebSeen",{lv:Math.max(now.lv,seen.lv||0),st:now.st,g:[...new Set([...(seen.g||[]).filter(id=>now.g.includes(id)||(S.goals||[]).some(x=>x.id===id)),...now.g])],day});
  if(ev)setTimeout(()=>celebrate(ev),450)}
function vxPetal(ctx,len,wid){ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(wid,-len*.25,wid*.85,-len*.78,0,-len);ctx.bezierCurveTo(-wid*.85,-len*.78,-wid,-len*.25,0,0);ctx.closePath()}
function celebrate(ev){
  if(document.getElementById("celeb"))return;const K=kartSet(),art=S.heroKrishna===false?null:K[K.length-1];
  const T=ev.k==="lv"?{kick:"LEVEL UP",big:"Level "+ev.n,sub:(LVNAME(ev.n)!==LVNAME(ev.n-1)?"New rank: "+LVNAME(ev.n)+". ":LVNAME(ev.n)+" · ")+lvNeed(ev.n)+" XP to level "+(ev.n+1)+"."}
    :ev.k==="goal"?{kick:"GOAL REACHED",big:ev.g?ev.g.title:"Goal reached",sub:ev.g?`${ev.g.cur}${ev.g.unit?" "+ev.g.unit:""} of ${ev.g.target}. You did what you said you would.`:""}
    :{kick:"STREAK MILESTONE",big:ev.n+" days in a row",sub:ev.n>=30?"That's not a streak anymore. That's who you are.":ev.n>=14?"Two weeks and counting. Keep the fire going.":"Momentum is real. Don't break the chain."};
  const el=document.createElement("div");el.id="celeb";el.className="cb-"+ev.k;el.setAttribute("role","dialog");el.setAttribute("aria-label",T.kick);
  el.innerHTML=`<canvas aria-hidden="true"></canvas>${art?`<div class="cb-art" aria-hidden="true"><img src="${esc(art.src)}" alt=""></div>`:""}<div class="cb-txt"><small>${T.kick}</small><h2>${esc(T.big)}</h2><p>${esc(T.sub)}</p><button class="go" data-cb="x">Keep going</button></div>`;
  document.body.appendChild(el);const cv=el.querySelector("canvas"),ctx=cv.getContext("2d"),weak=vxWeak(),R=Math.random;
  const gold=ev.k==="goal"?"#7cffc4":ev.k==="streak"?"#ffb36b":"#ffd36b",acc=vxVar("--red")||"#ff7aa8";
  let W=innerWidth,H=innerHeight,dpr=Math.min(1.5,devicePixelRatio||1),raf=0,t0=performance.now(),gone=false;cv.width=W*dpr;cv.height=H*dpr;
  const petals=[...Array(weak?34:70)].map(()=>({x:R()*W,y:-R()*H*1.1,vy:.6+R()*1.3,sw:R()*6.28,fl:R()*6.28,vf:.02+R()*.05,s:8+R()*12,c:R()<.5?"#ffb3cf":R()<.5?"#ffd9a0":vxMix(acc,"#ffffff",.45)}));
  const sparks=[...Array(weak?70:150)].map(()=>{const a=R()*6.283,v=4+R()*11;return {x:W/2,y:H*.42,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,l:1,c:R()<.5?gold:"#ffffff"}});
  const close=()=>{if(gone)return;gone=true;cancelAnimationFrame(raf);el.classList.add("out");setTimeout(()=>el.remove(),450);removeEventListener("keydown",key)};
  const key=e=>{if(e.key==="Escape"||e.key==="Enter")close()};addEventListener("keydown",key);el.addEventListener("click",close);setTimeout(close,9000);el.querySelector("[data-cb]").focus({preventScroll:true});
  function frame(now){const t=Math.max(0,(now-t0)/1000);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const cx=W/2,cy=H*.42,fade=Math.min(1,t/.6);
    ctx.fillStyle="rgba(4,3,14,"+(.95*fade)+")";ctx.fillRect(0,0,W,H);const v=ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.6);v.addColorStop(0,vxA(gold,.3*fade));v.addColorStop(.35,vxA(gold,.08*fade));v.addColorStop(1,vxA(gold,0));ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.translate(cx,cy);ctx.rotate(reduce?0:t*.12);ctx.globalCompositeOperation="lighter";const RL=Math.max(W,H);
    for(let i=0;i<28;i++){ctx.rotate(Math.PI*2/28+(i%3)*.05);const g=ctx.createLinearGradient(0,0,RL*.8,0),a=(i%3===0?.14:.07)*fade;g.addColorStop(0,vxA(gold,a));g.addColorStop(.6,vxA(gold,a*.3));g.addColorStop(1,vxA(gold,0));ctx.fillStyle=g;const w=i%3===0?.06:.03;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(RL,-RL*w);ctx.lineTo(RL,RL*w);ctx.fill()}
    ctx.restore();ctx.globalCompositeOperation="lighter";
    if(!reduce){const ring=t*520;if(ring<RL&&t<1.2){ctx.strokeStyle=vxA(gold,Math.max(0,.45-t*.38));ctx.lineWidth=2+t*4;ctx.beginPath();ctx.arc(cx,cy,ring,0,7);ctx.stroke()}
      for(const s of sparks){if(s.l<=0)continue;s.x+=s.vx;s.y+=s.vy;s.vy+=.16;s.vx*=.985;s.l-=.011;ctx.globalAlpha=Math.max(0,s.l);const sz=10*s.l+2;ctx.drawImage(vxSprite(s.c,32),s.x-sz/2,s.y-sz/2,sz,sz)}}
    ctx.globalCompositeOperation="source-over";ctx.globalAlpha=1;
    for(const p of petals){if(!reduce){p.y+=p.vy;p.sw+=.02;p.fl+=p.vf;p.x+=Math.sin(p.sw)*.8;if(p.y>H+30){p.y=-30;p.x=R()*W}}
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.sin(p.sw)*.8);ctx.scale(Math.max(.15,Math.abs(Math.cos(p.fl))),1);const g=ctx.createLinearGradient(0,0,0,-p.s);g.addColorStop(0,vxMix(p.c,"#7a2850",.35));g.addColorStop(1,p.c);ctx.fillStyle=g;ctx.globalAlpha=.85*fade;vxPetal(ctx,p.s,p.s*.42);ctx.fill();ctx.restore()}
    if(!reduce&&!gone)raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame)}

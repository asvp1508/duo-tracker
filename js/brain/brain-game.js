/* The 30-second round. The sun comes out after a random 1 to 3.4 seconds; tap (or press Space) the moment it does.
   Times come from the tap event's own clock and the frame the sun was drawn on, so a slow handler can't add to them. */
const BRC_MS=30e3,BRC_FAST=100; /* under 100 ms nobody is reacting, that's a guess */
let brcG=null;
const brcWait=()=>1000+Math.random()*2400;
function brcOpen(){if(brcG||!me||!rlOpen||peek)return;const el=document.createElement("div");el.id="bc";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Brain check");
  el.innerHTML=`<canvas aria-hidden="true"></canvas><div class="brcbar" hidden><i></i></div><button class="brcx" data-bc="close" aria-label="Close">✕</button><div class="brcword" aria-live="polite"></div><div class="brcpan"></div>`;
  document.body.appendChild(el);document.body.style.overflow="hidden";
  document.querySelector(".app").inert=true;
  brcG={el,who:me,end:0,y:.44,back:document.activeElement,sky:brcSky(el.querySelector("canvas")),st:"intro",fade:0,raf:0};brcPanel(brcIntro());
  addEventListener("keydown",brcKey,true);addEventListener("resize",brcSize);document.addEventListener("visibilitychange",brcHid);
  el.addEventListener("pointerdown",e=>{if(brcG.st==="play"&&!e.target.closest("[data-bc]")){e.preventDefault();brcTap(e.timeStamp,e.pointerType==="touch"?"t":"m")}});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-bc]");if(!b)return;e.stopPropagation();if(performance.now()-brcG.end<600)return; /* a last tap at the sun must not press a button that just appeared */const k=b.dataset.bc;if(k==="go")brcStart();else{brcClose();if(k==="sleep")goTo("sleep")}});
  brcG.raf=requestAnimationFrame(brcFrame)}
function brcClose(){const G=brcG;if(!G)return;brcG=null;cancelAnimationFrame(G.raf);G.el.remove();document.querySelector(".app").inert=false;document.body.style.overflow="";
  removeEventListener("keydown",brcKey,true);removeEventListener("resize",brcSize);document.removeEventListener("visibilitychange",brcHid);
  if(G.back&&G.back.isConnected)G.back.focus({preventScroll:true})}
const brcSize=()=>brcG&&brcG.sky.size();
function brcPanel(h){const p=brcG.el.querySelector(".brcpan");p.innerHTML=h;p.hidden=!h;brcG.el.classList.toggle("playing",!h);const b=p.querySelector(".go");if(b)b.focus({preventScroll:true})}
function brcSay(t){const m=brcG.el.querySelector(".brcword");m.textContent=t;m.classList.remove("say");void m.offsetWidth;m.classList.add("say")}
function brcStart(){const G=brcG,now=performance.now();Object.assign(G,{st:"play",t0:now,taps:[],early:0,touch:0,lit:0,fade:0,hit:0,due:now+brcWait()+600});
  brcPanel("");brcSay("Wait for the sun");const bar=G.el.querySelector(".brcbar");bar.hidden=false}
/* App shortcuts stay off while this is open: a stray key would jump to another tab mid-round. */
function brcKey(e){if(!brcG||e.key==="Tab"&&brcG.st!=="play")return;
  if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();return brcClose()}
  if(brcG.st==="play"){e.preventDefault();if((e.key===" "||e.key==="Enter")&&!e.repeat)brcTap(e.timeStamp,"m")}
  e.stopImmediatePropagation()}
function brcTap(at,kind){const G=brcG;if(at<G.t0+150)return;if(kind==="t")G.touch++;else G.touch--;
  const ms=G.lit?at-G.lit:-1;
  if(ms<BRC_FAST){if(!G.lit&&performance.now()-G.hit<300)return; /* a double tap, not a guess */
    G.early++;G.lit=0;G.fade=0;G.due=performance.now()+brcWait();return brcSay("Too early")}
  brcHit(Math.min(ms,BRC_MISS))}
function brcHit(ms){const G=brcG;G.taps.push(ms);G.lit=0;G.fade=1;G.hit=performance.now();G.due=performance.now()+brcWait();brcSay(ms>=BRC_MISS?"Missed it":Math.round(ms)+" ms")}
function brcFrame(t){const G=brcG;if(!G)return;G.raf=requestAnimationFrame(brcFrame);const dt=Math.min(50,t-(G.last||t));G.last=t;
  busyTill=Math.max(busyTill,performance.now()+300); /* the backgrounds behind this ease off */
  if(G.st==="play"){const left=BRC_MS-(t-G.t0);
    if(G.lit&&t-G.lit>=BRC_MISS)brcHit(BRC_MISS);
    if(!G.lit&&(left<=0||left<900&&t>=G.due))return brcEnd();
    if(!G.lit&&t>=G.due){G.lit=t;G.fade=0}
    G.el.querySelector(".brcbar i").style.transform=`scaleX(${Math.max(0,left/BRC_MS)})`}
  if(!G.lit&&G.fade>0)G.fade=reduce?0:Math.max(0,G.fade-dt/320);
  const up=G.st==="done"?.28:.44;G.y=reduce?up:G.y+(up-G.y)*Math.min(1,dt/180); /* room for the result */
  G.sky.draw(!!G.lit,G.fade,t,G.y)}
function brcEnd(){const G=brcG,k=G.touch>0?"t":"m",r=brcScore(G.taps,G.early);G.st="done";G.fade=0;G.end=performance.now();G.el.querySelector(".brcbar").hidden=true;G.el.querySelector(".brcword").textContent="";
  if(!r)return brcPanel(brcVoid("That round didn't have enough taps to count."));
  const R={d:today(),at:Date.now(),k,...r};brcPanel(brcResult(R,brcSave(R)))}
/* leaving the app mid-round would score the time you were away */
function brcHid(){if(document.hidden&&brcG&&brcG.st==="play"){brcG.st="done";brcG.lit=0;brcG.fade=0;brcG.el.querySelector(".brcbar").hidden=true;brcSay("");brcPanel(brcVoid("You left in the middle, so that round didn't count."))}}

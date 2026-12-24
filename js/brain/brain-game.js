/* The 30-second round. The sun comes out after a random 1 to 3.4 seconds; tap (or press Space) the moment it does.
   Times come from the tap event's own clock and the frame the sun was drawn on, so a slow handler can't add to them. */
const BC_MS=30e3,BC_FAST=100; /* under 100 ms nobody is reacting, that's a guess */
let bcG=null;
const bcWait=()=>1000+Math.random()*2400;
function bcOpen(){if(bcG||!me||!rlOpen||peek)return;const el=document.createElement("div");el.id="bc";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Brain check");
  el.innerHTML=`<canvas aria-hidden="true"></canvas><div class="bcbar" hidden><i></i></div><button class="bcx" data-bc="close" aria-label="Close">✕</button><div class="bcword" aria-live="polite"></div><div class="bcpan"></div>`;
  document.body.appendChild(el);document.body.style.overflow="hidden";
  document.querySelector(".app").inert=true;
  bcG={el,who:me,end:0,y:.44,back:document.activeElement,sky:bcSky(el.querySelector("canvas")),st:"intro",fade:0,raf:0};bcPanel(bcIntro());
  addEventListener("keydown",bcKey,true);addEventListener("resize",bcSize);document.addEventListener("visibilitychange",bcHid);
  el.addEventListener("pointerdown",e=>{if(bcG.st==="play"&&!e.target.closest("[data-bc]")){e.preventDefault();bcTap(e.timeStamp,e.pointerType==="touch"?"t":"m")}});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-bc]");if(!b)return;e.stopPropagation();if(performance.now()-bcG.end<600)return; /* a last tap at the sun must not press a button that just appeared */const k=b.dataset.bc;if(k==="go")bcStart();else{bcClose();if(k==="sleep")goTo("sleep")}});
  bcG.raf=requestAnimationFrame(bcFrame)}
function bcClose(){const G=bcG;if(!G)return;bcG=null;cancelAnimationFrame(G.raf);G.el.remove();document.querySelector(".app").inert=false;document.body.style.overflow="";
  removeEventListener("keydown",bcKey,true);removeEventListener("resize",bcSize);document.removeEventListener("visibilitychange",bcHid);
  if(G.back&&G.back.isConnected)G.back.focus({preventScroll:true})}
const bcSize=()=>bcG&&bcG.sky.size();
function bcPanel(h){const p=bcG.el.querySelector(".bcpan");p.innerHTML=h;p.hidden=!h;bcG.el.classList.toggle("playing",!h);const b=p.querySelector(".go");if(b)b.focus({preventScroll:true})}
function bcSay(t){const m=bcG.el.querySelector(".bcword");m.textContent=t;m.classList.remove("say");void m.offsetWidth;m.classList.add("say")}
function bcStart(){const G=bcG,now=performance.now();Object.assign(G,{st:"play",t0:now,taps:[],early:0,touch:0,lit:0,fade:0,hit:0,due:now+bcWait()+600});
  bcPanel("");bcSay("Wait for the sun");const bar=G.el.querySelector(".bcbar");bar.hidden=false}
/* App shortcuts stay off while this is open: a stray key would jump to another tab mid-round. */
function bcKey(e){if(!bcG||e.key==="Tab"&&bcG.st!=="play")return;
  if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();return bcClose()}
  if(bcG.st==="play"){e.preventDefault();if((e.key===" "||e.key==="Enter")&&!e.repeat)bcTap(e.timeStamp,"m")}
  e.stopImmediatePropagation()}
function bcTap(at,kind){const G=bcG;if(at<G.t0+150)return;if(kind==="t")G.touch++;else G.touch--;
  const ms=G.lit?at-G.lit:-1;
  if(ms<BC_FAST){if(!G.lit&&performance.now()-G.hit<300)return; /* a double tap, not a guess */
    G.early++;G.lit=0;G.fade=0;G.due=performance.now()+bcWait();return bcSay("Too early")}
  bcHit(Math.min(ms,BC_MISS))}
function bcHit(ms){const G=bcG;G.taps.push(ms);G.lit=0;G.fade=1;G.hit=performance.now();G.due=performance.now()+bcWait();bcSay(ms>=BC_MISS?"Missed it":Math.round(ms)+" ms")}
function bcFrame(t){const G=bcG;if(!G)return;G.raf=requestAnimationFrame(bcFrame);const dt=Math.min(50,t-(G.last||t));G.last=t;
  busyTill=Math.max(busyTill,performance.now()+300); /* the backgrounds behind this ease off */
  if(G.st==="play"){const left=BC_MS-(t-G.t0);
    if(G.lit&&t-G.lit>=BC_MISS)bcHit(BC_MISS);
    if(!G.lit&&(left<=0||left<900&&t>=G.due))return bcEnd();
    if(!G.lit&&t>=G.due){G.lit=t;G.fade=0}
    G.el.querySelector(".bcbar i").style.transform=`scaleX(${Math.max(0,left/BC_MS)})`}
  if(!G.lit&&G.fade>0)G.fade=reduce?0:Math.max(0,G.fade-dt/320);
  const up=G.st==="done"?.28:.44;G.y=reduce?up:G.y+(up-G.y)*Math.min(1,dt/180); /* room for the result */
  G.sky.draw(!!G.lit,G.fade,t,G.y)}
function bcEnd(){const G=bcG,k=G.touch>0?"t":"m",r=bcScore(G.taps,G.early);G.st="done";G.fade=0;G.end=performance.now();G.el.querySelector(".bcbar").hidden=true;G.el.querySelector(".bcword").textContent="";
  if(!r)return bcPanel(bcVoid("That round didn't have enough taps to count."));
  const R={d:today(),at:Date.now(),k,...r};bcPanel(bcResult(R,bcSave(R)))}
/* leaving the app mid-round would score the time you were away */
function bcHid(){if(document.hidden&&bcG&&bcG.st==="play"){bcG.st="done";bcG.lit=0;bcG.fade=0;bcG.el.querySelector(".bcbar").hidden=true;bcSay("");bcPanel(bcVoid("You left in the middle, so that round didn't count."))}}

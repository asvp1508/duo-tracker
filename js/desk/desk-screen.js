/* ---------- desk mode: the screen itself ----------
   DK = {wl: screen-stays-on lock, y: scroll spot, who, busy, touch}. While it's up the page underneath is emptied (like the
   passcode screen does), so nothing else draws or uses battery, and it's put back when you leave.
   The app still locks itself after 15 minutes: the clock, water and next task stay up, anything else asks for the passcode. */
let deskOn=false;const DK={};
const dkEl=q=>document.querySelector("#desk "+q);
const dkSet=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h}};
function openDesk(){if(deskOn||!me||!rlOpen||loading)return;if(peek)peek=null;/* quietly, so focus sounds keep playing */closeFocus(true);focusOn=false;deskOn=true;Object.assign(DK,{y:scrollY,who:me,busy:0,touch:Date.now(),back:false});
  const C=deskColours(),el=document.createElement("div");el.id="desk";el.setAttribute("role","dialog");el.setAttribute("aria-label","Desk mode");
  el.style.setProperty("--dkface",C.face);el.style.setProperty("--dkacc",C.accent);
  el.innerHTML=`<div class="dkwrap"><div class="dkdial"><canvas></canvas><svg class="dkring" viewBox="-500 -500 1000 1000" aria-hidden="true"><circle r="488"/><circle class="f" r="488" pathLength="100"/></svg>${deskHands(C)}</div>
   <div class="dkinfo"><div class="dktime" role="timer"></div><div class="dkdate"></div><div class="dknext"></div><div class="dktimer"><div class="grow"><small></small><b class="num"></b></div><div class="dkb"></div></div></div>
   <button class="dkglass" data-act="deskWater">${deskGlassSvg()}<span></span></button></div>
   <div class="dktop"><span class="dkmsg"></span>${dkCanTurn()?`<button data-act="deskTurn" aria-label="Turn sideways">${icon("turn")}</button>`:""}<button data-act="deskExit" aria-label="Leave desk mode">✕</button></div><p class="dkhint" role="status"></p><div class="dkdim"></div>`;
  document.body.appendChild(el);document.body.classList.add("desk");document.getElementById("main").innerHTML="";document.querySelector(".app").inert=true;
  DK.ro=new ResizeObserver(()=>deskDial(dkEl("canvas"),C));DK.ro.observe(dkEl(".dkdial"));
  if(!reduce)DK.sec=[...document.querySelectorAll("#desk .dkh.s")].map(h=>{const o=h.classList.contains("sh")?"translate(.7%,1.1%) ":"";return h.animate([{transform:o+"rotate(0deg)"},{transform:o+"rotate(360deg)"}],{duration:6e4,iterations:Infinity})});
  DK.min=-1;deskTick();DK.iv=setInterval(deskTick,1000);deskAwake();deskFull()}
/* back = come straight back once the passcode is in */
function closeDesk(back){if(!deskOn)return;deskOn=false;DK.back=!!back;if(!back)try{fsStop()}catch(e){}clearInterval(DK.iv);DK.ro.disconnect();(DK.sec||[]).forEach(a=>a.cancel());DK.sec=null;
  document.getElementById("desk").remove();document.body.classList.remove("desk");document.querySelector(".app").inert=false;
  if(DK.wl){DK.wl.release().catch(()=>{});DK.wl=null}
  if(document.fullscreenElement&&!back){try{screen.orientation.unlock()}catch(e){}document.exitFullscreen().catch(()=>{})}
  render();if(rlOpen)scrollTo(0,DK.y||0)}
function deskTick(){if(!deskOn)return;const d=new Date(),h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
  const turn=(k,a)=>document.querySelectorAll("#desk .dkh."+k).forEach(e=>e.style.transform=(e.classList.contains("sh")?(k==="h"?"translate(.4%,.7%) ":"translate(.55%,.9%) "):"")+`rotate(${a}deg)`);
  turn("m",(m*6+s*.1).toFixed(1));turn("h",(h%12*30+m*.5).toFixed(1));
  if(!DK.sec)turn("s",s*6);
  if(DK.min!==m){DK.min=m;(DK.sec||[]).forEach(a=>a.currentTime=Date.now()%6e4);
    /* a few pixels over every minute, so nothing burns into an OLED screen */
    dkEl(".dkwrap").style.transform=`translate(${[0,3,5,3,0,-3,-5,-3][m%8]}px,${[-3,-1,1,3,3,1,-1,-3][(m>>1)%8]}px)`;
    const P=d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}).match(/^(.*?\d)\s*(\D*)$/);dkSet(dkEl(".dktime"),P?esc(P[1])+(P[2].trim()?`<i>${esc(P[2].trim())}</i>`:""):"");
    dkEl(".dkdate").textContent=d.toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}
  document.getElementById("desk").classList.toggle("night",(h>=22||h<Math.max(5,dayStartH()))&&Date.now()-DK.touch>2e4);deskPaint()}
function deskPaint(){dkSet(dkEl(".dknext"),deskNextHTML());
  const T=deskTimer(),w=S.water[today()]||0,g=+S.waterGoal||8,unread=chatOff()||myLock()?0:chatUnread(),box=dkEl(".dktimer");
  dkSet(box.querySelector("small"),esc(T.n));const c=box.querySelector("b");if(c.textContent!==T.t)c.textContent=T.t;dkSet(dkEl(".dkb"),T.b);box.classList.toggle("off",!!T.off);
  const f=dkEl(".dkring .f");f.style.strokeDashoffset=(100-(T.p||0)*100).toFixed(2);f.style.opacity=T.on&&T.p>0?1:0;
  dkEl(".dkgw").style.transform=`translateY(${deskGlassY(w,g)}px)`;dkSet(dkEl(".dkglass span"),`<b>${w}</b> of ${g}`);dkEl(".dkglass").setAttribute("aria-label",`Log a glass of water, ${w} of ${g} today`);
  dkSet(dkEl(".dkmsg"),unread?`💬 ${unread} new`:"");try{impPop()}catch(e){}}

/* ---------- the stage: a look's opening screen, fixed behind the page ----------
   Today gets the whole screen, other tabs a band with the big word. It never moves; scrolling fades it out while the cards slide up
   over it, so nothing has to follow your finger. It sits outside #main, so a redraw of the page leaves it alone. */
const lwEl=document.createElement("div");lwEl.id="lwStage";lwEl.hidden=true;document.querySelector(".top").before(lwEl);
/* chat and Krishna fill the screen by themselves */
const lwBare=()=>!me||!rlOpen||loading&&!db||denied||!!peek||tab==="chat"||tab==="coach";
function lwPaint(){const on=me?lwOn():false,H=document.documentElement;document.body.classList.toggle("lw",on);if(!on){lwEl.hidden=lwSc.hidden=true;delete H.dataset.lw;lwDrop();lwBack();H.style.removeProperty("--lwh");return}
  const k=lwKey(),glass=k==="glass",bare=lwBare(),big=tab==="today",scene=big&&!bare&&!glass;lwFont(k);H.dataset.lw=k;lwBack(k);lwSc.hidden=!scene;if(LWS.K)LWS.K.play=scene;if(glass&&LWS.key)lwDrop();LWG.place=lyPlaceOf(tab);lwEl.hidden=bare||scene;document.body.classList.toggle("lwtoday",big&&!bare);
  if(bare){LWG.text="";LWG.slabs=[];LWG.spot={x:0,y:0,w:0,h:0};H.style.setProperty("--lwh","0px");lwWord();return}
  if(scene){lwPlace();lwShow(k);return}
  const [w,cap]=big?[String(lwDay.left),""]:lwBig();LWG.text=w;
  const h=`<div class="lw-spot"><span class="lw-t">${esc(w)}</span></div><div class="lw-lead">${big?lwTodayHTML():cap?`<p class="lw-cap">${esc(cap)}</p>`:""}</div>`;
  if(lwEl._h!==h){lwEl._h=h;lwEl.innerHTML=h}lwEl.className=(big?"lw-big":"")+(glass&&GLX.gl?"":" lw-flat");lwPlace()}
/* where everything landed: the space above it, the word's box, the slabs. Then the page starts under it. */
function lwPlace(){const E=lwSc.hidden?lwEl:lwSc;if(E.hidden)return;const head=[...lwEl.parentElement.children].filter(e=>e!==lwEl&&e!==lwSc&&e.id!=="main"&&getComputedStyle(e).position!=="fixed").reduce((a,e)=>Math.max(a,e.getBoundingClientRect().height?e.getBoundingClientRect().bottom+scrollY:0),0);
  lwEl.style.setProperty("--top",Math.round(head)+"px");
  if(E===lwSc)lwFit(head);else if(lwEl.classList.contains("lw-flat"))lwFitWord();else lwSlabs();
  document.documentElement.style.setProperty("--lwh",Math.max(0,Math.round(E.offsetHeight-head-(tab==="today"?26:0)))+"px");lwFade()}
/* the word as big as its box allows, in whatever typeface the look has */
function lwFitWord(){const t=lwEl.querySelector(".lw-t"),b=t?.parentElement;if(!b)return;t.style.fontSize="100px";const w=document.createRange();w.selectNodeContents(t);t.style.fontSize=Math.max(30,Math.min(b.clientHeight*.92,100*b.clientWidth*.94/w.getBoundingClientRect().width))+"px"}
function lwSlabs(){if(lwKey()!=="glass")return;const box=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]},[x,y,w,h]=box(lwEl.querySelector(".lw-spot"));LWG.spot={x,y,w,h};
  LWG.slabs=[...lwEl.querySelectorAll(".lw-rows .q-row,.lw-go button")].map(box);lwWord()}
function lwFade(){const h=tab==="today"?innerHeight*.42:130,v=lwEl.hidden&&lwSc.hidden?0:Math.max(0,Math.min(1,1-(scrollY-12)/h));if(v===LWG.v)return;LWG.v=v;for(const e of [lwEl,lwSc]){e.style.opacity=v;e.classList.toggle("gone",v<.35)}if(LWS.K)LWS.K.play=!lwSc.hidden&&v>.02;if(!GLX.raf)GLX.resize?.()}
addEventListener("scroll",lwFade,{passive:true});
let lwRz;addEventListener("resize",()=>{clearTimeout(lwRz);lwRz=setTimeout(lwPlace,120)});
/* the running clock on the stage */
setInterval(()=>{if(!S.timer||!me||!lwOn())return;if(!lwSc.hidden){lwSync();return}if(lwEl.hidden)return;const e=lwEl.querySelector("[data-lwt]");if(e)e.textContent=focusClock(elapsed());else if(tab==="study"){const w=lwEl.querySelector(".lw-t");LWG.text=focusClock(elapsed());if(w)w.textContent=LWG.text;if(lwKey()==="glass")lwWord()}},1000);
/* press and hold anywhere on the stage and the ball comes to your finger */
{const at=e=>{LWG.ptr={x:e.clientX,y:e.clientY}},off=()=>{LWG.ptr=null};
 lwEl.addEventListener("pointerdown",e=>{if(!e.target.closest("button"))at(e)});addEventListener("pointermove",e=>{if(LWG.ptr)at(e)},{passive:true});for(const n of ["pointerup","pointercancel"])addEventListener(n,off)}

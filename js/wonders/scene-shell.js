/* The full-screen window every wonder opens in: title, close button, a hint, and the loop that calls draw(seconds, step).
   While it's open the app underneath isn't drawn at all, so the scene gets the whole graphics chip.
   make(K, el) loads the scene and returns {draw(t, dt), close(), resize()}. */
let wdNow=null;
function wonderOpen({id,label,html,make}){
  if(wdNow||!me)return;const back=document.activeElement,el=document.createElement("div");el.className="wonder";el.id=id;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",label);
  el.innerHTML=`<canvas aria-hidden="true"></canvas><button class="wd-x" data-wd="close" aria-label="Close">✕</button>${html}`;document.body.appendChild(el);
  const root=document.documentElement,cv=el.querySelector("canvas"),K=wgKit(cv);let raf=0,A=null,last=0,t=0;
  const close=()=>{if(wdNow!==W)return;wdNow=null;cancelAnimationFrame(raf);removeEventListener("resize",size);removeEventListener("keydown",key,true);try{A&&A.close&&A.close()}catch(e){}if(K)K.free();el.remove();root.classList.remove("wd-on");try{back&&back.focus&&back.focus({preventScroll:true})}catch(e){}};
  const W=wdNow={el,close,id,get scene(){return A}};
  const size=()=>{if(!K)return;K.size();A&&A.resize&&A.resize()};
  /* the app's own single-key shortcuts stay off while a wonder is open */
  const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();if(!(A&&A.back&&A.back()))close();return}
    if(e.key==="Tab"){const f=[...el.querySelectorAll("button,input,label[tabindex]")].filter(x=>!x.disabled&&x.getClientRects().length);if(f.length){const i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}return}
    if(!e.target.closest||!e.target.closest(".wonder input"))e.stopPropagation();A&&A.key&&A.key(e)};
  addEventListener("keydown",key,true);addEventListener("resize",size);el.querySelector("[data-wd=close]").onclick=close;root.classList.add("wd-on");el.querySelector("[data-wd=close]").focus({preventScroll:true});
  const sorry=()=>{const p=document.createElement("p");p.className="wd-sorry";p.textContent="This browser can't draw this one. Try the latest Chrome, Edge or Safari.";el.appendChild(p)};
  if(!K){sorry();return W}
  cv.addEventListener("webglcontextlost",e=>{if(K.dead)return;e.preventDefault();close();toast("The graphics chip restarted. Open it again.")});
  K.size();
  const frame=now=>{raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}const ms=last?now-last:16;last=now;const dt=Math.min(.05,ms/1000);t+=dt;A.draw(t,dt);K.pace(ms)};
  (async()=>{try{A=await make(K,el);if(!A||wdNow!==W){if(wdNow===W)sorry();return}size();A.draw(0,0);el.classList.add("on");raf=requestAnimationFrame(frame)}
    catch(e){console.warn("wonder",e);if(wdNow===W)sorry()}})();
  return W}

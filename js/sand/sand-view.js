/* Day in sand: the full-screen window. It opens with the whole day pouring through in a few seconds, then keeps falling live. */
let sandOn=null;
function sandOpen(){
  if(sandOn||!me)return;const back=document.activeElement,root=document.documentElement,el=document.createElement("div");
  el.id="sand";el.className="hg";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Your day in sand");el.innerHTML=sandHtml();document.body.appendChild(el);root.classList.add("hg-on");
  const cv=el.querySelector("canvas"),bar=el.querySelector("#hgAt"),tip=el.querySelector("#hgTip"),side=el.querySelector(".hg-side");
  let K=null,D=sandDay(S),raf=0,last=0,t=0,made=Date.now(),said=0,late=0,q=1,pos=reduce?1:0,goal="pour",tipT=0; /* pos: 0 = start of the day, 1 = now */
  const gone=()=>D.now-D.from,shown=()=>gone()*pos;
  const size=()=>{if(!K)return;const w=innerWidth,h=innerHeight,wide=w>=820;if(wide)K.size(Math.min(400,w*.32),0,w-Math.min(400,w*.32),h-40,q);else K.size(0,8,w,Math.max(240,side.offsetTop-12),q)};
  const say=()=>{sandSay(el,D,shown(),pos>=1);bar.value=Math.round(pos*1000)};
  const draw=()=>K.draw(D,shown()/D.span,1,t);
  const close=()=>{if(sandOn!==W)return;sandOn=null;cancelAnimationFrame(raf);removeEventListener("resize",size);removeEventListener("keydown",key,true);if(K)K.free();el.remove();root.classList.remove("hg-on");try{back&&back.focus&&back.focus({preventScroll:true})}catch(e){}};
  const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==="Tab"){const f=[...el.querySelectorAll("button,input")],i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}e.stopPropagation()};
  const frame=now=>{raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}const ms=last?now-last:16;last=now;t+=Math.min(.05,ms/1000);
    if(Date.now()-made>2e4){made=Date.now();D=sandDay(S);say();size()}
    if(goal==="pour"){const s=Math.min(.05,ms/1000)/5.5;pos=Math.min(1,pos+s*(pos>.86?.35+4.6*(1-pos):1));if(pos>=1)goal="";said=0}
    if(!said){said=1;say()}draw();
    /* give up a little sharpness if this device can't keep up */
    if(ms>26&&ms<200){if(++late>45&&q>.55){late=0;q*=.82;size()}}else late=Math.max(0,late-.5)};
  const W=sandOn={el,close,set:(p,at)=>{pos=p;goal="";if(at!=null)t=at;say();if(K)draw()},get ready(){return !!K},get day(){return D}};
  bar.oninput=()=>{goal="";pos=bar.value/1000;tip.innerHTML="";said=0};
  el.onclick=e=>{const b=e.target.closest("[data-hg]");if(!b){if(e.target===cv&&K){const r=K.pick(D,shown()/D.span,e.clientX,e.clientY);draw();tip.innerHTML=sandTipTxt(D,r);clearTimeout(tipT);tipT=setTimeout(()=>tip.innerHTML="",6e3)}return}
    if(b.dataset.hg==="close")close();else if(b.dataset.hg==="now"){pos=1;goal="";said=0}else{pos=0;goal="pour"}};
  addEventListener("keydown",key,true);addEventListener("resize",size);el.querySelector("[data-hg=close]").focus({preventScroll:true});say();
  const sorry=()=>{el.classList.add("hg-flat");pos=1;say()};
  cv.addEventListener("webglcontextlost",e=>{if(sandOn!==W)return;e.preventDefault();close();toast("The graphics chip restarted. Open it again.")});
  sandScene(cv).then(k=>{if(sandOn!==W){k&&k.free();return}if(!k)return sorry();K=k;size();draw();el.classList.add("on");raf=requestAnimationFrame(frame)}).catch(e=>{console.warn("sand",e);if(sandOn===W)sorry()});
}
/* the way in, on the Time tab */
const sandCard=()=>peek?"":`<section class="card wide hg-card"><button data-act="sand"><img src="img/sand/still.webp" alt="" loading="lazy"><span><b>Your day in sand</b><small>${fmtDur(dayBegin(addDays(today(),1))-Date.now())} left today. See where the rest went.</small></span></button></section>`;

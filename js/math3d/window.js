/* See the math: the full-screen window. Type at the top, the shape in the middle, Spin / Stretch / Slice at the bottom. */
let m3Now1=null;
function m3Open(){
  if(m3Now1||!me)return;const back=document.activeElement,el=document.createElement("div");el.id="m3";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","See the math");
  el.innerHTML=`<canvas aria-label="3D shape. Drag to spin, pinch or scroll to zoom"></canvas><div class="m3-tips">${["x","y","z"].map((k,i)=>`<button data-i="${i}" class="m3-${k}" tabindex="-1">${k}</button>`).join("")}</div>
  <div class="m3-top"><div class="row"><input id="m3In" aria-label="Equation" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="z = x² − y²"><button class="m3-close" aria-label="Close">✕</button></div>
   <div class="m3-keys" hidden>${M3_KEYS.map(k=>`<button data-k="${k}">${k}</button>`).join("")}</div><p class="m3-err" role="status" hidden></p><div class="m3-ex">${M3_EXAMPLES.map((e,i)=>`<button data-ex="${i}">${e[0]}</button>`).join("")}</div></div>
  <div class="m3-low"><div class="m3-letters"></div><div class="m3-opts"></div><div class="m3-modes" role="tablist">${["Spin","Stretch","Slice"].map(m=>`<button role="tab" data-mode="${m}">${m}</button>`).join("")}</div></div>`;
  document.body.appendChild(el);document.documentElement.classList.add("m3-on");
  const $=q=>el.querySelector(q),cv=$("canvas"),inp=$("#m3In"),err=$(".m3-err"),K=m3Kit(cv);let raf=0,last=0,mode="Spin",vals={},s=null,late=0;
  const close=()=>{if(!m3Now1)return;m3Now1=null;cancelAnimationFrame(raf);clearTimeout(late);removeEventListener("resize",size);removeEventListener("keydown",key,true);if(K)K.free();el.remove();document.documentElement.classList.remove("m3-on");try{back.focus({preventScroll:true})}catch(e){}};
  const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close();return}
    if(e.key==="Tab"){const f=[...el.querySelectorAll("button,input")].filter(b=>b.getClientRects().length),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();return}
    if(!el.contains(e.target))e.stopPropagation();if(e.key==="Enter"&&e.target===inp)inp.blur()};
  /* the app's own one-key shortcuts stay off in here */
  el.addEventListener("keydown",e=>e.stopPropagation());
  addEventListener("keydown",key,true);$(".m3-close").onclick=close;m3Now1={close,el};
  const say=t=>{err.textContent=t;err.hidden=!t};
  if(!K){say("This browser can't draw 3D. Try the latest Chrome, Edge or Safari.");return}
  s=m3Now1.s=m3Scene(K);cv.addEventListener("webglcontextlost",e=>{if(!m3Now1)return;e.preventDefault();close();toast("The graphics chip restarted. Open it again.")});
  const size=()=>{const d=Math.min(2,devicePixelRatio||1),h=innerHeight,a=$(".m3-top").getBoundingClientRect().bottom,b=$(".m3-low").getBoundingClientRect().top;cv.width=innerWidth*d;cv.height=h*d;s.free={x:0,y:a/h,w:1,h:Math.max(.25,(b-a)/h)};s.touch()};
  const build=rough=>{try{s.build(rough);say("");return true}catch(e){say(e.message);return false}};
  const opts=()=>{$(".m3-opts").innerHTML=m3Options(s,mode);el.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-selected",b.dataset.mode===mode));el.classList.toggle("m3-pull",mode==="Stretch");size()};
  const letters=()=>{$(".m3-letters").innerHTML=s.eq.letters.map((k,i)=>`<label><b>${k}</b><input type="range" min="-5" max="5" step="0.05" value="${s.p[i]}" data-p="${i}"><output>${m3Num(s.p[i])}</output></label>`).join("")};
  const read=(spin="")=>{let eq;try{eq=m3Read(inp.value)}catch(e){say(e.message);return}
    const old=s.eq&&{...s};s.eq=eq;s.p=eq.letters.map(k=>vals[k]??1);s.spin=eq.kind==="flat"?spin:"";s.R=0;s.S=[1,1,1];if(s.cut)s.cut.t=.5;if(!build(false)&&old){Object.assign(s,{eq:old.eq,p:old.p,spin:old.spin});return}
    s.pop();lsSet(".m3",[inp.value,s.spin]);letters();opts()};
  inp.addEventListener("input",()=>{clearTimeout(late);late=setTimeout(read,350)});
  inp.addEventListener("focus",()=>{$(".m3-keys").hidden=false;$(".m3-ex").hidden=true;size()});inp.addEventListener("blur",()=>{$(".m3-keys").hidden=true;$(".m3-ex").hidden=false;size()});
  $(".m3-keys").addEventListener("pointerdown",e=>{e.preventDefault();const k=e.target.dataset.k;if(k){inp.setRangeText(k,inp.selectionStart,inp.selectionEnd,"end");inp.dispatchEvent(new Event("input"))}});
  $(".m3-ex").onclick=e=>{const x=M3_EXAMPLES[e.target.dataset.ex];if(x){inp.value=x[1];vals={};read(x[2]||"")}};
  $(".m3-letters").addEventListener("input",e=>{const i=+e.target.dataset.p;s.p[i]=vals[s.eq.letters[i]]=+e.target.value;e.target.nextElementSibling.textContent=m3Num(s.p[i]);build(true)});$(".m3-letters").addEventListener("change",()=>build(false));
  $(".m3-low").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.mode){mode=d.mode;s.cut=mode==="Slice"?s.cut||{ax:2,t:.5,flip:false}:null;s.auto=false}
    else if(d.spin!==undefined){s.spin=d.spin;s.R=0;if(build(false))s.pop()}
    else if(d.zoom){const was=s.R;s.R=+(s.view*(d.zoom>0?1.5:1/1.5)).toPrecision(2);if(!build(false)){s.R=was;const m=err.textContent;build(false);say(m)}}
    else if(d.ax){s.cut.ax=+d.ax;s.cut.t=.5}else if(d.flip)s.cut.flip=!s.cut.flip;else if(d.reset)s.S=[1,1,1];
    s.touch();opts()});
  $(".m3-opts").addEventListener("input",e=>{if(e.target.dataset.cut){s.cut.t=e.target.value/1000;s.touch();$(".m3-at").textContent=m3At(s)}});
  m3Hands(el,cv,s,()=>{const n=$(".m3-now");if(n)n.innerHTML=m3Eq(s)});addEventListener("resize",size);
  const frame=t=>{raf=requestAnimationFrame(frame);if(document.hidden){last=0;return}const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;if(s.step(dt))m3Tips(el,s,mode)};
  const was=lsGet(".m3",null)||M3_EXAMPLES[0].slice(1);inp.value=was[0];read(was[1]||"");if(!s.eq){inp.value=M3_EXAMPLES[0][1];read()}opts();$(".m3-close").focus({preventScroll:true});raf=requestAnimationFrame(frame)}

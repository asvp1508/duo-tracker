/* ---------- one second a day: the full-screen black screen that the camera, the clips and the movie share ----------
   It sits under an incoming call and the passcode. mvOpen closes whatever was open; anything a screen starts goes in
   MV.off, so closing it always switches the camera, sound and timers off. */
const MV={el:null,off:[],esc:null};
function mvOpen(name,label,html,on){
  mvClose();const el=document.createElement("div");el.id="mv";el.className="mv mv-"+name;el.tabIndex=-1;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",label);
  el.innerHTML=html+`<button type="button" class="mv-x" data-mv="close" aria-label="Close">✕</button>`;
  el.addEventListener("click",e=>{const b=e.target.closest("[data-mv]");if(!b||b.disabled)return;const k=b.dataset.mv;if(k==="close")mvClose();else if(on[k])on[k](b)});
  MV.el=el;MV.from=document.activeElement;document.body.appendChild(el);document.documentElement.classList.add("gx-on");busyTill=Infinity;el.focus({preventScroll:true});return el}
function mvClose(){if(!MV.el)return;const L=MV.off,el=MV.el,from=MV.from;MV.el=null;MV.off=[];L.forEach(f=>{try{f()}catch(e){}});
  el.remove();document.documentElement.classList.remove("gx-on");busyTill=0;if(from&&from.isConnected)from.focus({preventScroll:true})}
const mvQ=s=>MV.el&&MV.el.querySelector(s);
const mvSay=t=>{const m=mvQ(".mv-msg");if(m)m.textContent=t};
document.addEventListener("keydown",e=>{if(!MV.el||document.getElementById("vcall"))return;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();mvClose()}
  else if(e.key==="Tab"){const L=[...MV.el.querySelectorAll("button,a[href],input")].filter(x=>!x.disabled&&x.offsetParent);if(!L.length)return;const i=L.indexOf(document.activeElement);
    if(e.shiftKey?i<=0:i===L.length-1){e.preventDefault();L[e.shiftKey?L.length-1:0].focus()}}
  else if(!e.ctrlKey&&!e.metaKey)e.stopPropagation()},true);
/* a clip playing on a loop, with sound when the browser lets it */
async function mvLoop(v,blob){const u=URL.createObjectURL(blob);MV.off.push(()=>{v.pause();v.removeAttribute("src");URL.revokeObjectURL(u)});
  v.loop=true;v.src=u;v.muted=false;try{await v.play()}catch(e){v.muted=true;v.play().catch(()=>{})}}

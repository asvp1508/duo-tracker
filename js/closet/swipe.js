/* ---------- digital closet: swiping through outfits ----------
   Left is next, right is wear it. Only a sideways drag counts, so the page still scrolls with your thumb on a card. */
const CLS={el:null,x:0,y:0,dx:0,on:false,id:0,t:0,fly:false};
const clBusyDrag=()=>CLS.on||CLS.fly;
function clMove(dx){const el=CLS.el;if(!el)return;el.style.transform=`translate3d(${dx}px,${Math.abs(dx)*.04}px,0) rotate(${dx*.045}deg)`;
  const w=el.querySelector(".clyes"),n=el.querySelector(".clno");if(w)w.style.opacity=Math.max(0,Math.min(1,(dx-24)/80));if(n)n.style.opacity=Math.max(0,Math.min(1,(-dx-24)/80))}
function clThrow(dir){if(CLS.fly)return;const el=document.querySelector(".clcard.top"),done=()=>{CLS.fly=false;CLS.el=null;ACT[dir>0?"clWear":"clNext"]()};if(!el||reduce)return done();
  CLS.fly=true;CLS.el=el;el.style.transition="transform .24s ease-in";requestAnimationFrame(()=>clMove(dir*(innerWidth*.6+300)));setTimeout(done,210)}
document.addEventListener("pointerdown",e=>{const el=e.target.closest&&e.target.closest(".clcard.top");if(!el||CLS.fly||(e.button||0)>0)return;Object.assign(CLS,{el,x:e.clientX,y:e.clientY,dx:0,on:false,id:e.pointerId,t:e.timeStamp})});
document.addEventListener("pointermove",e=>{if(!CLS.el||CLS.fly||e.pointerId!==CLS.id)return;const dx=e.clientX-CLS.x;
  if(!CLS.on){if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(e.clientY-CLS.y)*1.2)return;CLS.on=true;CLS.el.style.transition="none";try{CLS.el.setPointerCapture(e.pointerId)}catch(x){}}
  CLS.dx=dx;clMove(dx)});
function clUp(e){if(!CLS.el||CLS.fly||e.pointerId!==CLS.id)return;const el=CLS.el,on=CLS.on,dx=CLS.dx,v=dx/Math.max(1,e.timeStamp-CLS.t);CLS.on=false;if(!on){CLS.el=null;return}
  if(e.type==="pointerup"&&(Math.abs(dx)>105||(Math.abs(dx)>40&&Math.abs(v)>.55)))return clThrow(dx>0?1:-1);
  el.style.transition="transform .28s cubic-bezier(.2,1.3,.4,1)";clMove(0);CLS.el=null}
document.addEventListener("pointerup",clUp);document.addEventListener("pointercancel",clUp);
addEventListener("keydown",e=>{if(tab!=="closet"||peek||!rlOpen||e.ctrlKey||e.metaKey||e.altKey||document.querySelector(".sheet")||!document.querySelector(".clcard.top"))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
  if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();clThrow(e.key==="ArrowRight"?1:-1)}});

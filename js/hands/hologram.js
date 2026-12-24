/* Control Duo: a panel you've pinched floats as a copy above the page (the page redraws itself a lot, so moving the real one wouldn't
   last). Pull your hand toward you or stretch with two hands to zoom. Let go and it hangs there; drop it back home, swipe, click or press Esc to put it back. */
let HGF=null;
const hgClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function hgLiftAt(x,y){
  if(HGF){const r=HGF.el.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return true;hgPutBack()}
  const hit=document.elementFromPoint(x,y),card=hit&&hit.closest("#main .card");if(!card)return false;
  const r=card.getBoundingClientRect(),el=card.cloneNode(true),from=card.querySelectorAll("canvas"),W=innerWidth,H=innerHeight;
  el.querySelectorAll("canvas").forEach((c,i)=>{try{c.getContext("2d").drawImage(from[i],0,0)}catch(e){}});
  el.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));el.removeAttribute("id");el.inert=true;el.setAttribute("aria-hidden","true");el.classList.add("hgfloat");
  const top=Math.max(8,r.top),h=Math.min(r.height,H*.8);Object.assign(el.style,{left:r.left+"px",top:top+"px",width:r.width+"px",height:h+"px"});
  document.body.appendChild(el);card.classList.add("hggone");
  HGF={el,card,tab,x:0,y:0,k:1,cx:r.left+r.width/2,cy:top+h/2,hands:new Map(),max:Math.max(1,Math.min(2.6,W*.96/r.width))};hgFloatDraw();return true}
const hgFloatDraw=()=>{const f=HGF;f.el.style.transform=`translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) scale(${f.k.toFixed(3)})`};
/* (re)start measuring from where the hands are now, whenever a hand joins or leaves */
function hgFloatBase(){const f=HGF,L=[...f.hands.values()];f.from={x:f.x,y:f.y,k:f.k,...hgMid(L)}}
const hgMid=L=>({mx:L.reduce((a,p)=>a+p.x,0)/L.length,my:L.reduce((a,p)=>a+p.y,0)/L.length,s:L[0].s,d:L.length>1?Math.max(30,Math.hypot(L[0].x-L[1].x,L[0].y-L[1].y)):0});
function hgFloatHand(id,p){
  const f=HGF;if(!f)return;const joined=!f.hands.has(id);f.hands.set(id,p);if(joined){hgFloatBase();return}
  const m=hgMid([...f.hands.values()]),b=f.from;let z=1;
  if(m.d)z=m.d/b.d;else{const g=Math.log(m.s/b.s),dead=.14;z=Math.abs(g)<dead?1:Math.exp((g-Math.sign(g)*dead)*1.4)}
  f.k=hgClamp(b.k*z,.5,f.max);const r=f.k/b.k;
  /* the spot you're holding stays under your fingers while it grows */
  f.x=m.mx-f.cx-(b.mx-f.cx-b.x)*r;f.y=m.my-f.cy-(b.my-f.cy-b.y)*r;hgFloatDraw()}
function hgFloatDrop(id){
  const f=HGF;if(!f||!f.hands.delete(id))return;if(f.hands.size){hgFloatBase();return}
  const X=f.cx+f.x,Y=f.cy+f.y;if((Math.hypot(f.x,f.y)<60&&Math.abs(f.k-1)<.15)||X<0||Y<0||X>innerWidth||Y>innerHeight)hgPutBack()}
function hgPutBack(){const f=HGF;if(!f)return;HGF=null;f.card.classList.remove("hggone");document.querySelectorAll(".hggone").forEach(c=>c.classList.remove("hggone"));
  f.el.classList.add("home");f.el.style.transform="none";setTimeout(()=>f.el.remove(),reduce?0:230)}

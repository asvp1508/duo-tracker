/* Control Duo: what each move does in the app. Anything 3D can be turned by hand: give its full-screen element
   el.hgSpin={turn(dx,dy),zoom(k)} (dx and dy like a mouse drag in pixels), as the year galaxy does. */
const hgGrabs=new Map();
const hc3D=()=>{const L=[...document.body.children].filter(e=>e.hgSpin);return L.length?L[L.length-1].hgSpin:null};
const hgFree=()=>!!me&&rlOpen&&!peek&&!document.querySelector(".sheet,#wrap,#tourov,#srch");
const hgTyping=()=>{const a=document.activeElement;return !!a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable)};
/* the middle three quarters of the camera's view covers the whole screen, so you can reach the corners */
const hgPx=(p,as)=>({x:((p.x/as-.5)*1.34+.5)*innerWidth,y:((p.y-.5)*1.34+.5)*innerHeight});
function hgSwipe(dir){
  if(hc3D()||document.getElementById("focus")||hgTyping())return;hgPutBack();
  const L=[...document.querySelectorAll("#tabs [data-tab]")].filter(b=>b.getClientRects().length).map(b=>b.dataset.tab),T=[...new Set(L)];if(T.length<2)return;
  const i=T.indexOf(tab),k=T[i<0?0:(i-dir+T.length)%T.length];goTo(k);hgSay((TABS.find(t=>t[0]===k)||[k,k])[1])}
function hgPalm(){if(hc3D())return;if(S.timer){pauseTimer();hgSay("Timer paused")}else if(S.paused){resumeTimer();hgSay("Timer running")}}
function hgDrag(id,p){
  const g=hgGrabs.get(id);if(!g)return;const d=hc3D();if(!g.spin){hgFloatHand(id,p);return}if(!d)return;
  const o=[...hgGrabs.values()].find(x=>x!==g&&x.spin),was={...g.p};g.p=p;
  if(o){const a=Math.hypot(was.x-o.p.x,was.y-o.p.y),b=Math.hypot(p.x-o.p.x,p.y-o.p.y);if(a>30)d.zoom(b/a);return}
  d.turn(p.x-was.x,p.y-was.y);const z=p.s/was.s;if(Math.abs(z-1)>.004)d.zoom(hgClamp(z,.9,1.1))}
function hgMove(name,e,as){
  if(name==="drop"){const g=hgGrabs.get(e.id);hgGrabs.delete(e.id);if(g&&!g.spin)hgFloatDrop(e.id);return}
  if(!hgFree())return;
  if(name==="grab"){const p={...hgPx(e,as),s:e.s},spin=!!hc3D();if(spin||hgLiftAt(p.x,p.y)){hgGrabs.set(e.id,{p,spin});if(!spin)hgFloatHand(e.id,p)}}
  else if(name==="drag")hgDrag(e.id,{...hgPx(e,as),s:e.s});
  else if(name==="swipe")hgSwipe(e.dir);
  else if(name==="palm")hgPalm();
  else if(name==="roll"){const d=hc3D();if(d&&!hgGrabs.size)d.turn(e.a*260,0)}}

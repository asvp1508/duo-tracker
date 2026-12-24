/* ---------- wiring: draw in the air ---------- */
Object.assign(ACT,{
  airOpen:()=>airOpen(),airClose:()=>airClose(),airSend:()=>airSend(),airSave:()=>airSave(),
  airCol:id=>{if(AIR){AIR.c=+id;AIR.spin=false;airBar()}},
  airSpin:()=>{if(AIR){AIR.spin=!AIR.spin;airBar()}},
  airUndo:()=>{if(AIR){const A=AIR;if(!A.lines.length&&A.wiped){A.lines=A.wiped;A.wiped=null}else A.lines.pop();A.dirty=true;airBar()}},
  airWipe:()=>{const A=AIR;if(!A||!A.lines.length)return;A.wiped=A.lines;A.lines=[];A.dirty=true;airBar()},
  airPlay:()=>{if(AIR)AIR.play=0},
  airCam:()=>{if(AIR)AIR.cam?airCamStop():airCamGo()},
});
/* A drawing in chat opens in 3D instead of as a flat photo. */
{const _pv=ACT.picView;ACT.picView=(id,b)=>{const p=PIC[id];if(p&&p.st==="ok"&&p.g&&airShow(id))return;_pv(id,b)}}
{const _ch=V.chat;V.chat=()=>{const h=_ch();return airCanSend()?h.replace(/(<button class="clrbtn" data-act="chatClear")/,`<button class="clrbtn" data-act="airOpen" title="Draw in the air" aria-label="Draw in the air">${AIR_IC.pen}<span>Draw</span></button>$1`):h}}
/* Keys stay in this screen: Esc closes it, Ctrl+Z undoes, and the app's one-letter shortcuts wait. */
document.addEventListener("keydown",e=>{if(!AIR||document.getElementById("rlGate"))return;
  if(e.key==="Escape"){e.preventDefault();airClose()}else if((e.ctrlKey||e.metaKey)&&e.key==="z"){e.preventDefault();ACT.airUndo()}else if(e.key.length>1||e.key===" ")return;
  e.stopPropagation()},true);
/* Signing out closes it, and a new version of the app waits until you're done drawing. */
{const _r=render;render=function(){_r.apply(this,arguments);if(!me&&AIR)airClose()}}
{const _l=liveSafe;liveSafe=function(){return !AIR&&_l()}}

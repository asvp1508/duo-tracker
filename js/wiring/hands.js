/* ---------- wiring: Control Duo, the hand gestures (Dec 24) ---------- */
{const _s=V.settings;V.settings=()=>(peek?"":hgCard())+_s()}
Object.assign(ACT,{hgToggle:()=>HG?hgStop():hgStart(),hgOff:()=>hgStop()});
KEYS.splice(-2,0,["h","Hand control on or off",()=>ACT.hgToggle()]);
/* leaving the app switches the camera off; coming back switches it on again */
document.addEventListener("visibilitychange",()=>{const c=HG;if(!c)return;
  if(document.hidden){c.away=true;c.g.stop();visCamStop(c.st);c.st=null}
  else if(c.away)hgCamera(c).catch(e=>{if(HG===c){hgStop();toast(visCamWhy(e))}})});
/* a click or Esc puts a floating panel back */
addEventListener("pointerdown",()=>hgPutBack(),true);
addEventListener("keydown",e=>{if(e.key==="Escape")hgPutBack()},true);
/* changing tab puts it back too, and signing out turns everything off */
{const _r=render;render=function(){_r.apply(this,arguments);if(!me)hgStop();else if(HGF&&HGF.tab!==tab)hgPutBack()}}
/* a new version waits until hand control is off */
{const _l=liveSafe;liveSafe=function(){return !HG&&_l()}}

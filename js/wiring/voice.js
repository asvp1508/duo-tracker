/* ---------- wiring: talk to Duo (Dec 24) ---------- */
/* The mic button sits outside the page content, so redraws and tab switches don't touch it. */
const voBtn=document.createElement("button");
Object.assign(voBtn,{id:"voBtn",type:"button",hidden:true,innerHTML:VO_MIC,title:"Talk to Duo (V)"});voBtn.dataset.act="voOpen";voBtn.setAttribute("aria-label","Talk to Duo");document.body.appendChild(voBtn);
Object.assign(ACT,{
  voOpen:()=>voOpen(),voClose:()=>voClose(),voUndo:()=>voUndo(),voSend:()=>voSend(),
  voMic:()=>{if(!VO)return;if(VO.mic)VO.mic.stop();else voHear()},
  voKey:()=>{voClose();goTo("coach")},
});
FORMS.voType=f=>{const i=document.getElementById("voIn");if(i)i.value="";voRun(f.t)};
KEYS.splice(KEYS.findIndex(k=>k[0]==="/"),0,["v","Talk to Duo",()=>voOpen()]);
document.addEventListener("click",e=>{if(e.target.id==="voice")voClose()});
document.addEventListener("change",e=>{if(e.target.id==="voAuto")lsSet(".voAuto",e.target.checked?1:0)});
/* typing instead: let go of the mic, and don't close under you */
document.addEventListener("input",e=>{if(e.target.id!=="voIn"||!VO)return;clearTimeout(voSet.t);if(VO.mic){VO.mic.cancel();VO.mic=null;voSet({st:"idle"})}});
addEventListener("keydown",e=>{if(VO&&e.key==="Escape"){e.preventDefault();voClose()}});
/* never keep the mic on in the background */
document.addEventListener("visibilitychange",()=>{if(document.hidden&&VO&&VO.mic)voClose()});
/* locked or signed out: close it. Just opened or unlocked: start listening if that's switched on. */
{const _r=render;let was=false,who="";render=function(){if(VO&&(!rlOpen||me!==who))voClose();who=me;_r.apply(this,arguments);
  const ready=!!me&&!loading&&rlOpen&&!denied;voBtn.hidden=!ready||!!peek||tab==="chat"||tab==="coach";
  if(ready&&!was&&!document.hidden&&lsGet(".voAuto",0)&&!new URL(location.href).searchParams.get("do"))setTimeout(voOpen,300);was=ready}}

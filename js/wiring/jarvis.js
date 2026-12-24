/* ---------- wiring: Talk with Duo (Dec 24) ---------- */
Object.assign(ACT,{
  jvOpen:()=>{jvOpen();if(tab==="today")render()},jvClose:()=>jvClose(),jvSkip:()=>{lsSet(".jvDay",today());render()},jvKey:()=>{jvClose();goTo("coach")},
  jvYes:()=>jvHear("yes"),jvNo:()=>jvHear("no"),
  /* the orb: cut in while it talks, finish while it listens, wake it when it rests */
  jvOrb:()=>{const x=JV;if(!x)return;if(x.fresh)return jvStart();if(x.st==="listen"&&x.mic)return x.mic.stop();if(x.st==="think")return;x.quiet=0;
    if(x.leave){const f=x.leave;jvClose();if(f!==true)f();return}
    if(voNoSR&&!CO_.key){x.say="Talking on this browser needs your free Coach key. Typing works without it.";x.key=true;return jvPaint()}jvListen()},
});
FORMS.jvType=f=>{const i=document.getElementById("jvIn");if(i)i.value="";jvHear(f.t)};
KEYS.splice(KEYS.findIndex(k=>k[0]==="/"),0,["j","Talk with Duo out loud",()=>jvOpen()]);
document.addEventListener("change",e=>{if(e.target.id==="jvAuto")lsSet(".jvAuto",e.target.checked?1:0);
  if(e.target.id==="jvVoice"){const off=e.target.value==="off";lsSet(".jvMute",off?1:0);if(!off)lsSet(".jvVoice",e.target.value);if(JV&&!JV.leave)jvTell(off?"Okay, just words.":"Hi, I'm Duo.")}});
document.addEventListener("input",e=>{if(e.target.id==="jvIn"&&JV&&JV.st!=="think"&&!JV.leave)jvRest()});
addEventListener("keydown",e=>{if(JV&&e.key==="Escape"){e.preventDefault();jvClose()}});
document.addEventListener("visibilitychange",()=>{if(document.hidden)jvClose()});
try{speechSynthesis.addEventListener("voiceschanged",()=>{const s=document.getElementById("jvVoice");if(s&&document.activeElement!==s)s.innerHTML=jvPick()})}catch(e){}
{const _tt=topToday;topToday=()=>jvCard()+_tt()}
/* a call, the lock or signing out ends it; the first open of the day can start it */
{const _p=vcPaint;vcPaint=function(){if(vc)jvClose();return _p.apply(this,arguments)}}
{const _r=render;let was=false,who="";render=function(){if(JV&&(!rlOpen||me!==who))jvClose();who=me;_r.apply(this,arguments);
  const ready=!!me&&!loading&&rlOpen&&!denied;if(ready&&!was&&!document.hidden&&lsGet(".jvAuto",0)&&lsGet(".jvDay","")!==today()&&!new URL(location.href).searchParams.get("do"))setTimeout(()=>jvOpen(true),250);was=ready}}

/* ---------- wiring: Talk with Duo (Dec 24) ---------- */
Object.assign(ACT,{
  jvOpen:()=>{jvOpen();if(tab==="today")render()},jvClose:()=>jvClose(),krTalk:()=>{lsSet(".jvWho","krishna");jvOpen()},jvSkip:()=>{lsSet(".jvDay",today());render()},jvKey:()=>{jvClose();goTo("coach")},
  jvYes:()=>JV&&JV.live?lvTap(JV,true):jvHear("yes"),jvNo:()=>JV&&JV.live?lvTap(JV,false):jvHear("no"),
  /* the orb: cut in while it talks, finish while it listens, wake it when it rests */
  jvOrb:()=>{const x=JV;if(!x||x.ear)return;if(x.fresh)return jvStart();if(x.live){if(x.st==="say"){x.live.play.hush();x.st="listen";return jvPaint()}return jvRest()}
    if(x.st==="rest"&&!x.basic&&!x.key&&lvWanted())return lvAgain(x,"(They tapped to keep talking. Pick it back up in a few words.)");if(x.st==="listen"&&x.mic)return x.mic.stop();if(x.st==="think")return;x.quiet=0;
    if(x.leave){const f=x.leave;jvClose();if(f!==true)f();return}
    if(voNoSR&&!CO_.key){x.say="Talking on this browser needs your free Google key. Typing works without it.";x.key=true;return jvPaint()}jvListen()},
});
FORMS.jvType=f=>{const i=document.getElementById("jvIn");if(i)i.value="";jvHear(f.t)};
KEYS.splice(KEYS.findIndex(k=>k[0]==="/"),0,["j","Talk with Duo out loud",()=>jvOpen()]);
document.addEventListener("change",e=>{if(e.target.id==="jvAuto")lsSet(".jvAuto",e.target.checked?1:0);
  if(e.target.id==="jvVoice"){const kr=/^kr:(.+)/.exec(e.target.value);if(kr){krPick(kr[1]);if(JV&&!JV.leave){jvStop(JV);JV.basic=!lvWanted();JV.basic?jvTell("I am here."):lvAgain(JV,"(They just chose to talk with you, Krishna. Greet them in one short, warm line.)")}return}
    if(e.target.value!=="off")lsSet(".jvWho","duo");const lv=/^live:(.+)/.exec(e.target.value);lsSet(".jvLive",lv?1:0);if(lv){lsSet(".jvMute",0);lsSet(".jvLiveVoice",lv[1]);if(JV&&!JV.leave){jvStop(JV);JV.basic=false;lvAgain(JV,"(They just switched your voice. Say hi with it in one playful line.)")}return}const off=e.target.value==="off";if(JV)JV.basic=true;lsSet(".jvMute",off?1:0);if(!off)lsSet(".jvVoice",e.target.value);if(JV&&!JV.leave)jvTell(off?krOr("Then you will read my words.","Okay, just words."):"Hi, I'm Duo.")}});
document.addEventListener("input",e=>{if(e.target.id==="jvIn"&&JV&&JV.st!=="think"&&!JV.leave&&!JV.live)jvRest()});
addEventListener("keydown",e=>{if(JV&&e.key==="Escape"){e.preventDefault();jvClose()}});
{const _s=liveSafe;liveSafe=function(){return !JV&&_s()}}
/* a glance at another window keeps the talk going; a minute away turns the mic off but leaves the screen as it was */
{let t=0;document.addEventListener("visibilitychange",()=>{clearTimeout(t);if(!document.hidden||!JV)return;if(!JV.live)return jvRest();t=setTimeout(()=>{if(JV&&document.hidden){jvRest();JV.note="You were away, so the mic is off. Tap the orb to keep going.";jvPaint()}},LV_HIDDEN)})}
try{speechSynthesis.addEventListener("voiceschanged",()=>{const s=document.getElementById("jvVoice");if(s&&document.activeElement!==s)s.innerHTML=jvPick()})}catch(e){}
{const _tt=topToday;topToday=()=>jvCard()+_tt()}
/* a call, the lock or signing out ends it; the first open of the day can start it */
{const _p=vcPaint;vcPaint=function(){if(vc)jvClose();return _p.apply(this,arguments)}}
{const _r=render;let was=false,who="";render=function(){if(JV&&(!rlOpen||me!==who))jvClose();who=me;_r.apply(this,arguments);
  const ready=!!me&&!loading&&rlOpen&&!denied;if(ready&&!was&&!document.hidden&&lsGet(".jvAuto",0)&&lsGet(".jvDay","")!==today()&&!new URL(location.href).searchParams.get("do"))setTimeout(()=>jvOpen(true),250);was=ready}}

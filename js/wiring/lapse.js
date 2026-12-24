/* ---------- wiring: study timelapse (Dec 24) ---------- */
/* this account's clips, plus a session that was filmed but cut off before its clip was made (closed tab, crash) */
async function lpLoad(){const u=me;if(!u||!lpOK())return;try{const C=await lpMine("clips"),J=await lpMine("jobs");if(me!==u)return;LP.clips=C;
    if(J.length){const free=await lpHold();if(free){try{for(const j of J){const n=(await lpFrames(j.id)).length;if(n<LPC.min)await lpDropJob(j.id);else if(!LP.left&&me===u)LP.left={...j,n}}}finally{free()}}}
    if((C.length||LP.left)&&tab==="study"&&liveSafe())render()}catch(e){console.warn("timelapse",e)}}
{const _r=render;render=function(){if(me!==LP.who){LP.who=me;LP.clips.forEach(c=>lpForget(c.id));LP.clips=[];LP.left=null;document.getElementById("lpSheet")?.querySelector("[data-x]")?.click();lpLoad()}_r.apply(this,arguments)}}
{const _s=V.study;V.study=()=>{const h=_s(),c=lpCard(),at='<section class="card wide"><h2>What to study first';return h.includes(at)?h.replace(at,()=>c+at):h+c}}
{const _f=openFocus;openFocus=function(){_f.apply(this,arguments);lpDot()}}
{const _p=renderPill;renderPill=function(){_p.apply(this,arguments);const p=LP.on&&document.querySelector("#timerPill .pill");if(p)p.insertAdjacentHTML("afterbegin",'<i class="lprec" role="img" aria-label="Filming a timelapse" title="Filming a timelapse"></i>')}}
/* an update or a stuck sync must not reload the page mid-film */
{const _l=liveSafe;liveSafe=function(){return !LP.on&&!LP.busy&&_l()}}
Object.assign(ACT,{
  lpSet:()=>lpSetup(),lpOpen:id=>lpPlay(id),
  lpStop:()=>{if(LP.on&&confirm("Stop filming and make the clip now? Your study timer keeps going."))lpFinish()},
  lpDrop:async()=>{const j=LP.left;if(!j||!confirm("Delete the pictures from this session? They can't be brought back."))return;LP.left=null;await lpDropJob(j.id);render()},
  lpRetry:async()=>{const j=LP.left;if(!j||LP.on||LP.busy)return;const free=await lpHold();if(!free)return toast("Another Duo tab is already filming");try{await lpBuild(j)}finally{free();render()}},
});

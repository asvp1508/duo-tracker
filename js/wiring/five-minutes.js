/* ---------- wiring: just 5 minutes (Dec 24) ----------
   The card sits on Today (js/today/quest-today.js, classic-today.js) and at the top of Study. */
{const _st=V.study;V.study=()=>j5Card()+_st()}
{const _ph=phaseCheck;phaseCheck=function(){_ph();j5Tick()}}
{const _ft=focusTick;focusTick=function(){_ft();const el=document.getElementById("focus");if(el)j5Focus(el)}}
{const _rp=renderPill;renderPill=function(){_rp();j5Pill()}}
Object.assign(ACT,{
  j5Go:()=>j5Start(),
  j5Other:()=>{ui.j5=(ui.j5||0)+1;render()},
  j5Next:()=>{const j=j5On();if(!j)return;j.i=(j.i||0)+1;save();focusTick()},
  j5Keep:()=>{const j=j5On();if(!j)return;j.kept=Date.now();save();render();focusTick();toast("Nice. The clock keeps counting.")},
  j5Stop:()=>j5Stop(),
});
/* stopping a 5 minute start never asks "are you sure" (that's the deal), so it skips the lock-in question */
for(const k of ["stop","focusStop"]){const was=ACT[k];ACT[k]=(...a)=>j5On()?j5Stop():was(...a)}

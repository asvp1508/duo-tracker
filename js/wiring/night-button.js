/* ---------- wiring: Going to sleep / I'm awake (Dec 25) ---------- */
{const _lo=lowToday;lowToday=()=>snCard("today")+_lo()}
{const _sl=V.sleep;V.sleep=()=>snCard("sleep")+_sl()}
Object.assign(ACT,{
  snBed:()=>{ui.snDone="";change(()=>{S.abed=Date.now()},"Good night. Bedtime saved")},
  snWake:()=>{if(S.abed)snSave(S.abed,Date.now())},
  snCancel:()=>change(()=>{S.abed=0},"Okay, nothing saved"),
  snQ:n=>{const e=S.sleep.find(x=>x.date===ui.snDone);ui.snDone="";if(e)change(()=>{e.q=+n},"Saved");else render()},
});
{const was=ACT.editSleep;ACT.editSleep=(...a)=>{if(tab!=="sleep")goTo("sleep");was(...a);
  /* a night you're fixing survives a redraw */
  document.querySelectorAll("#sleepForm input,#sleepForm select").forEach(sdTell)}}
FORMS.snTimes=f=>{if(!S.abed)return;const bed=snBed(f.bed);
  if(!f.wake)return change(()=>{S.abed=bed},"Bedtime fixed");
  const wake=snWake(bed,f.wake);if(wake>Date.now()+6e4)return toast("That wake-up time hasn't happened yet");
  snSave(bed,wake)};

/* ---------- wiring: plan my day by voice (Dec 24) ---------- */
CO_DO.plan=(a,go)=>{const L=dpClean(a.blocks);if(!L.length)return null;const n=L.filter(b=>!b.brk).length;
  if(go){S.dayPlan={date:today(),blocks:L};if(tab!=="today")coPost.push(()=>goTo("today"))}
  return "Day plan: "+n+" thing"+(n===1?"":"s")+", "+hm(dpMin(L[0].s))+" to "+hm(dpEnd(L[L.length-1]))};
{const _tt=topToday;topToday=()=>dpCard()+_tt()}
{const _lo=lowToday;lowToday=()=>dpInvite()+_lo()}
Object.assign(ACT,{
  dpTalk:()=>voOpen(true),dpTick:id=>dpTick(id),
  dpDel:id=>change(()=>{S.dayPlan.blocks=S.dayPlan.blocks.filter(b=>b.id!==id)},"Taken off your plan"),
  dpClear:()=>change(()=>{S.dayPlan=null},"Plan cleared"),
  dpStudy:id=>{const b=dpHas()&&S.dayPlan.blocks.find(x=>x.id===id);if(b)studyStart(b.sid,b.todo)},
});
/* keep "now" right while Today is open; the typing guard still holds a redraw back while you type */
{let was="";const at=()=>dpHas()?S.dayPlan.blocks.filter(b=>nowMin()>=dpMin(b.s)&&nowMin()<dpEnd(b)).map(b=>b.id).join()+Math.floor(nowMin()/5):"";
  setInterval(()=>{const n=at();if(n===was)return;was=n;if(me&&rlOpen&&!peek&&tab==="today"&&!document.hidden&&!VO&&!document.querySelector("#focus,.sheet"))render()},2e4)}

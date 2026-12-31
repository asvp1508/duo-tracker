/* ---------- wiring: morning note, lock-in streak, meal combos, sleep debt (Dec 24) ---------- */
{const _lo=lowToday;lowToday=()=>moCard()+cbToday()+sleepWarn()+_lo()}
{const _tg=tgCard;tgCard=()=>_tg()+lkRisk()}
Object.assign(ACT,{
  moNo:()=>{lsSet(".moNo",today());render()},
  moWrite:b=>{ui.moWrite=b;render();document.querySelector("#main .mocard.open textarea")?.focus()},
  cbUse:(id,b)=>{const c=(S.combos||[]).find(x=>x.id===id);if(!c)return;const d=b.dataset.d;c.n=(c.n||0)+1;cbLog(c.items,d,"Logged "+c.name)},
  cbRep:(x,b)=>{const d=b.dataset.d,Y=cbYest(d);if(Y.length)cbLog(Y,d,"Repeated "+Y.length+" food"+(Y.length===1?"":"s"))},
  cbNew:()=>{ui.cbNew=!ui.cbNew;render()},cbDel:id=>change(()=>{S.combos=(S.combos||[]).filter(c=>c.id!==id)},"Combo deleted"),
  sdOk:()=>{lsSet(".sdOk",today());render()},
});
for(const k of ["stop","focusStop"]){const was=ACT[k];ACT[k]=(...a)=>{if(lkStay())was(...a)}}
FORMS.combo=f=>cbSave(f);
FORMS.moNote=f=>{const t=String(f.text||"").trim();if(careLong(t))return;if(!buddies[f.to]||!t)return toast("Write something first");moAdd(f.to,t,false)};
/* a morning note opens by itself at 6 AM, also in an app that was left open */
let moT=Date.now();
setInterval(()=>{if(!me||loading||!rlOpen)return;const was=moT;moT=Date.now();
  if(careAll().some(c=>c.mo&&moAt(c.mo)>was&&!moLocked(c))){if(tab==="today")render();cnPaint()}},15e3);

/* ---------- wiring: morning note, lock-in streak, meal combos, sleep debt (Dec 24) ---------- */
{const _lo=lowToday;lowToday=()=>moCard()+cbToday()+sleepWarn()+_lo()}
{const _tg=tgCard;tgCard=()=>_tg()+lkRisk()}
Object.assign(ACT,{
  moLog:()=>goTo("sleep"),moNo:()=>{lsSet(".moNo",today());render()},
  moWrite:b=>{ui.moWrite=b;render();document.querySelector("#main .mocard.open textarea")?.focus()},
  cbUse:(id,b)=>{const c=(S.combos||[]).find(x=>x.id===id);if(!c)return;const d=b.dataset.d;c.n=(c.n||0)+1;cbLog(c.items,d,"Logged "+c.name)},
  cbRep:(x,b)=>{const d=b.dataset.d,Y=cbYest(d);if(Y.length)cbLog(Y,d,"Repeated "+Y.length+" food"+(Y.length===1?"":"s"))},
  cbNew:()=>{ui.cbNew=!ui.cbNew;render()},cbDel:id=>change(()=>{S.combos=(S.combos||[]).filter(c=>c.id!==id)},"Combo deleted"),
  sdOk:()=>{lsSet(".sdOk",today());render()},
});
for(const k of ["stop","focusStop"]){const was=ACT[k];ACT[k]=(...a)=>{if(lkStay())was(...a)}}
FORMS.combo=f=>cbSave(f);
FORMS.moNote=f=>{const t=String(f.text||"").trim().slice(0,600);if(!buddies[f.to]||!t)return toast("Write something first");moAdd(f.to,t,false)};
/* logging your sleep opens a waiting morning note, and takes you to it */
{const was=FORMS.sleep;FORMS.sleep=f=>{const had=moOpenIds();was(f);const c=careIn().find(x=>x.mo&&!moLocked(x,S)&&!had.includes(x.id));if(!c)return;
  goTo("today");toast(firstName(c.from)+"'s morning note is open",true);burst(document.querySelector("#main .care"),true)}}

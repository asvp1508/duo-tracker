/* ---------- wiring ---------- */
/* Today: things to act on go above the hero, the rest below the main grid so the top stays short */
const topToday=()=>canvasHealth()+briefCard()+wrapBanner()+trBanner()+betsToday()+tgCard()+frzCard();
let lowToday=()=>cdCard()+dqCard("today")+burnToday()+(lookQuest()?"":planCard("today"));
{const _st=V.stats;V.stats=()=>{const h=_st();return peek?h:h+burnCard()}}
{const _cal=V.calendar;V.calendar=()=>{const h=_cal();return peek?h:cdCard("calendar")+h}}
Object.assign(ACT,{
  cdNew:()=>{ui.cdNew=!ui.cdNew;render()},cdDel:id=>change(()=>{S.cds=(S.cds||[]).filter(c=>c.id!==id)},"Countdown removed"),
  briefOk:()=>{lsSet(".brief",today());render()},wxAdd:()=>wxAsk(),burnOk:()=>{lsSet(".burnOk",today());render()},
  mMonth:id=>{ui.mMonth=id;render()},mDel:id=>change(()=>{S.money=(S.money||[]).filter(m=>m.id!==id)},"Deleted"),
  saveDel:id=>change(()=>{S.saves=(S.saves||[]).filter(g=>g.id!==id)},"Savings goal deleted"),
  saveAdd:(id,b)=>{const g=(S.saves||[]).find(x=>x.id===id);if(!g)return;let n=b.dataset.n;if(n==="ask"){n=prompt("How much to add? Use a minus to take some out.","");if(n===null)return}n=+n;if(!isFinite(n)||!n)return;const was=+g.saved||0;change(()=>{g.saved=Math.max(0,Math.round((was+n)*100)/100)});if(was<g.target&&was+n>=g.target)burst(b,true)},
});
Object.assign(FORMS,{
  cd:f=>{const title=String(f.title||"").trim().slice(0,60);if(!title||!f.date||f.date<today())return;ui.cdNew=false;change(()=>{S.cds=[...(S.cds||[]),{id:uid(),title,date:f.date,emoji:String(f.emoji||"").trim().slice(0,4)||"⏳",at:Date.now()}].slice(-30)},"Countdown added")},
  money:f=>{const amt=Math.round(+f.amt*100)/100;if(!(amt>0))return;change(()=>{S.money=[...(S.money||[]),{id:uid(),date:f.date&&f.date<=today()?f.date:today(),amt,in:f.dir==="in",cat:MCATS.some(c=>c[0]===f.cat)?f.cat:"other",note:String(f.note||"").trim().slice(0,60)}].slice(-3000)},(f.dir==="in"?"Added ":"Logged ")+money(amt));setTimeout(()=>document.querySelector('form[data-form="money"] input[name="amt"]')?.focus(),30)},
  budget:f=>change(()=>{S.budget=Math.max(0,Math.round(+f.b||0))},"Budget saved"),
  saveNew:f=>{const name=String(f.name||"").trim().slice(0,40),target=Math.round(+f.target||0);if(!name||!(target>0))return;change(()=>{S.saves=[...(S.saves||[]),{id:uid(),name,target,saved:0}]},"Goal added")},
});
setTimeout(()=>{try{wxLoad()}catch(e){}},2500);

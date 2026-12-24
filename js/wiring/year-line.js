/* ---------- wiring: the year in one line (Dec 24) ---------- */
{const was=rfLoad;rfLoad=()=>{was();ylLoad()}}
{const was=rfListen;rfListen=()=>{const a=was(),b=ylListen();return ()=>{a();b()}}}
setInterval(ylFlush,6e4);
{const v=V.reflect;V.reflect=()=>v()+ylCard()}
/* on Today, right under the greeting (Quest look) or on top */
{const v=V.today;V.today=()=>{const h=v(),c=peek?"":ylToday(),grid='<div class="q-grid">';return !c?h:h.includes(grid)?h.replace(grid,()=>c+grid):c+h}}
/* the passcode screen puts the book away */
{const was=rlGate;rlGate=()=>{const shut=was();if(shut)ybClose();return shut}}
Object.assign(ACT,{
  ylStep:d=>{ui.ylDay=d;render()},
  ylNo:d=>{lsSet(".ylNo",d);render()},
  ylDel:d=>{if(!confirm("Remove your line for "+niceDate(d)+"?"))return;ui.ylDraft=null;ylSet(d,"");render();toast("Line removed")},
  ybOpen:y=>{ybOpen(y);if(tab==="today")render()},
});
FORMS.yline=f=>{const d=f.d,x=ylClean(f.x);if(!ylIsDay(d)||d>today())return;if(!x)return toast("Write something first");
  const y=ylYear(d),was=ylDone(y);burst(document.querySelector(".ylform .go"));ui.ylDraft=null;ylSet(d,x);const a=document.activeElement;if(a)a.blur();render();
  if(!was&&ylDone(y)){render();ybOpen(y);toast("That's your whole year. Your book is finished.");return}
  toast(`Saved. That's ${ylPl(ylLines(y).length)} in your ${y} book.`)};
document.addEventListener("input",e=>{const d=e.target.dataset&&e.target.dataset.yl;if(!d)return;ui.ylDraft={d,x:e.target.value};
  const left=YL_MAX-e.target.value.length,m=document.getElementById("ylMark");if(m)m.textContent=left<=40?left+" characters left":ylMsg()});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing&&e.target.dataset&&e.target.dataset.yl){e.preventDefault();e.target.form.requestSubmit()}});
document.addEventListener("change",e=>{if(e.target.dataset&&"ylday" in e.target.dataset&&e.target.value){const v=e.target.value,t=today();ui.ylDay=v>t?t:v<YL_START?YL_START:v;render()}});

/* ---------- wiring: your day, 3 at a time (Dec 25) ---------- */
/* on Today, right under the greeting (Quest look) or on top */
{const v=V.today;V.today=()=>{const h=v(),c=dgCard(),grid='<div class="q-grid">';return !c?h:h.includes(grid)?h.replace(grid,()=>c+grid):c+h}}
/* the bar follows every redraw; finishing a group sets off a small burst on the card */
{let was="",n=0;const _r=render;render=function(){_r.apply(this,arguments);dgBar();
  if(!me||loading||!rlOpen||peek||tab!=="today")return;const G=dgGroups(dgList()),now=G.filter(g=>g.done).length,k=me+today();
  if(was===k&&now>n)burst(document.querySelector(".dgcard"),now===G.length);was=k;n=now}}
Object.assign(ACT,{
  dgGo:k=>dgGo(k),dgEdit:()=>dgSheet(),dgPick:i=>{ui.dgPick={d:today(),i:+i};render()},
  dgSkip:k=>change(()=>{S.dg={...dgS(),skip:{d:today(),k:[...dgSkipped(),k]}}},"Skipped for today"),
});
/* from 8 PM, once a day: a pop-up with what's still left, if pop-ups are on and Duo is open in the background */
setInterval(()=>{if(!me||loading||!rlOpen||peek||!document.hidden||!osNotifyOn()||gentle()||dgHour()<20||lsGet(".dgPop","")===today())return;
  const L=dgList().filter(r=>!r.done);lsSet(".dgPop",today());
  if(L.length)osNotify(L.length+" left today",L.slice(0,3).map(r=>r.x.n()).join(", ")+(L.length>3?" and more":""),"day")},6e4);

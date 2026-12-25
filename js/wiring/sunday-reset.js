/* ---------- wiring: Sunday reset (js/reset/) ---------- */
{const _td=V.today;V.today=()=>sunBanner()+_td()}
{const _lo=lowToday;lowToday=()=>sunWinsCard()+_lo()}
{const _to=V.todo;V.todo=()=>_to()+sunRow()}
{const _cc=coContext;coContext=function(lite){const C=_cc(lite),x=sunOf(wkOf(today()));C.sundayReset={where:"To-do tab, or Today on Sundays",winsThisWeek:x?x.wins.map(w=>w.t+(w.d?" (done)":"")):[]};return C}}
/* The walkthrough follows every redraw (undo, a sync), but never pulls a box or an open day list from under you,
   and it goes away behind the passcode screen, then comes back where you were. */
{const _r=render;render=function(){_r.apply(this,arguments);if(!SUNR)return;if(!me)return sunClose();if(!rlOpen)return sunGone();
  const a=document.activeElement;if(!(a&&a.closest("#sunr")&&a.matches("input,select")))sunDraw()}}
Object.assign(ACT,{
  sunOpen:()=>sunOpen(),sunX:()=>{sunClose();render()},sunGo:d=>sunGo(+d),sunNo:()=>{lsSet(".sunNo",today());render()},
  sunDone:id=>sunDo("c",1,()=>{const x=find("todos",id);if(x&&!x.done){x.done=true;x.doneOn=today();x.doneAt=Date.now()}},"Done"),
  sunLet:id=>sunDo("c",1,()=>sunDrop([id]),"Let go"),
  sunLetAll:()=>{const L=sunOld(SUNR.kept).map(x=>x.id);sunDo("c",L.length,()=>sunDrop(L),"Let go of "+L.length)},
  sunSpread:()=>{const n=sunNoWork(SUNR.k).length+sunNoDay().length;sunDo("p",n,()=>sunSpread(SUNR.k),"Spread over your week")},
  sunIdea:t=>{const i=SUNR.w.findIndex(x=>!String(x||"").trim());if(i<0)return toast("That's three. Clear one to swap it");SUNR.w[i]=t;sunKeep();sunDraw()},
  sunWin:(v,b)=>{const [k,i]=v.split("|"),w=((sunOf(k)||{}).wins||[])[+i];if(!w)return;if(!w.d)burst(b);change(()=>{w.d=w.d?0:Date.now()})},
});
Object.assign(FORMS,{
  sunWins:()=>{},
  sunEv:f=>{const title=String(f.title||"").trim().slice(0,120);if(!title||!/^\d{4}-\d\d-\d\d$/.test(f.date))return;sunWas=null;
    change(()=>{S.events.push({id:uid(),title,date:f.date,time:"",type:f.type,w:"",subjectId:f.subjectId||"",remind:3,done:false})},"Added to calendar");sunDraw()},
});
document.addEventListener("change",e=>{const el=e.target,k=el.dataset&&el.dataset.sun,v=el.value,id=el.dataset&&el.dataset.id;if(!k||!v||!SUNR)return;
  if(v==="keep")return sunDo("c",1,()=>sunMove(id,""),"Kept, with no date",id);
  if(k==="ev")return sunDo("p",1,()=>sunWork(id,v),"Added for "+sunDay(v));
  sunDo(k==="old"?"c":"p",1,()=>sunMove(id,v),"Moved to "+sunDay(v))});
document.addEventListener("input",e=>{const i=e.target.dataset&&e.target.dataset.sunw;if(i==null||!SUNR)return;SUNR.w[+i]=e.target.value.slice(0,80);sunKeep()});
document.addEventListener("click",e=>{if(SUNR&&e.target.closest("#sunr [data-tab]"))sunClose()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&SUNR&&!document.getElementById("wrap")&&rlOpen)ACT.sunX()});
document.getElementById("undo").addEventListener("click",()=>sunUndo());

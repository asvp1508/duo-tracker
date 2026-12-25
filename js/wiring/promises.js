/* ---------- wiring: promises (js/promises/) ---------- */
{const _lo=lowToday;lowToday=()=>prToday()+_lo()}
{const _td=V.todo;V.todo=()=>{const h=_td();return peek?h:prBar("todo")+h+prCard()}}
Object.assign(ACT,{
  prKept:(id,b)=>prSet(id,"kept",b),prBroke:id=>prSet(id,"broke"),prPush:id=>prPush(id),
  prDel:id=>change(()=>{S.promises=prL().filter(p=>p.id!==id)},"Promise deleted"),
  prCancel:()=>{const was=ui.pr;ui.pr=null;if(was&&was.src==="chat")prAskPaint();else render()},
  prOff:()=>change(()=>{S.prOff=!S.prOff}),
});
FORMS.promise=f=>prAdd(f);
/* a message you just sent that sounds like a promise */
{const was=FORMS.chat;FORMS.chat=f=>{const n=((CHAT[me]||{}).m||[]).length,edit=!!ui.chatEdit;was(f);
  const m=((CHAT[me]||{}).m||[]);if(!edit&&(m.length>n||(m[m.length-1]||{}).x===String(f.x||"").trim())&&prAsk("chat",prSpot(f.x)))prAskPaint()}}
/* a due to-do pushed to a later day */
{const was=FORMS.todoEdit;FORMS.todoEdit=f=>{const x=find("todos",f.id),t=today();
  if(x&&!x.done&&x.due&&x.due<=t&&f.due>t)prAsk("todo",{text:String(f.text||"").trim()||x.text,due:f.due},x.id);was(f)}}
{const was=ACT.clearDone;ACT.clearDone=(...a)=>{prSettle(S.todos.filter(t=>t.done).map(t=>t.id));was(...a)}}
{const was=ACT.delTodo;ACT.delTodo=(id,...a)=>{prSettle([id]);was(id,...a)}}
/* the coach can bring them up */
{const _cc=coContext;coContext=function(lite){const C=_cc(lite),s=prScore(),O=prOpen();
  if(O.length||s.all)C.promisesToMyself={open:O.map(p=>({text:p.text,due:p.due,movedOnce:!!p.push})),keptLast30:s.kept+" of "+s.all,where:"To-do tab"};return C}}
TRASH_L.promises="Promise";
/* a promise spotted on one account never shows on another */
{const _r=render;let who="";render=function(){if(me!==who){who=me;ui.pr=null}_r.apply(this,arguments)}}
setInterval(()=>{try{prNudge()}catch(e){}},6e4);

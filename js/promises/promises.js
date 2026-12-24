/* ---------- promises you make yourself (2026-12-24) ----------
   S.promises=[{id,text,due,at,src:"me"|"chat"|"todo",todo,st:"open"|"kept"|"broke",on,push}]. A promise made from a to-do you
   pushed back keeps its own day, so moving the to-do again doesn't move the promise; ticking the to-do in time keeps it.
   Anything past its day stays on Today until you answer. You can move a promise once, by one day. Your duo isn't shown them. */
const PR_MAX=300;
const prL=()=>Array.isArray(S.promises)?S.promises:[];
const prTodo=p=>p.todo?S.todos.find(t=>t.id===p.todo):null;
const prSt=p=>{if(p.st!=="open")return p.st;const t=prTodo(p);return t&&t.done&&t.doneOn&&t.doneOn<=p.due?"kept":"open"};
const prOpen=()=>prL().filter(p=>prSt(p)==="open").sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:a.at-b.at);
const prNow=()=>prOpen().filter(p=>p.due<=today());
const prDone=()=>prL().filter(p=>prSt(p)!=="open").sort((a,b)=>a.due<b.due?1:a.due>b.due?-1:b.at-a.at);
/* the last 30 days, and how many in a row you've kept up to now */
function prScore(){const L=prDone(),M=L.filter(p=>p.due>addDays(today(),-30)),br=L.findIndex(p=>prSt(p)==="broke");
  return {kept:M.filter(p=>prSt(p)==="kept").length,all:M.length,run:br<0?L.length:br}}
const prHas=(text,todo)=>prOpen().some(p=>(todo&&p.todo===todo)||normT(p.text)===normT(text));
/* asks "Hold me to it?" above the message box or the to-do list */
function prAsk(src,c,todo){if(S.prOff||!c||prHas(c.text,todo))return false;ui.pr={src,text:c.text,due:c.due,todo:todo||""};return true}
function prAdd(f){const text=String(f.text||"").trim().slice(0,140);if(!text)return toast("Write what you're promising");
  if(!/^\d{4}-\d\d-\d\d$/.test(f.due||"")||f.due<today())return toast("Pick today or a later day");
  const todo=S.todos.some(t=>t.id===f.todo)?f.todo:"";
  if(prHas(text,todo)){ui.pr=null;render();return toast("You already promised that")}
  if(f.src)ui.pr=null;
  change(()=>{S.promises=[...prL(),{id:uid(),text,due:f.due,at:Date.now(),src:f.src||"me",todo,st:"open",on:"",push:0}].slice(-PR_MAX)},"Promised for "+(daysUntil(f.due)<2?whenTxt(daysUntil(f.due)):niceDate(f.due)))}
function prSet(id,st,el){const p=prL().find(x=>x.id===id);if(!p)return;if(st==="kept")burst(el,true);
  change(()=>{p.st=st;p.on=today()},st==="kept"?"Promise kept":"Marked as not kept")}
function prPush(id){const p=prL().find(x=>x.id===id);if(!p||p.push)return;const d=addDays(today(),1);
  change(()=>{p.push=1;p.due=d},"Moved to tomorrow. That was your one move")}
/* a finished to-do is about to leave the list, so write down that it kept its promise */
function prSettle(ids){prL().forEach(p=>{if(p.st==="open"&&ids.includes(p.todo)&&prSt(p)==="kept"){p.st="kept";p.on=prTodo(p).doneOn}})}
/* once an evening from 7 PM while the app is open: a pop-up (or a toast if you're looking at it) */
function prNudge(){if(!me||loading||peek||focusOn||gentle())return;const h=new Date().getHours();if(h<19&&h>=dayStartH())return;
  const L=prNow(),t=today();if(!L.length||lsGet(".prNudge","")===t)return;lsSet(".prNudge",t);
  const tx=!rlOpen?"Open Duo to answer.":L[0].text+(L.length>1?` (+${L.length-1} more)`:"");
  osNotify("You made a promise",tx,"promise");if(rlOpen&&!document.hidden)toast("🤝 You promised: "+tx)}

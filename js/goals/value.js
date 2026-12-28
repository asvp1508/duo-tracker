/* ---------- goals: where a goal stands ----------
   S.goals = [{id, title, cur, target, unit, due, pin,
     start   the day it counts from,          every  "week" | "month": starts over each time (no due date),
     src+sub counted by Duo (sources.js),     mode   "set" = a number that changes, like weight; from = where it started,
     base    what it had before the log,      log    [{id,d,n}] what you logged by hand, and when,
     kind    "steps" = counted in ticked steps, steps [{id,text,done,on,td}] (td: a to-do that does this step),
     why     your reason,                     doneOn the day it was reached (left out when we can't know)}]
   Goals from before this (only title, cur, target, unit, due, pin) work as they are.
   g.cur and g.target stay right for everyone who reads them (Coach, Ask Duo, Today, Stats): golSync() works them out on every redraw. */
const golNum=n=>Math.round((+n||0)*100)/100;
const golSteps=g=>Array.isArray(g.steps)?g.steps:[];
const golLog=g=>Array.isArray(g.log)?g.log:[];
/* the week or month a repeating goal is in; back = how many before this one */
function golPer(g,X,back=0){const t=today(X);
  if(g.every==="month"){const d=parseD(t.slice(0,8)+"01");d.setMonth(d.getMonth()-back);const a=dk(d);d.setMonth(d.getMonth()+1);return {a,b:addDays(dk(d),-1)}}
  const a=addDays(wkOf(t),-7*back);return {a,b:addDays(a,6)}}
const golBegan=g=>g.start||(+g.at?dayOf(+g.at):"");
const golSpan=(g,X)=>g.every?golPer(g,X):{a:golBegan(g)||"2000-01-01",b:g.due&&g.due<today(X)?g.due:today(X)};
/* what happened inside a window of days */
function golIn(g,X,w){const s=golSrc(g);
  if(s){const v=s.v(X,w,g.sub);return v==null?null:s.unit==="hours"?Math.round(v*1000)/1000:golNum(v)}
  if(g.kind==="steps")return golSteps(g).filter(x=>x.done&&inWin(x.on,w)).length;
  return golNum(golLog(g).filter(l=>inWin(l.d,w)).reduce((a,l)=>a+(+l.n||0),0))}
const golLast=g=>golLog(g).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).pop();
function golCur(g,X){
  if(g.kind==="steps")return golSteps(g).filter(x=>x.done).length;
  if(golSrc(g)){const v=golIn(g,X,golSpan(g,X));return v==null?+g.cur||0:v}
  if(g.mode==="set"){const l=golLast(g);return l?+l.n:+g.cur||0}
  if(g.every)return golIn(g,X,golPer(g,X));
  return Array.isArray(g.log)?golNum((+g.base||0)+g.log.reduce((a,l)=>a+(+l.n||0),0)):+g.cur||0}
/* going down, like body weight */
const golDown=g=>g.from!=null&&+g.from>+g.target;
const golHit=g=>g.kind==="steps"?+g.target>0&&+g.cur>=+g.target:golDown(g)?+g.cur<=+g.target:+g.target>0&&+g.cur>=+g.target;
const golOver=g=>!g.every&&golHit(g);
function goalPct(g){if(golHit(g))return 100;const f=g.from!=null&&+g.from!==+g.target?+g.from:0,p=(+g.cur-f)/((+g.target-f)||1)*100;return Math.floor(Math.max(0,Math.min(99,p||0)))}
/* a repeating goal is reached once per week or month */
const golKey=g=>g.every?g.id+"@"+golPer(g,S).a:g.id;
function golSync(X){if(!X||!Array.isArray(X.goals))return;
  for(const g of X.goals){
    if(g.kind==="steps")g.target=golSteps(g).length;
    for(const s of golSteps(g))if(s.td){const t=X.todos.find(x=>x.id===s.td);if(t&&!!t.done!==!!s.done){s.done=!!t.done;s.on=t.done?t.doneOn||today(X):""}}
    const v=golCur(g,X);if(v!==g.cur)g.cur=v;
    if(golOver(g)){if(!g.doneOn&&(g.log||g.src||g.kind))g.doneOn=today(X)}else if(g.doneOn)delete g.doneOn}}

/* ---------- screen time swap: the numbers (Dec 24) ----------
   Set a daily scrolling limit; every minute you stay under it is banked toward one of your goals.
   S.scr = {limit: minutes a day (0 = off), g: goal id, log: {"YYYY-MM-DD": {m: minutes scrolled, l: that day's limit, g: goal id, a: added to the goal}}}
   A web app can't read a phone's screen time, so you type it in or hand over a screenshot (shot-read.js).
   Only finished days can be logged (a half-done day would bank minutes you may still scroll). Phones count midnight to midnight,
   so this uses calendar days, not your day start. Days you didn't log count as nothing saved, never as zero scrolling. */
const SC_DAYS=7;
const scOf=X=>{const s=(X||S).scr;return s&&typeof s==="object"?{limit:+s.limit||0,g:s.g||"",log:s.log||{}}:{limit:0,g:"",log:{}}};
const scYest=()=>addDays(calToday(),-1);
const scDays=()=>[...Array(SC_DAYS)].map((_,i)=>addDays(calToday(),i-SC_DAYS));
const scGoal=id=>(S.goals||[]).find(g=>g.id===id)||null;
const scSaved=e=>e?Math.max(0,(+e.l||0)-(+e.m||0)):0;
const scDur=m=>fmtDur(Math.round(m)*6e4);
const scMin=f=>Math.round((+f.h||0)*60+(+f.m||0));
/* a goal counted in hours or minutes moves by itself; any other goal just shows how much time you freed up for it */
const scUnit=g=>{const u=String(g&&g.unit||"").trim();return /^(h|hrs?|hours?)\b/i.test(u)?60:/^(mins?|minutes?)\b/i.test(u)?1:0};
const scR=v=>Math.round(v*100)/100;
/* minutes saved for one goal, and over a list of days */
const scFor=(X,id)=>Object.values(scOf(X).log).filter(e=>e.g===id).reduce((a,e)=>a+scSaved(e),0);
const scSum=(X,days)=>days.reduce((a,d)=>a+scSaved(scOf(X).log[d]),0);
/* takes back whatever a day had added to its goal */
function scTake(e){const g=e&&e.a?scGoal(e.g):null;if(g)g.cur=Math.max(0,scR(+g.cur-e.a))}
/* logs a day, or logs it again: the old amount comes off first, and the day keeps the limit and goal it had */
function scPut(d,m){const s=S.scr={...scOf(S)},was=s.log[d];scTake(was);
  const l=was?was.l:s.limit,g=was&&scGoal(was.g)?was.g:s.g,e={m,l,g:scGoal(g)?g:"",a:0},G=scGoal(g),k=scUnit(G);
  if(G&&k){e.a=scR(scSaved(e)/k);G.cur=scR(+G.cur+e.a)}
  s.log={...s.log,[d]:e};return e}
function scDrop(d){const s=S.scr={...scOf(S)};scTake(s.log[d]);s.log={...s.log};delete s.log[d]}
const scCanLog=d=>scDays().includes(d);
/* what the coach gets to see */
function scCoach(){const s=scOf(S);if(!s.limit)return null;const g=scGoal(s.g);
  return {limitMinPerDay:s.limit,savingToward:g?g.title:null,totalSavedForItMin:g?scFor(S,s.g):0,last7FinishedDays:scDays().map(d=>({d,scrolledMin:s.log[d]?s.log[d].m:null}))}}

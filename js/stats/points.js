/* ---------- points (rules v2) ----------
   Duo points = categories won this week (Sunday 3 AM on; p="lwk" scores last week). Two categories changed on RULES_FROM; days before it aren't scored for them
   (old days were logged under the old rules, so they're left out instead of being re-scored).
   To-dos: your plan for a day = to-dos due that day. Score = done ÷ planned, pooled over the days that count.
   Any day with at least one planned to-do counts (the 3+ minimum was dropped 2026-12-10: a light day of 2/2 should score). To-dos added and ticked within 10 minutes count neither way. Pushing a to-do off a day
   it was already planned for (or deleting it) still counts it as missed for that day.
   Study: only study time logged against a to-do that's linked to an assignment or test (entry.ev). */
const RULES_FROM="2026-12-10",PLAN_MIN=1,QUICK_MS=10*6e4;
const rulesStart=(X,p="wk")=>{const a=win(X,p).a;return a>RULES_FROM?a:RULES_FROM};
const rulesDays=(X,p="wk")=>{const t=win(X,p).b,a=[];for(let d=rulesStart(X,p);d<=t;d=addDays(d,1))a.push(d);return a};
const planOf=t=>[t.due].concat(Array.isArray(t.miss)?t.miss:[]).filter(Boolean);
const quickTodo=t=>t.done&&+t.at>0&&+t.doneAt>0&&t.doneAt-t.at<QUICK_MS;
function planDay(X,d){let p=0,n=0;const end=dayBegin(d,X)+864e5;
  X.todos.concat(Array.isArray(X.todoArch)?X.todoArch:[]).forEach(t=>{if(!planOf(t).includes(d)||quickTodo(t)||(+t.at>0&&t.at>=end))return;p++;if(t.done&&t.doneOn&&t.doneOn<=d&&!(t.miss||[]).includes(d))n++});return {p,n}}
function planScore(X,P){let p=0,n=0,days=0;rulesDays(X,P).forEach(d=>{const x=planDay(X,d);if(x.p>=PLAN_MIN){p+=x.p;n+=x.n;days++}});return {p,n,days,pct:p?n/p:null}}
const evOf=(X,id)=>id&&X.events.find(e=>e.id===id);
const linkable=e=>e&&(e.type==="assignment"||e.type==="test");
function workMs(X,p){const from=dayBegin(rulesStart(X,p),X),to=dayBegin(addDays(win(X,p||"wk").b,1),X),run=X.timer&&X.timer.cat==="Study"&&X.sess&&X.sess.ev?[{...X.timer,ev:X.sess.ev}]:[];
  return X.time.concat(run).filter(e=>e.cat==="Study"&&e.ev&&e.start>=from&&e.start<to).reduce((a,e)=>a+entryMs(e),0)}
/* when a to-do's due day moves, or it's deleted, while undone: keep the days it was already planned for */
function todoMoveOff(t,newDue){if(t.done||!t.due||t.due===newDue||t.due>today())return;if(+t.at>0&&(Date.now()-t.at<QUICK_MS||t.at>=dayBegin(t.due)+864e5))return;t.miss=[...new Set((t.miss||[]).concat(t.due))].slice(-10)}
function todoArchive(list){const keep=addDays(today(),-21),arch=list.map(t=>{const x={at:t.at||0,due:t.due||"",miss:(t.miss||[]).slice(),done:!!t.done,doneOn:t.doneOn||"",doneAt:t.doneAt||0};if(!x.done){todoMoveOff(x,"");x.due=""}return x});
  S.todoArch=(Array.isArray(S.todoArch)?S.todoArch:[]).concat(arch).filter(x=>planOf(x).some(d=>d>=keep)).slice(-300)}
const kcalOn=(X,d)=>tidy(X.food.filter(f=>f.date===d).reduce((a,f)=>a+ +f.kcal,0));
const calDays=(X,d)=>winDays(win(X,d)).filter(k=>{const v=kcalOn(X,k);return v>0&&Math.abs(v-X.foodGoal.kcal)<=X.foodGoal.kcal*.1}).length;
const waterDays=(X,d)=>winDays(win(X,d)).filter(k=>(X.water[k]||0)>=X.waterGoal).length;
function streak(sk,X,end){let n=0,d=end||today(X);const F=(X||S).frozen||{},fz=k=>Array.isArray(F[k])&&F[k].includes(sk.id)||!!brOn(X||S,k);if(!end&&!sk.days[d])d=addDays(d,-1);while(sk.days[d]||fz(d)){if(sk.days[d])n++;d=addDays(d,-1)}return n}
function best(sk){const ks=Object.keys(sk.days).sort();let b=0,c=0,prev=null;for(const k of ks){c=prev&&addDays(prev,1)===k?c+1:1;b=Math.max(b,c);prev=k}return b}
/* p="lwk": the streak as it stood at the end of last week (Sunday) */
const topStreak=(X,p)=>Math.max(0,...X.skills.map(sk=>streak(sk,X,p==="lwk"?win(X,p).b:"")));
const e1rm=(w,r)=>w*(1+r/30);
function recs(){
  const W={test:3,assignment:2,other:1};
  return S.subjects.map(s=>{
    const up=S.events.filter(e=>!e.done&&e.subjectId===s.id&&daysUntil(e.date)>=0&&daysUntil(e.date)<=21).sort((a,b)=>a.date<b.date?-1:1);
    const hrs=timeIn(S,7,e=>e.cat==="Study"&&e.subjectId===s.id)/36e5;
    const WW={major:1.5,minor:1,practice:.6},score=up.reduce((a,e)=>a+(W[e.type]||1)*(WW[wOf(e)]||1)/(daysUntil(e.date)+1),0)/(1+hrs/2);
    const tot=timeIn(S,36500,e=>e.cat==="Study"&&e.subjectId===s.id)/36e5;
    return {s,score,hrs,tot,why:up.length?`${up[0].title} ${whenTxt(daysUntil(up[0].date))}`:"Nothing due in the next 3 weeks"};
  }).sort((a,b)=>b.score-a.score);
}
/* practice time keeps the skill's id where study time keeps the subject's */
const skillOf=(X,t)=>t&&t.cat==="Skill"?X.skills.find(s=>s.id===t.subjectId):null;
const timerLabel=(X,t)=>t.cat==="Study"&&subjOf(X,t.subjectId)?"Studying "+subjOf(X,t.subjectId).name:skillOf(X,t)?"Practicing "+skillOf(X,t).name:t.cat;
/* S.sess: what a study session is for, kept across pauses, breaks and rounds: {todo,ev,mg:{text,at,done,off}} */
const sessTag=t=>t&&t.cat==="Study"&&S.sess&&(S.sess.ev||S.sess.todo)?(S.sess.ev?{todo:S.sess.todo||"",ev:S.sess.ev}:{todo:S.sess.todo}):{};
function startTimer(cat,subjectId,x){if(S.timer)stopTimer(true);S.paused=null;S.brk=null;if(!x)S.sess=null;S.timer={cat,subjectId:subjectId||"",start:Date.now()};if(cat==="Study"){S.timer.method=(x&&x.method)||S.studyMethod||"free";S.timer.round=(x&&x.round)||1}save();render()}

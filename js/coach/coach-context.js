/* The picture of you the coach gets: your own data only, plus your duo's shared weekly totals (never their chat, Reflect or private docs). */
const coMin=(X,w,sid)=>X.time.filter(e=>e.cat==="Study"&&e.end&&inWin(dayOf(e.start,X),w)&&(sid===undefined||e.subjectId===sid)).reduce((a,e)=>a+(e.end-e.start),0)/6e4;
function coBuddy(id){const X=buddies[id];if(!X)return null;const w=win(X,"wk"),sl=(X.sleep||[]).filter(e=>inWin(e.date,win(X,7)));
  return {name:firstName(id),studyMinThisWeek:Math.round(coMin(X,w)),gymDaysThisWeek:new Set([...(X.sets||[]),...(X.moves||[])].filter(e=>inWin(e.date,w)).map(e=>e.date)).size,avgSleepH7:sl.length?+(sl.reduce((a,e)=>a+sleepHrs(e),0)/sl.length).toFixed(1):null,todosDoneThisWeek:(X.todos||[]).filter(t=>t.done&&inWin(t.doneOn,w)).length}}
/* lite: without the full history, for the live voice (js/jarvis/live-data.js) */
function coContext(lite){
  const t=today(),now=new Date(),sn=id=>(subj(id)||{}).name||"",w7=win(S,7),w28=win(S,28),wk=win(S,"wk");
  const C={me:firstName(me),now:now.toLocaleString(undefined,{weekday:"long",year:"numeric",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}),appToday:t,dayStartsAt:dayStartH()+":00 (late-night time counts for the day before)",
    subjects:S.subjects.map(s=>s.name),
    timerRunning:S.timer?{what:S.timer.cat,subject:sn(S.timer.subjectId),min:Math.round(elapsed()/6e4)}:null,
    upcoming:S.events.filter(e=>!e.done&&e.date>=addDays(t,-1)&&e.date<=addDays(t,45)).sort((a,b)=>a.date<b.date?-1:1).slice(0,40).map(e=>({id:e.id,title:e.title,date:e.date,time:e.time||undefined,type:e.type,weight:e.w||undefined,subject:sn(e.subjectId)||undefined})),
    openTodos:S.todos.filter(x=>!x.done).slice(0,60).map(x=>({id:x.id,text:x.text,due:x.due||undefined,important:x.pri||undefined,subject:sn(x.subjectId)||undefined})),
    todosDoneLast7:S.todos.filter(x=>x.done&&inWin(x.doneOn,w7)).length,
    study:{goalMinPerDay:S.studyGoal||120,todayMin:Math.round(coMin(S,{a:t,b:t})),thisWeekMin:Math.round(coMin(S,wk)),
      bySubjectLast7Min:Object.fromEntries(S.subjects.map(s=>[s.name,Math.round(coMin(S,w7,s.id))])),
      perDayLast7:winDays(w7).map(d=>[d,Math.round(coMin(S,{a:d,b:d}))])},
    sleep:{goalH:S.sleepGoal||8,last14:S.sleep.filter(e=>inWin(e.date,win(S,14))).sort((a,b)=>a.date<b.date?-1:1).map(e=>({morningOf:e.date,bed:e.bed,wake:e.wake,h:+sleepHrs(e).toFixed(1),quality1to5:e.q}))},
    food:{goal:S.foodGoal,last7:winDays(w7).map(d=>{const F=S.food.filter(f=>f.date===d);return {d,kcal:Math.round(F.reduce((a,f)=>a+(+f.kcal||0),0)),protein:Math.round(F.reduce((a,f)=>a+(+f.p||0),0)),water:(S.water||{})[d]||0}}),todayItems:S.food.filter(f=>f.date===t).map(f=>f.name+" "+f.kcal+"kcal"),waterGoalCups:S.waterGoal||8},
    gym:{unit:S.unit,muscleRecovery:rcCoach(),setsLast21:S.sets.filter(x=>inWin(x.date,win(S,21))).slice(-40).map(x=>[x.date,x.ex,x.w,x.r,x.part||""].join(" | ")),otherWorkoutsLast21:movesOf(S).filter(m=>inWin(m.date,win(S,21))).map(m=>[m.date,m.kind,m.type,m.min+"min",m.dist?m.dist+"mi":""].join(" "))},
    skills:S.skills.map(k=>({id:k.id,name:k.name,streak:streak(k),doneToday:!!k.days[t],...skCoach(k)})),
    goals:S.goals.map(g=>({id:g.id,title:g.title,cur:g.cur,target:g.target,unit:g.unit,due:g.due||undefined,every:g.every,auto:g.src,why:g.why,pace:golPace(g,S).chip,openSteps:golSteps(g).filter(s=>!s.done).slice(0,5).map(s=>s.text)})),
    flashcardsDue:cardsDue().length};
  try{const cs=(S.grades&&S.grades.courses)||[];if(cs.length)C.grades=cs.map(c=>{const g=courseGrade(c,"actual"),n=c.target?needed(c,c.target):null;return {course:c.name,now:g==null?null:+g.toFixed(1),target:c.target,needOnRemaining:n==null?null:+(+n).toFixed(1),open:openItems(c).map(i=>i.name||i.title||"").filter(Boolean).slice(0,8)}})}catch(e){}
  try{const ym=t.slice(0,7),M=(S.money||[]).filter(m=>String(m.date).startsWith(ym));if((S.money||[]).length||S.budget||(S.saves||[]).length){const by={};M.filter(m=>!m.in).forEach(m=>by[m.cat]=(by[m.cat]||0)+(+m.amt||0));C.money={month:ym,spent:+M.filter(m=>!m.in).reduce((a,m)=>a+(+m.amt||0),0).toFixed(2),got:+M.filter(m=>m.in).reduce((a,m)=>a+(+m.amt||0),0).toFixed(2),rolledOverFromLastMonth:mRoll(ym).carry,leftWithRollover:mRoll(ym).left,budget:+S.budget||null,byCat:by,saving:(S.saves||[]).map(g=>({name:g.name,saved:g.saved,target:g.target}))}}}catch(e){}
  try{const tr=DHARMA_ON&&kqTrOn(t);if(tr)C.dharmaTraitThisWeek={name:tr.n,todo:tr.do,question:tr.ask}}catch(e){}
  try{const c=S.college;if(c&&(c.year||(c.schools||[]).length))C.college={year:c.year,schools:(c.schools||[]).slice(0,25).map(s=>({name:s.name,status:s.status,plan:s.plan})),essays:(c.essays||[]).slice(0,20).map(e=>({title:e.title||e.prompt||"",status:e.status||""}))}}catch(e){}
  try{C.duo=buddyIds().map(coBuddy).filter(Boolean)}catch(e){}
  try{const w=x=>x.date>=addDays(t,-14),L=(k,f)=>coArr(k).filter(f).slice(-60).map(x=>x.id+" "+String(coName(x)).slice(0,50)+(x.date?" "+x.date:""));
    C.recentIdsForEditDelete={food:L("food",w),sets:L("sets",w),sleep:L("sleep",w),moves:L("moves",w),money:L("money",w),time:S.time.filter(e=>dayOf(e.start)>=addDays(t,-14)).slice(-60).map(e=>e.id+" "+dayOf(e.start)+" "+e.cat+" "+sn(e.subjectId)+" "+Math.round(((e.end||Date.now())-e.start)/6e4)+"m"),events:L("events",x=>x.date>=addDays(t,-14)&&x.date<t),cds:L("cds",()=>1),bucket:L("bucket",()=>1),saves:L("saves",()=>1),subjects:S.subjects.map(s=>s.id+" "+s.name),doneTodosLast14:L("todos",x=>x.done&&(x.doneOn||"")>=addDays(t,-14))}}catch(e){}
  if(!lite)try{C.history=coHistoryFit(CO_.refl===true)}catch(e){}
  return C}

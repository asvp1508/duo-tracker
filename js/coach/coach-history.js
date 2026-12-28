/* Your full history for the coach, packed small: one line per day you logged anything (every day since you started),
   study per subject per month, and the full lists (calendar, to-dos, workouts, money, grades, college, goals, skills).
   Recent weeks get the raw entries too. If it all gets too big, the raw windows shrink until it fits. */
const CO_MAX=160000;
function coDays(refl){
  const by={},D=d=>by[d]=by[d]||{s:0,sl:"",k:0,p:0,w:0,g:0,m:0,t:0,mo:""};
  S.time.forEach(e=>{if(e.cat==="Study"&&e.end)D(dayOf(e.start)).s+=(e.end-e.start)/6e4});
  S.sleep.forEach(e=>{D(e.date).sl=sleepHrs(e).toFixed(1)+"h "+e.bed+"-"+e.wake+" q"+e.q});
  S.food.forEach(f=>{const x=D(f.date);x.k+=+f.kcal||0;x.p+=+f.p||0});
  Object.entries(S.water||{}).forEach(([d,n])=>{if(n>0)D(d).w=n});
  S.sets.forEach(x=>D(x.date).g++);movesOf(S).forEach(m=>D(m.date).m+=+m.min||0);
  S.todos.forEach(x=>{if(x.done&&x.doneOn)D(x.doneOn).t++});
  if(refl)Object.values(RF.e||{}).forEach(r=>{if(rfHas(r)&&r.mood)D(r.date).mo=r.mood});
  return "date|studyMin|sleep|kcal|protein|waterCups|gymSets|workoutMin|todosDone"+(refl?"|mood1to5":"")+"\n"+Object.keys(by).sort().map(d=>{const x=by[d];return [d,Math.round(x.s)||"",x.sl,Math.round(x.k)||"",Math.round(x.p)||"",x.w||"",x.g||"",x.m||"",x.t||""].concat(refl?[x.mo]:[]).join("|")}).join("\n")}
function coHistory(refl,days){
  const t=today(),sn=id=>(subj(id)||{}).name||"",since=n=>addDays(t,-n),H={};
  H.everyDay=coDays(refl);
  const mo={};S.time.forEach(e=>{if(e.end){const m=dayOf(e.start).slice(0,7),k=e.cat==="Study"?sn(e.subjectId)||"Study (no subject)":e.cat;(mo[m]=mo[m]||{})[k]=Math.round(((mo[m]||{})[k]||0)+(e.end-e.start)/6e4)}});H.minutesByMonth=mo;
  H.studyNotes=S.time.filter(e=>e.note).slice(-150).map(e=>dayOf(e.start)+" "+(sn(e.subjectId)||(skillOf(S,e)||{}).name||"")+": "+e.note);
  H.sessionsRecent=S.time.filter(e=>e.end&&dayOf(e.start)>=since(days)).map(e=>[dayOf(e.start),new Date(e.start).toTimeString().slice(0,5),Math.round((e.end-e.start)/6e4)+"m",e.cat,sn(e.subjectId)||(skillOf(S,e)||{}).name].filter(Boolean).join(" "));
  H.calendar=S.events.slice().sort((a,b)=>a.date<b.date?-1:1).slice(-300).map(e=>[e.id,e.date,e.time,e.title,e.type,e.w,sn(e.subjectId),e.done?"done":""].filter(Boolean).join(" | "));
  H.todos=S.todos.filter(x=>!x.done||(x.doneOn||"")>=since(Math.max(days,120))).map(x=>[x.id,x.done?"done "+x.doneOn:"OPEN",x.text,x.due?"due "+x.due:"",sn(x.subjectId),x.pri?"important":""].filter(Boolean).join(" | "));
  H.foodRecent=S.food.filter(f=>f.date>=since(Math.min(days,30))).map(f=>f.date+" "+f.name+" "+f.kcal+"kcal "+(f.p||0)+"p");
  const ex={};S.sets.forEach(x=>{const e=ex[x.ex]=ex[x.ex]||{best:0,n:0,last:""};e.n++;e.best=Math.max(e.best,+x.w||0);e.last=x.date+" "+x.w+"x"+x.r});H.liftsAllTime=ex;
  H.setsRecent=S.sets.filter(x=>x.date>=since(days)).map(x=>x.date+" "+x.ex+" "+x.w+"x"+x.r);
  H.workouts=movesOf(S).slice(-200).map(m=>[m.date,m.kind,m.type,m.min+"min",m.dist?m.dist+"mi":""].filter(Boolean).join(" "));
  H.money=(S.money||[]).slice(-300).map(m=>[m.date,(m.in?"+":"-")+m.amt,m.cat,m.note].filter(Boolean).join(" "));
  H.saving=S.saves||[];H.budget=S.budget||null;
  H.skills=S.skills.map(k=>({name:k.name,streak:streak(k),daysDone:Object.keys(k.days).filter(d=>k.days[d]).length,since:Object.keys(k.days).sort()[0]||""}));
  H.goals=S.goals;H.countdowns=S.cds||[];H.bucketList=(S.bucket||[]).map(b=>(b.done?"✓ ":"")+b.text);H.breaks=S.breaks||[];
  H.flashcards=Object.fromEntries(S.subjects.map(s=>[s.name,(S.cards||[]).filter(c=>c.sid===s.id).length]));
  try{H.grades=((S.grades&&S.grades.courses)||[]).map(c=>({course:c.name,mode:c.mode,target:c.target,now:courseGrade(c,"actual"),cats:c.cats.map(k=>k.name+" "+k.weight+"%"),items:c.items.map(i=>[i.name,isNum(i.score)?i.score+"/"+i.max:"open /"+i.max,(c.cats.find(k=>k.id===i.catId)||{}).name].filter(Boolean).join(" "))}))}catch(e){}
  try{const c=S.college;if(c)H.college=JSON.parse(JSON.stringify(c,(k,v)=>k==="id"||k==="gid"||k==="gsig"?undefined:v))}catch(e){}
  try{const D={};(S.distr||[]).forEach(d=>{const k=d.k||"?";D[k]=(D[k]||0)+1});H.timeWastersCount=D}catch(e){}
  if(refl)H.reflections=Object.values(RF.e||{}).filter(rfHas).sort((a,b)=>a.date<b.date?-1:1).map(r=>({date:r.date,mood:r.mood||"",howItWent:String(r.went||"").slice(0,1500),doDifferently:String(r.change||"").slice(0,800),writing:String(r.text||"").slice(0,3000)}));
  return H}
/* biggest that fits: raw windows 60 → 30 → 14 → 7 days, then older notes/reflection text trimmed */
function coHistoryFit(refl){for(const d of [60,30,14,7]){const H=coHistory(refl,d);if(JSON.stringify(H).length<=CO_MAX||d===7){if(JSON.stringify(H).length>CO_MAX&&H.reflections)H.reflections=H.reflections.slice(-120);return H}}}

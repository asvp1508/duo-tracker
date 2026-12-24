/* ---------- Talk with Duo: what it opens with, and what it offers (Dec 24) ----------
   Worked out on the device from your logs, so the hello needs no key and no waiting.
   An offer = {k, q: the question, acts: what "yes" does, take(text): reads an answer that isn't yes or no, todo, ev}. */
const jvDur=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60,p=(n,w)=>n+" "+w+(n===1?"":"s");return [h&&p(h,"hour"),(r||!h)&&p(r,"minute")].filter(Boolean).join(" ")};
const jvList=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" and "+L[L.length-1];
const jvLate=()=>dayStartH()>new Date().getHours();
function jvDue(){const t=today(),y=addDays(t,1),now=nowMin();
  const ev=S.events.filter(e=>!e.done&&(e.date===t||e.date===y)).map(e=>({t:e.title,d:e.date,m:e.time?toMin(e.time):null,ty:e.type,sid:e.subjectId,ev:e.id,todo:(S.todos.find(x=>!x.done&&x.ev===e.id)||{}).id||""}))
    .filter(e=>e.d!==t||e.m==null||e.m>=now||e.ty==="assignment");
  const td=S.todos.filter(x=>!x.done&&(x.due===t||x.due===y)&&!ev.some(e=>e.ev===x.ev)).map(x=>({t:x.text,d:x.due,m:null,ty:"todo",sid:x.subjectId||"",ev:x.ev||"",todo:x.id}));
  return ev.concat(td).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.m??1441)-(b.m??1441))}
function jvDueLine(e){const day=e.d===today()?"today":"tomorrow",at=e.m==null?"":" at "+hm(e.m),name=e.t[0].toUpperCase()+e.t.slice(1);
  if(e.ty!=="assignment"&&e.ty!=="todo")return `${name} is ${day}${at}.`;
  return `${name} ${e.d===today()&&e.m!=null&&e.m<nowMin()?"was":"is"} due ${day==="today"&&at?at.trim():day+at}.`}
const JV_OFFERS=[
  ()=>new Date().getHours()<14&&!jvLate()&&!S.sleep.some(e=>e.date===calToday())&&{k:"sleep",q:"When did you fall asleep, and when did you wake up?",take:t=>voLocal("slept at "+voClean(t).replace(/^(?:from|at|around|about) /i,""),false)},
  ()=>{if(S.timer||S.paused||brNow(S))return null;const d=jvDue().find(e=>e.sid&&subj(e.sid)),r=d?null:recs().find(x=>x.score>0),s=d?subj(d.sid):r&&r.s;
    return s&&{k:"timer",q:`Want me to start the ${s.name} timer?`,acts:[{type:"timer_start",subject:s.name}],todo:d?d.todo:"",ev:d?d.ev:""}}];
/* the next thing worth asking, each at most once per talk */
function jvOffer(asked){for(const f of JV_OFFERS){let o=null;try{o=f()}catch(e){}if(o&&!asked.has(o.k)){asked.add(o.k);return o}}return null}
function jvHello(){const h=new Date().getHours(),name=S.nick||firstName(me),L=[jvLate()?`You're up late, ${name}.`:`Good ${h<12?"morning":h<17?"afternoon":"evening"}, ${name}.`];
  const sl=S.sleep.find(e=>e.date===calToday());if(sl&&h<17&&!jvLate())L.push(`You slept ${jvDur(sleepHrs(sl)*60)}.`);
  if(S.timer)L.push(`Your ${S.timer.cat==="Study"&&(subj(S.timer.subjectId)||{}).name||S.timer.cat} timer is at ${jvDur(elapsed()/6e4)}.`);
  else if(h>=15){const m=coMin(S,{a:today(),b:today()});if(m>=1)L.push(`You've studied ${jvDur(m)} today.`)}
  const D=jvDue(),late=S.todos.filter(x=>!x.done&&x.due&&x.due<today()).length;
  if(D.length){L.push(...D.slice(0,2).map(jvDueLine));if(D.length>2)L.push(`Plus ${D.length-2} more by tomorrow.`)}else L.push("Nothing is due today or tomorrow.");
  if(late&&!brNow(S))L.push(`${late} to-do${late>1?"s are":" is"} overdue.`);
  return L.join(" ")}

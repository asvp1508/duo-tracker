/* Ask Duo: answers that aren't a sum of days: tests and due dates, grades, lifting records, goals, open to-dos, and
   "what did I do on …". Each gives an answer, or null to let the maths have a go. */
const askEv=e=>[e.title,askDate(e.date)+(e.time?" "+hm(toMin(e.time)):"")+(e.done?" · done":"")];
function askEvents(Q){const past=askHas(Q,/\b(?:last|was|were|did)\b/)&&!askHas(Q,/\b(?:next|upcoming|due|coming up)\b/);
  const kind=askHas(Q,/\b(?:tests?|exams?|quiz(?:zes)?|midterms?|finals?)\b/)?"test":askHas(Q,/\b(?:assignments?|projects?|essays?)\b/)?"assignment":"";
  const ask=askHas(Q,/\b(?:next|upcoming|due|coming up)\b/)||(kind&&askHas(Q,/\b(?:when|whens|when's|any|how many|what|do i have)\b/))||askHas(Q,/\bwhen(?:'s| is)\b|\bdays (?:until|till|to)\b|\bhow long (?:until|till)\b|\bwhat do i have\b/);
  if(!ask||askHas(Q,/\b(?:stud\w+|grade|sleep|slept|get|got|score[ds]?)\b/))return null;
  const P=askPeriod(Q,!past),t=today();askTake(Q,/\b(?:tests?|exams?|quiz(?:zes)?|midterms?|finals?|assignments?|projects?|essays?|due|upcoming|coming|until|till|when's|things?|anything|events?|calendar)\b/g);
  let L=S.events.map(e=>({...e,s:(subj(e.subjectId)||{}).name||""})).concat((S.cds||[]).map(c=>({title:c.title,date:c.date,s:""})));
  if(kind)L=L.filter(e=>e.type===kind);const sn=askName(Q,S.subjects.map(s=>s.name));if(sn.length)L=L.filter(e=>sn.includes(e.s)||sn.some(n=>e.title.toLowerCase().includes(n.toLowerCase())));
  else{const n=askName(Q,L.map(e=>e.title));if(n.length)L=L.filter(e=>n.includes(e.title));else if(askLeft(Q).length)return null}
  L=L.filter(e=>P?askIn(P,e.date):past?e.date<t:e.date>=t&&!e.done).sort((a,b)=>(past?-1:1)*((a.date+(a.time||""))<(b.date+(b.time||""))?-1:1));
  const what=(sn.length?sn[0]+" ":"")+(kind==="test"?"tests":kind?"assignments":"calendar"),read=what[0].toUpperCase()+what.slice(1)+" · "+(P?P.l:past?"most recent":"coming up");
  if(!L.length)return {read,big:past?"None on your calendar":"Nothing coming up",sub:"Nothing on your calendar for that.",tab:"calendar"};
  const until=askHas(Q,/\bhow (?:many days|long)\b/),n0=daysUntil(L[0].date),many=askHas(Q,/\bhow many (?!days)/)||(P&&!P.day&&L.length>1);
  return many?{read,big:askPl(L.length,kind==="test"?"test":"thing"),sub:"First up: "+L[0].title+", "+whenTxt(daysUntil(L[0].date))+".",rows:L.slice(0,8).map(askEv),tab:"calendar"}
    :{read,big:until&&n0>0?askPl(n0,"day"):askDate(L[0].date)+" ("+whenTxt(n0)+")",sub:L[0].title+(until?" · "+askDate(L[0].date):"")+(L[0].s?" · "+L[0].s:"")+(L[0].time?" · "+hm(toMin(L[0].time)):""),rows:L.length>1?L.slice(1,5).map(askEv):null,tab:"calendar"}}
function askGrade(Q){if(!askTake(Q,/\b(?:grades?|gpa)\b/))return null;const C=((S.grades&&S.grades.courses)||[]).filter(c=>courseGrade(c,"actual")!=null);if(askHas(Q,/\bgpa\b/))return null;
  const n=askName(Q,C.map(c=>c.name)),L=n.length?C.filter(c=>n.includes(c.name)):C,g=c=>courseGrade(c,"actual"),f=c=>pct(g(c))+" ("+letter(g(c))+")";if(!L.length)return Q.s=" ",{read:"Grades",...askNone,sub:"No graded work in your Grades tab yet.",tab:"grades"};
  if(L.length===1)return {read:"Grade · "+L[0].name,big:f(L[0]),sub:L[0].target?"Your target is "+L[0].target+"%.":"",tab:"grades"};
  const low=askHas(Q,/\b(?:worst|lowest)\b/);L.sort((a,b)=>(low?1:-1)*(g(a)-g(b)));return {read:"Grades",big:low||askHas(Q,/\b(?:best|highest)\b/)?L[0].name+": "+f(L[0]):askPl(L.length,"class").replace("classs","classes"),sub:low?"Lowest first.":"Highest first.",rows:L.map(c=>[c.name,f(c)]),tab:"grades"}}
function askRecord(Q){if(!askHas(Q,/\b(?:pr|pb|max|heaviest|best|record|most weight)\b/))return null;const n=askName(Q,[...new Set(S.sets.map(s=>s.ex).filter(Boolean))]);if(!n.length)return null;
  const P=askPeriod(Q),L=S.sets.filter(s=>n.includes(s.ex)&&askIn(P,s.date)).sort((a,b)=>b.w-a.w||b.r-a.r||(a.date<b.date?1:-1)),f=s=>+s.w+" "+S.unit+" × "+(+s.r);askTake(Q,/\b(?:pr|pb|max|heaviest|best|record|weight)\b/g);
  if(!L.length)return {read:n[0],...askNone,tab:"gym"};return {read:"Heaviest set · "+n[0]+(P?" · "+P.l:""),big:f(L[0]),sub:askDate(L[0].date)+(n.length>1?" · "+L[0].ex:""),rows:L.length>1?L.slice(1,5).map(s=>[askDate(s.date),f(s)]):null,tab:"gym"}}
function askGoal(Q){if(!askHas(Q,/\b(?:how close|how far|progress|goals?)\b/)||!S.goals.length)return null;const was=Q.s;askTake(Q,/\b(?:how close|how far|progress|goals?|close|far)\b/g);
  const n=askName(Q,S.goals.map(g=>g.title));if(!n.length){Q.s=was;return null}const g=S.goals.find(x=>x.title===n[0]),p=g.target?Math.round(100*g.cur/g.target):0;
  return {read:"Goal · "+g.title,big:p+"%",sub:g.cur+" of "+g.target+" "+(g.unit||"")+(g.due?" · due "+askDate(g.due):""),tab:"goals"}}
function askOpenTodos(Q){if(!askHas(Q,/\bto ?-?dos?\b|\btasks?\b/)||!askHas(Q,/\b(?:left|open|overdue|do i have|due|remaining|still)\b/))return null;
  const od=askHas(Q,/\boverdue\b/),P=askPeriod(Q,true),t=today(),L=S.todos.filter(x=>!x.done&&(!od||(x.due&&x.due<t))&&(!P||askIn(P,x.due||""))).sort((a,b)=>(a.due||"9")<(b.due||"9")?-1:1);
  Q.s=" ";return {read:"To-dos · "+(od?"overdue":"open")+(P?" · "+P.l:""),big:askPl(L.length,"to-do"),sub:L.length?"":"All clear.",rows:L.slice(0,6).map(x=>[x.text,x.due?askDate(x.due):"no date"]),tab:"todo"}}
/* "what did I do yesterday?": the day's log, using the PDF report's sections (never your private reflections) */
function askDaySum(Q,P){if(!P||!P.day||!askHas(Q,/\bwhat (?:did|have) i (?:do|done|get done|been doing)\b|\bhow was\b|\bmy day\b/)||askLeft(Q).length)return null;
  const R=Object.values(RP_SEC).filter(s=>!s.priv).map(s=>{const x=s.day(P.a);return x&&[s.n,x.sum]}).filter(Boolean);
  return {read:"Your day · "+P.l,big:R.length?askDate(P.a):"Nothing logged",sub:"",rows:R,tab:"stats",wide:true}}

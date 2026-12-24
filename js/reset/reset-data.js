/* ---------- Sunday reset: the lists behind it (2026-12-24) ----------
   A short walkthrough that clears old to-dos and sets up the week. S.sunr = {[Sunday the week starts on]:{at,wins:[{t,d}]}}.
   Everything else it does (finishing, moving, adding to-dos) goes straight into the normal to-do list as you tap. */
const SUN_OLD=7,SUN_WINS=3;
/* the week being set up: this one, or from Saturday the one that's about to start */
const sunKey=()=>{const t=today(),w=wkOf(t);return parseD(t).getDay()===6?addDays(w,7):w};
const sunOf=k=>(S.sunr||{})[k]||null;
const sunDays=k=>{const t=today();return winDays({a:t>k?t:k,b:addDays(k,6)})};
const sunBefore=k=>({a:addDays(k,-7),b:addDays(k,-1)});
const sunDay=d=>d===today()?"Today":parseD(d).toLocaleDateString(undefined,{weekday:"long"});

/* old = overdue, or sitting there for a week with no date */
const sunOld=kept=>todoSort(S.todos.filter(x=>!x.done&&!kept.includes(x.id)&&(x.due?x.due<today():!(+x.at>Date.now()-SUN_OLD*864e5))));
const sunNoDay=()=>todoSort(S.todos.filter(x=>!x.done&&!x.due));
/* tests and assignments due by the end of next week that have no to-do yet, so no time set aside */
const sunNoWork=k=>S.events.filter(e=>linkable(e)&&!e.done&&e.date>=today()&&e.date<=addDays(k,13)&&!S.todos.some(t=>t.ev===e.id)).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
const sunLoad=d=>S.todos.filter(t=>!t.done&&t.due===d).length+S.events.filter(e=>!e.done&&e.date===d).length;

function sunMove(id,due){const x=find("todos",id);if(!x||x.due===due)return;todoMoveOff(x,due);
  if(due&&x.miss)x.miss=x.miss.filter(d=>d!==due);
  if(!due&&x.gid){S.gcalDel.push(x.gid);x.gid="";x.gsig=""}
  x.due=due}
function sunWork(id,due){const e=find("events",id);if(!e)return;
  S.todos.push({id:uid(),text:("Work on "+e.title).slice(0,200),due,subjectId:subj(e.subjectId)?e.subjectId:"",pri:false,done:false,doneOn:"",at:Date.now(),ev:e.id})}
function sunDrop(ids){const L=S.todos.filter(x=>ids.includes(x.id));todoArchive(L);L.forEach(x=>{if(x.gid)S.gcalDel.push(x.gid)});S.todos=S.todos.filter(x=>!ids.includes(x.id))}

/* Spread them out: each thing goes on the emptiest day left, before it's due, and off your break days if it can */
function sunSpread(k){const days=sunDays(k),load={};days.forEach(d=>load[d]=sunLoad(d)+(brOn(S,d)?20:0));
  const pick=last=>{const ok=days.filter(d=>d<last),L=ok.length?ok:days.slice(0,1);return L.reduce((a,d)=>load[d]<load[a]?d:a,L[0])};
  let n=0;const put=(d,fn)=>{load[d]++;fn(d);n++};
  sunNoWork(k).forEach(e=>put(pick(e.date),d=>sunWork(e.id,d)));
  sunNoDay().forEach(x=>put(pick("9999"),d=>sunMove(x.id,d)));
  return n}

/* ideas for the week's three wins, from what's really coming up */
function sunIdeas(k){const end=addDays(k,6),I=[];
  S.events.filter(e=>!e.done&&e.type==="test"&&e.date>=today()&&e.date<=addDays(end,3)).slice(0,2).forEach(e=>I.push("Be ready for "+e.title));
  const g=gymDays(S,sunBefore(k));I.push(`Gym ${Math.min(6,Math.max(2,g+1))} days`);
  S.goals.filter(x=>+x.cur<+x.target).slice(0,2).forEach(x=>I.push("Move forward on "+x.title));
  I.push("In bed on time 5 nights");return I.map(x=>x.slice(0,80)).slice(0,5)}

/* ---------- goals: what Duo can count by itself ----------
   A goal with g.src set to one of these keys never needs updating: its number comes from what you already log.
   n: name in the form, unit: what it counts, tab: where you log it, opt: the choices for "which one" (saved in g.sub),
   any: the label for all of them together, v(X, window, sub): the number for a window of days {a,b}.
   level: it's a number that stands somewhere (a max, a grade) instead of adding up. day: at most one a day. */
const golNames=L=>[...new Set(L.filter(Boolean))].map(x=>[x,x]);
const golMoves=(X,w)=>movesOf(X).filter(m=>inWin(m.date,w));
const golHours=(X,w,cat,id)=>timeIn(X,w,e=>e.cat===cat&&(!id||e.subjectId===id))/36e5;
const GOL_SRC={
  study:{n:"Study time",unit:"hours",tab:"study",any:"Any subject",opt:X=>X.subjects.map(s=>[s.id,s.name]),v:(X,w,id)=>golHours(X,w,"Study",id)},
  practice:{n:"Skill practice time",unit:"hours",tab:"skills",any:"Any skill",has:X=>X.skills.length>0,opt:X=>X.skills.map(s=>[s.id,s.name]),v:(X,w,id)=>golHours(X,w,"Skill",id)},
  skill:{n:"Skill check-ins",unit:"check-ins",tab:"skills",any:"Any skill",opt:X=>X.skills.map(s=>[s.id,s.name]),v:(X,w,id)=>X.skills.filter(s=>!id||s.id===id).reduce((a,s)=>a+Object.keys(s.days||{}).filter(d=>inWin(d,w)).length,0)},
  todos:{n:"To-dos finished",unit:"to-dos",tab:"todo",v:(X,w)=>X.todos.filter(t=>t.done&&inWin(t.doneOn,w)).length},
  grade:{n:"Class grade",unit:"%",tab:"grades",level:1,opt:X=>((X.grades||{}).courses||[]).map(c=>[c.id,c.name]),v:(X,w,id)=>{const c=((X.grades||{}).courses||[]).find(c=>c.id===id);return c?courseGrade(c,"actual"):null}},
  gym:{n:"Workout days",unit:"days",tab:"gym",day:1,v:(X,w)=>gymDays(X,w)},
  move:{n:"Workout minutes",unit:"minutes",tab:"gym",any:"Any kind",opt:()=>Object.entries(MOVES).map(([k,m])=>[k,m.l]),v:(X,w,k)=>golMoves(X,w).filter(m=>!k||m.kind===k).reduce((a,m)=>a+(+m.min||0),0)},
  dist:{n:"Distance",unit:X=>X.unit==="lb"?"mi":"km",tab:"gym",any:"All cardio",opt:X=>golNames(MOVES.cardio.types),v:(X,w,t)=>golMoves(X,w).filter(m=>!t||m.type===t).reduce((a,m)=>a+(+m.dist||0),0)},
  lift:{n:"Heaviest lift",unit:X=>X.unit,tab:"gym",level:1,opt:X=>golNames(X.sets.map(s=>s.ex).concat(Object.keys(PARTS).flatMap(p=>exList(p,X)))),v:(X,w,ex)=>X.sets.filter(s=>s.ex===ex&&s.date<=w.b).reduce((a,s)=>Math.max(a,+s.w||0),0)},
  sleep:{n:"Nights with enough sleep",unit:"nights",tab:"sleep",day:1,v:(X,w)=>X.sleep.filter(e=>inWin(e.date,w)&&sleepHrs(e)>=(+X.sleepGoal||8)).length},
  water:{n:"Water goal days",unit:"days",tab:"food",day:1,v:(X,w)=>waterDays(X,w)},
  protein:{n:"Protein goal days",unit:"days",tab:"food",day:1,v:(X,w)=>{const d={};X.food.forEach(f=>{if(inWin(f.date,w))d[f.date]=(d[f.date]||0)+(+f.p||0)});return Object.values(d).filter(p=>p>=(+(X.foodGoal||{}).p||150)).length}},
};
const golSrc=g=>GOL_SRC[g.src]||null;
const golUnitOf=(k,X)=>{const u=GOL_SRC[k].unit;return typeof u==="function"?u(X):u};
/* "Study time · Chemistry" */
function golSrcName(g,X){const s=golSrc(g);if(!s)return "";const o=s.opt&&g.sub&&s.opt(X).find(x=>x[0]===g.sub);return s.n+(o?" · "+o[1]:"")}

/* ---------- Your trailer: best moments ----------
   Things that really happened that month, best first. Each one is {d: day, k: small line on top, t: headline, s: detail}. */
const trOn=d=>parseD(d).toLocaleDateString(undefined,{month:"long",day:"numeric"});
function trMoments(D){return [trBucket(D),trLift(D),trStreak(D),trLongest(D),trTests(D),trTodoDay(D),trFullDay(D)].filter(Boolean).slice(0,4)}

/* something off the list you share with your duo */
function trBucket(D){
  const L=bucketAll().map(b=>({b,x:b.did.map(v=>({...v,d:dayOf(v.at)})).find(v=>inWin(v.d,D.w))})).filter(o=>o.x).sort((a,b)=>b.x.at-a.x.at)[0];
  return L?{d:L.x.d,k:"Off the bucket list",t:L.b.text,s:L.x.note?"“"+L.x.note+"”":trOn(L.x.d)}:null}

/* a lift that beat everything before it: earlier months if there are any, otherwise the first day of the month you did it */
function trLift(D){
  const by={};S.sets.forEach(s=>{if(+s.w>0&&+s.r>0&&s.date<=D.w.b)(by[s.ex]=by[s.ex]||[]).push(s)});let best=null;
  for(const ex in by){const L=by[ex].sort((a,b)=>a.date<b.date?-1:1),old=L.filter(s=>s.date<D.w.a),first=L.find(s=>s.date>=D.w.a);if(!first)continue;
    const base=old.length?old:L.filter(s=>s.date===first.date),was=Math.max(...base.map(s=>+s.w)),top=L.filter(s=>s.date>=D.w.a).sort((a,b)=>b.w-a.w)[0],gain=(top.w-was)/was;
    if(gain>0&&(!best||gain>best.gain))best={gain,top,was,ex}}
  return best?{d:best.top.date,k:"New best",t:`${best.ex}, ${+best.top.w}\u00a0${S.unit}`,s:`Up from ${best.was} ${S.unit}`}:null}

/* the longest run of days on one skill, counted inside the month */
function trStreak(D){let best={n:0};
  S.skills.forEach(s=>{let n=0;D.days.forEach(d=>{n=s.days&&s.days[d]?n+1:0;if(n>best.n)best={n,s,d}})});
  return best.n>=5?{d:best.d,k:"Longest streak",t:best.n+" days in a row",s:best.s.name}:null}

function trLongest(D){const x=[...D.ses].sort((a,b)=>b.ms-a.ms)[0];
  return x&&x.ms>=36e5?{d:x.d,k:"Longest session",t:fmtDur(x.ms),s:[(subj(x.e.subjectId)||{}).name,trOn(x.d)].filter(Boolean).join(", ")}:null}

function trTests(D){const t=today(),L=S.events.filter(e=>e.type==="test"&&inWin(e.date,D.w)&&(e.date<t||e.done)).sort((a,b)=>a.date<b.date?-1:1);
  return L.length?{d:L[L.length-1].date,k:"Behind you now",t:L.length===1?L[0].title:L.length+" tests",s:L.length===1?trOn(L[0].date):"Last one: "+L[L.length-1].title}:null}

function trTodoDay(D){const n=Math.max(...D.todo),d=D.days[D.todo.indexOf(n)];
  return n>=5?{d,k:"Most done in a day",t:n+" to-dos",s:trOn(d)}:null}

/* the day the most different things got done */
function trFullDay(D){let best={n:0};
  D.days.forEach((d,i)=>{const L=[D.study[i]&&"studied",D.gym[i]&&"trained",D.skill[i]&&"practised",D.todo[i]&&"cleared to-dos",D.sleep[i]>=7&&"slept "+D.sleep[i].toFixed(1)+"h"].filter(Boolean);if(L.length>best.n)best={n:L.length,d,L}});
  return best.n>=4?{d:best.d,k:"Your fullest day",t:trOn(best.d),s:best.L.join(", ").replace(/^./,c=>c.toUpperCase())}:null}

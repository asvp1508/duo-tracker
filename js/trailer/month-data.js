/* ---------- Your trailer: one month's numbers ----------
   A month is a key like "2026-12". Everything is worked out from your own logs when you press play, nothing new is stored.
   Left out on purpose: Reflect, money, calories and anything about your duo except the time you studied together,
   because the finished video is made to be shared. */
const trWord=(k,o)=>parseD(k+"-01").toLocaleDateString(undefined,{month:"long",...o});
const trEnd=k=>{const [y,m]=k.split("-").map(Number);return k+"-"+pad(new Date(y,m,0).getDate())};
function trWin(k){const t=today(),end=trEnd(k),a=k+"-01";return {a:a<STATS_FROM&&end>=STATS_FROM?STATS_FROM:a,b:end>t?t:end}}
/* months you can play, newest first */
function trMonths(){const out=[];for(let k=today().slice(0,7);k>=STATS_FROM.slice(0,7)&&out.length<24;){out.push(k);k=addDays(k+"-01",-1).slice(0,7)}return out}
const trPlural=(n,one,many)=>n===1?one:many||one+"s";

function trData(k){
  const w=trWin(k),days=winDays(w),at=Object.fromEntries(days.map((d,i)=>[d,i])),row=()=>days.map(()=>0);
  const study=row(),gym=row(),todo=row(),skill=row(),sleep=row(),bySub={},ses=[];
  S.time.forEach(e=>{if(e.cat!=="Study"||!e.end||e.end<=e.start)return;const i=at[dayOf(e.start)];if(i==null)return;
    const ms=entryMs(e);study[i]+=ms;ses.push({e,ms,d:days[i]});bySub[e.subjectId]=(bySub[e.subjectId]||0)+ms});
  const add=(r,d,n=1)=>{if(at[d]!=null)r[at[d]]+=n};
  S.sets.forEach(s=>add(gym,s.date));movesOf(S).forEach(m=>{if(m.kind!=="meditate")add(gym,m.date)});
  S.todos.forEach(t=>{if(t.done&&t.doneOn)add(todo,t.doneOn)});
  S.skills.forEach(s=>Object.keys(s.days||{}).forEach(d=>{if(s.days[d])add(skill,d)}));
  S.sleep.forEach(e=>{if(at[e.date]!=null)sleep[at[e.date]]=sleepHrs(e)});
  const sum=r=>r.reduce((a,b)=>a+b,0),on=r=>r.filter(v=>v>0).length,tot=sum(study),bi=study.indexOf(Math.max(...study));
  const subs=Object.entries(bySub).map(([id,ms])=>{const s=subjOf(S,id)||{name:"Other"};return {n:s.name,ms,c:/^#[0-9a-f]{6}$/i.test(s.color)?s.color:"#8fb0ff"}}).sort((a,b)=>b.ms-a.ms);
  const from=dayBegin(w.a),to=dayBegin(addDays(w.b,1));
  const duo=buddyIds().map(id=>({id,n:firstName(id),ms:overlapMs(S,buddies[id],from,to),locks:trLocks(id,w)})).sort((a,b)=>b.ms-a.ms)[0]||null;
  const D={k,w,days,study,gym,todo,skill,sleep,ses,subs,tot,bi,duo,now:k===today().slice(0,7),studyDays:on(study),gymDays:on(gym),todos:sum(todo),
    checks:sum(skill),nights:on(sleep),avg:on(sleep)?sum(sleep)/on(sleep):0,cards:days.map(d=>+(S.cardLog||{})[d]||0)};
  D.cardN=sum(D.cards);D.water=days.map(d=>+S.water[d]>=(S.waterGoal||8)?1:0);D.waterN=sum(D.water);
  D.cuts=trCuts(D);D.moments=trMoments(D);
  /* a couple of lonely numbers isn't a trailer yet */
  D.ready=[tot>=36e5,D.cuts.length>=2,D.moments.length>=2,duo&&duo.ms>=36e5].filter(Boolean).length>=2;
  return D}
/* Today and Stats ask this on every tap, so it's only worked out again after something changed */
let trReadyMemo={};
function trReady(k){const v=[me,S.updated,today()].join();if(trReadyMemo.v!==v)trReadyMemo={v};return trReadyMemo[k]??(trReadyMemo[k]=trData(k).ready)}
function trLocks(id,w){try{const L=lkInfo(id).days;return Object.keys(L).filter(d=>inWin(d,w)&&L[d]>=LK_MIN).length}catch(e){return 0}}

/* the quick cuts: a number, what it is, and the days it happened on */
function trCuts(D){
  return [
    [D.gymDays>=2,D.gymDays,"days you trained",D.gym],
    [D.nights>=4&&D.avg>=6,D.avg.toFixed(1),"hours of sleep a night",D.sleep],
    [D.todos>=5,D.todos,"to-dos finished",D.todo],
    [D.checks>=5,D.checks,"skill check-ins",D.skill],
    [D.cardN>=20,D.cardN,"flashcards reviewed",D.cards],
    [D.waterN>=4,D.waterN,"days you hit your water goal",D.water]
  ].filter(x=>x[0]).slice(0,4).map(([,n,l,r])=>({n:String(n),l,r}))}

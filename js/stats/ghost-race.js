/* ---------- race a ghost of your past self (2026-12-24): the maths ----------
   This month so far against last month up to the same point, on study, gym and sleep. Nothing is stored: it all comes
   from the logs. The ghost starts on its first logged day, so a month that began on the 7th isn't raced with 6 empty
   days. Until last month has GR_MIN days of logs, the race is this week against last week. */
const GR_MIN=7;
const grSpan=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5);
/* the first day anything raced was logged (never before the app's first real day) */
function grFirst(X){let f="";const see=d=>{if(d&&(!f||d<f))f=d};
  X.time.forEach(e=>{if(e.cat==="Study")see(dayOf(e.start,X))});X.sets.forEach(s=>see(s.date));movesOf(X).forEach(m=>{if(m.kind!=="meditate")see(m.date)});X.sleep.forEach(e=>see(e.date));
  return f&&f<STATS_FROM?STATS_FROM:f}
/* which two stretches race: {kind, a: my first day, n: days into it, len, ga..gb: the ghost's stretch, gd: the ghost's day now} */
function grLap(X){const t=today(X),first=grFirst(X);if(!first)return null;
  const lap=(kind,a,end,ga,gb)=>{const n=grSpan(a,t),same=addDays(ga,n);return {kind,a,t,n,len:grSpan(a,end)+1,ga,gb,over:same>gb,gd:same>gb?gb:same}};
  const m1=t.slice(0,8)+"01",pb=addDays(m1,-1),p1=pb.slice(0,8)+"01",ga=first>p1?first:p1;
  if(ga<=pb&&grSpan(ga,pb)+1>=GR_MIN){const x=parseD(m1);x.setMonth(x.getMonth()+1);return lap("month",m1,addDays(dk(x),-1),ga,pb)}
  const w=wkOf(t),lw=addDays(w,-7);return first<=lw?lap("week",w,addDays(w,6),lw,addDays(w,-1)):null}
/* study between two moments, cutting a session that crosses the edge */
const grStudy=(X,from,to)=>X.time.concat(X.timer?[X.timer]:[]).reduce((t,e)=>e.cat==="Study"?t+Math.max(0,Math.min(to,e.end||Date.now())-Math.max(from,e.start)):t,0);
/* one lane: mine and ghost are the values now, at and gat are places on the track (0 to 1), up is 1 ahead, 0 level, -1 behind */
function grLanes(X,L){const now=Date.now(),end=dayBegin(addDays(L.gb,1),X),g0=dayBegin(L.ga,X);
  /* the ghost's clock: same day of the race, same time of day */
  const cut=L.over?end:Math.min(end,dayBegin(L.gd,X)+now-dayBegin(L.t,X));
  const at=(v,f)=>Math.min(1,f?v/f:v?1:0),sign=(a,b,min)=>Math.abs(a-b)<min?0:a>b?1:-1,mine={a:L.a,b:L.t},ghost={a:L.ga,b:L.gd},whole={a:L.ga,b:L.gb};
  const s=grStudy(X,dayBegin(L.a,X),now),gs=grStudy(X,g0,cut),sf=grStudy(X,g0,end),d=gymDays(X,mine),gd=gymDays(X,ghost),df=gymDays(X,whole);
  /* sleep is an average, and hours past your own target don't win anything */
  const goal=+X.sleepGoal||8,z=sleepAvg(X,mine),gz=sleepAvg(X,ghost),cap=v=>Math.min(v,goal);
  return [{k:"study",n:"Study",mine:s,ghost:gs,fin:sf,at:at(s,sf),gat:at(gs,sf),up:sign(s,gs,6e4)},
    {k:"gym",n:"Gym days",mine:d,ghost:gd,fin:df,at:at(d,df),gat:at(gd,df),up:sign(d,gd,1)},
    {k:"sleep",n:"Sleep",mine:z,ghost:gz,fin:goal,at:at(z,goal),gat:at(gz,goal),up:sign(cap(z),cap(gz),.05),out:!z||!gz}]}

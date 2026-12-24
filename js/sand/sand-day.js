/* ---------- Day in sand: turns today's logs into one run of time from the start of the day until now ----------
   sandDay(X) gives {from, now, span, runs:[{a,b,k,sub,run}]}: a and b are milliseconds since the day started, k is a category
   ("" = nothing tracked), sub is a study subject's name. Runs touch each other, so they add up to exactly the time that has gone. */
const SAND_PLAIN=[.72,.53,.33],SAND_COLS={Study:[.46,.065,.035],Class:[.04,.25,.27],Gym:[.16,.23,.07],Work:[.30,.125,.045],Sleep:[.05,.065,.20],Social:[.72,.24,.30],"Phone / screens":[.045,.042,.05],Chores:[.80,.36,.03],Other:[.74,.70,.62]};
const sandCol=k=>SAND_COLS[k]||(k?SAND_COLS.Other:SAND_PLAIN);
const sandHex=k=>"rgb("+sandCol(k).map(v=>Math.round(255*Math.pow(v,1/2.2))).join()+")";
/* Time typed in by hand is stored as starting at exactly noon, since the form only asks how long. */
const sandUntimed=e=>e.end&&e.start%6e4===0&&new Date(e.start).getHours()===12&&new Date(e.start).getMinutes()===0;
function sandDay(X){
  const day=today(X),from=dayBegin(day,X),end=dayBegin(addDays(day,1),X),now=Math.min(Date.now(),end),span=end-from,mins=Math.max(1,Math.round((now-from)/6e4)),slot=new Array(mins).fill(null);
  const put=(a,b,v)=>{for(let i=Math.max(0,Math.round((a-from)/6e4)),n=Math.min(mins,Math.round((b-from)/6e4));i<n;i++)slot[i]=v};
  const val=e=>({k:e.cat||"Other",sub:e.cat==="Study"&&subjOf(X,e.subjectId)?subjOf(X,e.subjectId).name:""});
  for(const e of X.sleep||[]){if(e.date!==dk(new Date(from))||!e.bed||!e.wake)continue;const w=parseD(e.date),[h,m]=e.wake.split(":").map(Number);w.setHours(h,m||0);put(w.getTime()-sleepHrs(e)*36e5,w.getTime(),{k:"Sleep",sub:""})}
  const all=(X.time||[]).filter(e=>e.start<end&&(e.end||now)>from).sort((a,b)=>a.start-b.start),timed=all.filter(e=>!sandUntimed(e));
  for(const e of timed)put(e.start,e.end||now,val(e));
  if(X.timer&&X.timer.start)put(X.timer.start-(X.timer.acc||0),now,{...val(X.timer),run:true});
  /* hand-typed time has no real clock time, so it goes into the latest untracked minutes */
  for(const e of all.filter(sandUntimed)){let n=Math.round((e.end-e.start)/6e4);const v=val(e);for(let i=mins-1;i>=0&&n>0;i--)if(!slot[i]){slot[i]=v;n--}}
  const runs=[];for(let i=0;i<mins;i++){const v=slot[i]||{k:"",sub:""},l=runs[runs.length-1];if(l&&l.k===v.k&&l.sub===v.sub&&l.run===!!v.run)l.b=(i+1)*6e4;else runs.push({a:i*6e4,b:(i+1)*6e4,k:v.k,sub:v.sub,run:!!v.run})}
  runs[runs.length-1].b=now-from;
  return {from,now,span,runs}}
/* Biggest first, with untracked time last. */
function sandTotals(D,till=Infinity){const m=new Map();for(const r of D.runs){const t=Math.min(r.b,till)-r.a;if(t>0)m.set(r.k,(m.get(r.k)||0)+t)}
  return [...m].map(([k,ms])=>({k,ms})).sort((a,b)=>(!a.k)-(!b.k)||b.ms-a.ms)}

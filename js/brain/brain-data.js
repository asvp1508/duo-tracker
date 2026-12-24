/* ---------- brain check: scores, your usual, and sleep (2026-12-24) ----------
   S.brain = [{d: app day, at, ms: median reaction, f: fastest, sl: slips (over half a second), e: tapped too early, n: taps, k: "t" touch | "m" mouse or keyboard}].
   Lives in your own doc like everything else, one save per round, at most BC_DAY rounds a day. Touch screens and laptops
   answer at different speeds, so scores are only ever compared with rounds on the same kind of device. */
const BC_DAY=3,BC_KEEP=400,BC_SLIP=500,BC_MIN=5,BC_USUAL=3;
const bcList=X=>Array.isArray((X||S).brain)?(X||S).brain.filter(r=>r&&r.d&&+r.ms>0):[];
const bcMid=a=>{const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const bcAvg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const bcOf=(X,d)=>bcList(X).filter(r=>r.d===d).sort((a,b)=>a.at-b.at);
/* the first round of each day: later ones are warmed up, so they'd make a bad night look fine */
function bcFirsts(X,k){const by={};bcList(X).slice().sort((a,b)=>a.at-b.at).forEach(r=>{if(r.k===k&&!by[r.d])by[r.d]=r});return Object.values(by).sort((a,b)=>a.d<b.d?-1:1)}
/* the device you've used on most days */
const bcMain=X=>bcFirsts(X,"m").length>bcFirsts(X,"t").length?"m":"t";
const bcDev=k=>k==="t"?"touch screen":"laptop";
/* taps = reaction times in ms; a sun nobody tapped counts as BC_MISS. null when there are too few real taps to mean anything */
const BC_MISS=1500;
function bcScore(taps,early){const real=taps.filter(t=>t<BC_MISS);if(real.length<BC_MIN)return null;
  return {ms:Math.round(bcMid(taps)),f:Math.round(Math.min(...real)),sl:taps.filter(t=>t>BC_SLIP).length,e:early,n:taps.length}}
/* against your usual = the middle of your earlier days on this kind of device, last 30 days */
function bcJudge(r,X){const from=addDays(r.d,-30),old=bcFirsts(X,r.k).filter(x=>x.d<r.d&&x.d>=from);
  if(old.length<BC_USUAL)return {need:BC_USUAL-old.length};
  const usual=Math.round(bcMid(old.map(x=>x.ms))),pct=Math.round((r.ms/usual-1)*100);
  return {usual,pct,w:pct<=-6?"sharp":pct>=8?"slow":"usual"}}
const bcSleptOn=(X,d)=>{const e=(X||S).sleep.find(s=>s.date===d&&s.bed&&s.wake);return e?sleepHrs(e):null};
/* nights near your target against short ones (more than an hour under it) */
function bcSleep(X){X=X||S;const k=bcMain(X),goal=+X.sleepGoal||8,cut=goal-1;
  const pts=bcFirsts(X,k).map(r=>({d:r.d,ms:r.ms,h:bcSleptOn(X,r.d)})).filter(p=>p.h!=null).slice(-60);
  const S1=pts.filter(p=>p.h<cut),S2=pts.filter(p=>p.h>=cut),ok=S1.length>=3&&S2.length>=3;
  return {k,goal,cut,pts,short:S1.length,rested:S2.length,...(ok?{a:Math.round(bcAvg(S1.map(p=>p.ms))),b:Math.round(bcAvg(S2.map(p=>p.ms)))}:{})}}
/* saves a round; false when today already has BC_DAY of them */
function bcSave(r){if(bcOf(S,r.d).length>=BC_DAY)return false;
  change(()=>{const old=addDays(r.d,-14),seen={};
    S.brain=bcList(S).concat(r).filter(x=>{const id=x.d+x.k,dup=seen[id];seen[id]=1;return x.d>=old||!dup}).slice(-BC_KEEP)});return true}

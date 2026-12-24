/* ---------- brain check: scores, your usual, and sleep (2026-12-24) ----------
   S.brain = [{d: app day, at, ms: median reaction, f: fastest, sl: slips (over half a second), e: tapped too early, n: taps, k: "t" touch | "m" mouse or keyboard}].
   Lives in your own doc like everything else, one save per round, at most BRC_DAY rounds a day. Touch screens and laptops
   answer at different speeds, so scores are only ever compared with rounds on the same kind of device. */
const BRC_DAY=3,BRC_KEEP=400,BRC_SLIP=500,BRC_MIN=5,BRC_USUAL=3;
const brcList=X=>Array.isArray((X||S).brain)?(X||S).brain.filter(r=>r&&r.d&&+r.ms>0):[];
const brcMid=a=>{const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const brcAvg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const brcOf=(X,d)=>brcList(X).filter(r=>r.d===d).sort((a,b)=>a.at-b.at);
/* the first round of each day: later ones are warmed up, so they'd make a bad night look fine */
function brcFirsts(X,k){const by={};brcList(X).slice().sort((a,b)=>a.at-b.at).forEach(r=>{if(r.k===k&&!by[r.d])by[r.d]=r});return Object.values(by).sort((a,b)=>a.d<b.d?-1:1)}
/* the device you've used on most days */
const brcMain=X=>brcFirsts(X,"m").length>brcFirsts(X,"t").length?"m":"t";
const brcDev=k=>k==="t"?"touch screen":"laptop";
/* taps = reaction times in ms; a sun nobody tapped counts as BRC_MISS. null when there are too few real taps to mean anything */
const BRC_MISS=1500;
function brcScore(taps,early){const real=taps.filter(t=>t<BRC_MISS);if(real.length<BRC_MIN)return null;
  return {ms:Math.round(brcMid(taps)),f:Math.round(Math.min(...real)),sl:taps.filter(t=>t>BRC_SLIP).length,e:early,n:taps.length}}
/* against your usual = the middle of your earlier days on this kind of device, last 30 days */
function brcJudge(r,X){const from=addDays(r.d,-30),old=brcFirsts(X,r.k).filter(x=>x.d<r.d&&x.d>=from);
  if(old.length<BRC_USUAL)return {need:BRC_USUAL-old.length};
  const usual=Math.round(brcMid(old.map(x=>x.ms))),pct=Math.round((r.ms/usual-1)*100);
  return {usual,pct,w:pct<=-6?"sharp":pct>=8?"slow":"usual"}}
const brcSleptOn=(X,d)=>{const e=(X||S).sleep.find(s=>s.date===d&&s.bed&&s.wake);return e?sleepHrs(e):null};
/* nights near your target against short ones (more than an hour under it) */
function brcSleep(X){X=X||S;const k=brcMain(X),goal=+X.sleepGoal||8,cut=goal-1;
  const pts=brcFirsts(X,k).map(r=>({d:r.d,ms:r.ms,h:brcSleptOn(X,r.d)})).filter(p=>p.h!=null).slice(-60);
  const S1=pts.filter(p=>p.h<cut),S2=pts.filter(p=>p.h>=cut),ok=S1.length>=3&&S2.length>=3;
  return {k,goal,cut,pts,short:S1.length,rested:S2.length,...(ok?{a:Math.round(brcAvg(S1.map(p=>p.ms))),b:Math.round(brcAvg(S2.map(p=>p.ms)))}:{})}}
/* saves a round; false when today already has BRC_DAY of them */
function brcSave(r){if(brcOf(S,r.d).length>=BRC_DAY)return false;
  change(()=>{const old=addDays(r.d,-14),seen={};
    S.brain=brcList(S).concat(r).filter(x=>{const id=x.d+x.k,dup=seen[id];seen[id]=1;return x.d>=old||!dup}).slice(-BRC_KEEP)});return true}

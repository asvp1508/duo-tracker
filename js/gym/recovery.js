/* ---------- muscle recovery: working out green, yellow or red ----------
   Sets only have a date, so this counts in days. One day's work on a muscle needs: up to 3 sets = 1 day,
   4 to 9 sets = 2 days, 10 or more = 3 days. Training it again before it's ready adds on top (at most 4 days).
   Days still needed: 2 or more = red, 1 = yellow, none = green. Cardio and sports count one set per 10 minutes,
   more when hard and less when easy. Nothing is stored: it all comes from the sets and workouts already logged. */
const RC_L={red:"Rest",yellow:"Almost",green:"Ready"},RC_MAX=4,RC_BACK=14;
const rcNeed=n=>n<1?0:n<4?1:n<10?2:3;
function rcWork(X){const t=today(X),from=addDays(t,-RC_BACK),W={};
  const at=(d,m)=>{const k=W[m]=W[m]||{};return k[d]=k[d]||{load:0,main:0,help:0,moves:[]}},ok=d=>d>from&&d<=t;
  X.sets.forEach(s=>{if(!ok(s.date))return;const [a,b]=rcExMuscles(s);
    a.forEach(m=>{const w=at(s.date,m);w.load++;w.main++});b.forEach(m=>{const w=at(s.date,m);w.load+=.5;w.help++})});
  movesOf(X).forEach(v=>{const L=RC_MOVE[v.type];if(!L||!ok(v.date))return;const n=(+v.min||0)/10*({Easy:.5,Hard:1.5}[v.int]||1);
    L.split(" ").forEach(m=>{const w=at(v.date,m);w.load+=n;w.moves.push(v)})});
  return W}
/* {chest:{left,state,last,w}}: days still needed, the colour, and the last day that muscle did real work */
function recovery(X){X=X||S;const t=today(X),W=rcWork(X),R={};
  Object.keys(RC_M).forEach(m=>{let left=0,last="",extra=false;
    for(let d=addDays(t,-RC_BACK);d<=t;d=addDays(d,1)){left=Math.max(0,left-1);const w=(W[m]||{})[d],n=w?rcNeed(w.load):0;if(n){extra=left>0;left=Math.min(RC_MAX,left+n);last=d}}
    R[m]={left,state:left>1?"red":left?"yellow":"green",last,extra,w:last?W[m][last]:null}});
  return R}
/* a body part is only as ready as its most tired muscle */
function rcPart(p,R){const L=p==="Full body"?[]:RC_PART[p]||[];return L.length?L.reduce((a,m)=>R[m].left>R[a].left?m:a,L[0]):""}
const rcDay=d=>parseD(d).toLocaleDateString(undefined,{weekday:"long"});
const rcReady=r=>r.left===1?"tomorrow":rcDay(addDays(today(S),r.left));
const rcSets=n=>n+" set"+(n===1?"":"s");
function rcWhy(r){const w=r.w,n=-daysUntil(r.last,S),when=n===0?"today":n===1?"yesterday":"on "+rcDay(r.last);
  const what=w.main?rcSets(w.main):w.help?"helped on "+rcSets(w.help):w.moves.map(v=>(+v.min||0)+" min "+v.type.toLowerCase()).join(", ");
  return what+" "+when+(r.extra?", on top of earlier work":"")}

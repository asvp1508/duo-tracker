/* ---------- gym: changing logged weights between kg and lb (Jan 2) ----------
   A set used to be only a number, so switching the unit in Settings changed the label and not the weight. Now each set
   keeps the unit it was logged in (s.u). Sets from before that have no u: on lb they're offered once, and the person says
   which ones were really kg. After that every set has a u, so nothing can be changed twice.
   s.was=[old number, old unit] is what Undo puts back. S.unitFix={at,n,to} is the last time it was done. */
const KG_LB=2.2046226218;
const unHalf=n=>Math.round(n*2)/2;
/* to the nearest half, like the weight box */
const unTo=(w,to)=>unHalf(to==="lb"?+w*KG_LB:+w/KG_LB);
const unOther=u=>u==="lb"?"kg":"lb";
function unSets(X){X=X||S;return X.sets.filter(s=>+s.w>0&&(s.u?s.u!==X.unit:X.unit==="lb"&&!X.unitFix))}
const unGoals=X=>(X||S).goals.filter(g=>g.src==="lift"&&g.unit===unOther((X||S).unit)&&+g.target>0);
/* back to the exact old number when that's where it came from, so kg to lb to kg never drifts */
const unNew=(x,k,to)=>x.was&&x.was[1]===to&&x[k]===unTo(x.was[0],unOther(to))?x.was[0]:unTo(x[k],to);
/* off = the ids left unticked: their number is already right, so they only get the unit */
function unConvert(off){if(!unSets().length)return;const to=S.unit,from=unOther(to);let n=0;
  const one=(x,k,u)=>{if(off[x.id]){x[u]=to;x.kept=1;return}const w=unNew(x,k,to);x.was=[x[k],from];x[k]=w;x[u]=to;n++};
  const goals=unGoals();unSets().forEach(s=>one(s,"w","u"));goals.forEach(g=>one(g,"target","unit"));
  S.unitFix={at:Date.now(),n,to}}
/* a set you changed by hand since then keeps your number */
function unUndo(){const to=S.unitFix.to;
  const back=(x,k,u)=>{if(x.kept){if(k==="w")delete x[u];else x[u]=unOther(to)}else if(x.was&&x[u]===to&&x[k]===unTo(x.was[0],to)){x[k]=x.was[0];x[u]=x.was[1]}else return;delete x.was;delete x.kept};
  S.sets.forEach(s=>back(s,"w","u"));S.goals.forEach(g=>back(g,"target","unit"));delete S.unitFix}

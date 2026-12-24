/* ---------- next set (2026-12-24): the weight and reps to try, based on last time ----------
   Reps go up first, then weight. Reps sit in a range (up to 6, 7 to 12, or 13 to 20). Try one more rep than the same
   set last time; once every set at your top weight reaches the top of its range, add weight and start the range again.
   A muscle that's still red: match last time instead. Three weeks or more away: 10% lighter. Later sets today never
   ask for more than the set you just did. Weight 0 is bodyweight, so only reps go up. */
const NS_BANDS=[[4,6],[8,12],[12,20]],NS_AWAY=21;
const nsBand=r=>NS_BANDS.find(b=>r<=b[1])||NS_BANDS[2];
const nsLower=ex=>rcExMuscles({ex})[0].some(m=>m==="quads"||m==="glutes"||m==="hams");
/* the smallest jump that makes sense with real plates and dumbbells */
function nsStep(ex,w,unit){const big=nsLower(ex);return unit==="lb"?(w<30?2.5:big&&w>=100?10:5):(w<15?1:big&&w>=60?5:2.5)}
/* null when this exercise has never been logged; otherwise {w,r,why,k,last} (k = which set of the day this is) */
function nextSet(X,ex){const n=String(ex||"").trim().toLowerCase(),t=today(X);if(!n)return null;
  const all=X.sets.filter(s=>s.date<=t&&+s.r>0&&String(s.ex).trim().toLowerCase()===n),now=all.filter(s=>s.date===t),old=all.filter(s=>s.date<t);
  if(!old.length){const p=now[now.length-1];return p?{w:+p.w,r:+p.r,k:now.length+1,why:"First day with this one, so match the set you just did."}:null}
  const last=old.reduce((a,s)=>s.date>a?s.date:a,""),day=old.filter(s=>s.date===last),top=Math.max(...day.map(s=>+s.w)),L=day.filter(s=>+s.w===top).map(s=>+s.r);
  const best=Math.max(...L),band=nsBand(best),away=-daysUntil(last,X),step=nsStep(ex,top,X.unit),unit=X.unit;
  const tired=()=>{const R=recovery({...X,sets:X.sets.filter(s=>s.date<t)});return rcExMuscles(old[old.length-1])[0].find(m=>R[m].state==="red")};
  let w=top,why="",aim;
  const m=away>=NS_AWAY?"":tired();
  if(away>=NS_AWAY){w=top?Math.max(step,Math.round(top*.9/step)*step):0;aim=i=>L[Math.min(i,L.length-1)];why=`It's been ${away} days, so ease back in${top?" a bit lighter":""}.`}
  else if(m){aim=i=>L[Math.min(i,L.length-1)];why=`${RC_M[m]} still recovering, so just match last time.`}
  else if(top>0&&L.every(r=>r>=band[1])){w=top+step;aim=()=>band[0];why=`You hit ${band[1]}${best>band[1]?" or more":""} on every set, so add ${step} ${unit}.`}
  else aim=i=>{const r=L[Math.min(i,L.length-1)];return top?Math.min(r+1,Math.max(band[1],r)):r+(r>=30?5:1)};
  const work=now.filter(s=>+s.w>=w*.9),k=work.length;let r=aim(k);
  if(!why)why=r>L[Math.min(k,L.length-1)]?"One step up from the same set last time.":"Same as last time, until your other sets catch up.";
  if(k){const p=work[k-1];if(+p.w!==w){w=+p.w;r=+p.r;why="Match the set you just did."}else if(+p.r<r){r=+p.r;why="Match the set you just did."}}
  return {w,r,k:k+1,why,last,lastTxt:L.length>3&&L.every(r=>r===L[0])?`${L[0]}, ${L.length} sets`:L.join(", "),top}}

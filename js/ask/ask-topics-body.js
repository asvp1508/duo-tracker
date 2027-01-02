/* Ask Duo topics, second half: food, water, gym, then other time and skills. */
const askFoodSum=(k,l,w)=>({k,l,tab:"food",lvl:true,fmt:v=>Math.round(v).toLocaleString("en-US")+w,by:askSum(S.food,f=>f.date,f=>+f[k]||0),goal:+(S.foodGoal||{})[k]||0,
  rows:ok=>askGroup(S.food.filter(f=>ok(f.date)),f=>f.name,f=>+f[k]||0)});
/* things you did or didn't do on a day: counts days, not amounts */
const askDaysOf=(k,l,tab,days,x)=>({k,l,tab,days:true,fmt:askN("day"),by:Object.fromEntries(days.map(d=>[d,1])),...x});
function askGymDays(sets,moves,l,x){return askDaysOf("gym",l,"gym",sets.concat(moves).map(s=>s.date),{sets,...x,
  rows:ok=>askGroup(sets.filter(s=>ok(s.date)),s=>s.ex,()=>1).map(r=>[r[0],r[1],askPl(r[1],"set")]).concat(askGroup(moves.filter(m=>ok(m.date)),m=>m.type||MOVES[m.kind]?.l||"Workout",m=>+m.min||0).map(r=>[r[0],r[1],askDur(r[1])]))})}
function askGym(Q){const T=re=>askTake(Q,re),mv=movesOf(S),timed=askHas(Q,/\b(?:hours?|minutes?|mins?|how long|how much time)\b/);
  const minutes=(L,l)=>({k:"moves",l,tab:"gym",min:true,fmt:askDur,by:askSum(L,m=>m.date,m=>+m.min||0)});
  if(T(/\b(?:miles?|km|kilomet\w+|distance|how far)\b/)){const r=T(/\b(?:run|ran|running)\b/)?["Run"]:askName(Q,[...new Set(mv.map(m=>m.type).filter(Boolean))]),L=mv.filter(m=>+m.dist&&(!r.length||r.includes(m.type))),u=S.unit==="lb"?" mi":" km";
    return {k:"dist",l:(r[0]||"Workout")+" distance",tab:"gym",fmt:v=>+v.toFixed(1)+u,by:askSum(L,m=>m.date,m=>+m.dist)}}
  const kind=[["yoga",/\byoga\b/],["meditate",/\bmeditat\w*\b/],["stretch",/\bstretch\w*\b/],["sport",/\bsports?\b/],["cardio",/\bcardio\b/]].find(k=>T(k[1]));
  if(kind){const L=mv.filter(m=>m.kind===kind[0]);return timed?minutes(L,MOVES[kind[0]].l):askGymDays([],L,MOVES[kind[0]].l)}
  const ran=T(/\bran\b/)?["Run"]:[],ty=ran.concat(askName(Q,[...new Set(mv.map(m=>m.type).filter(Boolean))]));
  if(ty.length){const L=mv.filter(m=>ty.includes(m.type));return timed?minutes(L,ty[0]):askGymDays([],L,ty.join(" + "))}
  const ex=askName(Q,[...new Set(S.sets.map(s=>s.ex).filter(Boolean))]);if(ex.length)return askGymDays(S.sets.filter(s=>ex.includes(s.ex)),[],ex.slice(0,3).join(" + "),{ex});
  const p=T(/\b(chest|back|neck|shoulders?|arms?|legs?|glutes?|core|abs)\b/);
  if(p){const w=p[1].slice(0,3)==="abs"?"Core":Object.keys(PARTS).find(k=>k.toLowerCase().startsWith(p[1].slice(0,3)));return askGymDays(S.sets.filter(s=>partOf(s)===w),[],w)}
  if(T(/\b(?:gym|work(?:ed|ing)? ?-?out|workouts?|lift|lifted|lifting|exercised?|exercising|train|trained|training)\b/))return timed&&mv.length&&!S.sets.length?minutes(mv,"Workouts"):askGymDays(S.sets,mv.filter(m=>m.kind!=="meditate"),"Gym and workouts")}
function askBody(Q){const T=re=>askTake(Q,re);
  if(T(/\b(?:water|hydrated?)\b/)){return {k:"water",l:"Water",tab:"food",fmt:v=>Math.round(v*10)/10+(v===1?" glass":" glasses"),by:Object.fromEntries(Object.entries(S.water||{}).filter(x=>x[1]>0)),goal:S.waterGoal||8}}
  if(T(/\bproteins?\b/))return askFoodSum("p","Protein","g");
  if(T(/\bcarbs?\b/))return askFoodSum("c","Carbs","g");
  if(T(/\bfats?\b/))return askFoodSum("f","Fat","g");
  if(T(/\b(?:calories|cals?|kcal)\b/))return askFoodSum("kcal","Calories"," kcal");
  const g=askGym(Q);if(g)return g;
  if(askHas(Q,/\b(?:eat|ate|eaten|eating|food|have|had|drink|drank)\b/)){const n=askName(Q,[...new Set(S.food.map(f=>f.name))]);
    if(n.length){const L=S.food.filter(f=>n.includes(f.name));return {k:"dish",l:n.length>1?"Foods like “"+n[0]+"”":n[0],tab:"food",days:true,fmt:askN("day"),by:Object.fromEntries(L.map(f=>[f.date,1]))}}
    if(T(/\b(?:eat|ate|eaten|eating|food)\b/)&&!askLeft(Q).length)return askFoodSum("kcal","Calories"," kcal")}
  return null}
function askOther(Q){const T=re=>askTake(Q,re),cat=(c,l)=>askTimeTopic("cat",l||c,"time",e=>e.cat===c);
  if(T(/\b(?:(?:on )?(?:my )?phone|screen ?time|screens?)\b/))return cat("Phone / screens","Phone and screens");
  if(T(/\bclass(?:es)?\b/))return cat("Class");
  if(T(/\bchores?\b/))return cat("Chores");
  if(T(/\b(?:socializ\w+|social)\b/))return cat("Social");
  const n=askName(Q,S.skills.map(s=>s.name));
  if(n.length){const L=S.skills.filter(s=>n.includes(s.name));return askDaysOf("skill",n.join(" + "),"skills",L.flatMap(s=>Object.keys(s.days||{}).filter(d=>s.days[d])),{skill:L[0]})}
  if(T(/\b(?:at work|my job|shifts?)\b/))return cat("Work");
  return null}

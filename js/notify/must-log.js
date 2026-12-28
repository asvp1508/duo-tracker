/* ---------- log every day: what's still missing (Dec 28) ----------
   Arjun asked for this: from Monday, Dec 28, Durham logs sleep, every meal with calories and protein, water and a reflection.
   Only on her account (the same sign-in hash as her Krishna art). It takes the place of Catch up there, and a school break doesn't
   quiet it, but a gentle day sent by her duo does. Nothing from before ML_FROM is ever asked for.
   Whether a reflection exists is checked on this device only. Nothing about it is shared, and its words are never looked at.
   S.mlOk = {"food|day|Lunch":1}: a meal she said she didn't have, or that everything is already in. */
const ML_FROM="2026-12-28",ML_DAYS=7;
const mlHer=()=>KWHO[kwHash(String(authUser?.email||"").toLowerCase())]==="d";
const mlOn=()=>!!me&&mlHer()&&today()>=ML_FROM;
const mlQuiet=()=>careIn().some(c=>c.gentle&&careToday(c,S));
/* calories and protein are both in. A real 0 (black coffee) counts once it was typed into a form: z marks that */
const mlFull=f=>!!f.z||(+f.kcal>0&&+f.p>0);
const mlDays=last=>[...Array(ML_DAYS)].map((_,i)=>addDays(last,i-ML_DAYS+1)).filter(d=>d>=ML_FROM);
const mlSaid=(...k)=>!!(S.mlOk||{})[k.join("|")];
/* meals that should be in by now, 90 minutes after each one's check-in time; one logged food covers one meal */
function mlMeals(d){const now=d===today()?nowMin():1e4,due=ckCfg().meals.filter(([,hh])=>now>=(toMin(hh)??0)+90).map(m=>m[0]);
  const n=S.food.filter(f=>f.date===d).length;return due.slice(n).filter(m=>!mlSaid("food",d,m)&&!(S.ckSkip||{})[d+"|"+m])}
/* water: started by 11 AM, about a third of the goal by 4 PM, a bit over half by 8 PM; a finished day only needs something logged */
function mlWater(d){const w=+(S.water||{})[d]||0,g=S.waterGoal||8,n=nowMin();
  const [step,need]=d!==today()?["day",1]:n>=1200?["8pm",Math.ceil(g*.6)]:n>=960?["4pm",Math.ceil(g*.35)]:n>=660?["11am",1]:["",0];
  return w<need&&!mlSaid("water",d,step)?{step,w}:null}
/* everything missing, oldest day first: {k: sleep|food|nums|water|reflect, d, t: what to call it} */
function mlDue(){
  if(!mlOn()||loading||mlQuiet())return [];
  const t=today(),ct=calToday(),out=[],h=new Date().getHours();
  mlDays(ct).forEach(d=>{const now=d===ct;
    if((!now||(h>=10&&!S.abed))&&!S.sleep.some(e=>e.date===d))out.push({k:"sleep",d,t:"Sleep"});
    if(d>t)return;
    const M=mlMeals(d);if(M.length)out.push({k:"food",d,t:M.join(", "),m:M,none:!S.food.some(f=>f.date===d)});
    S.food.filter(f=>f.date===d&&!mlFull(f)).forEach(f=>out.push({k:"nums",d,id:f.id,t:`${+f.kcal>0?"Protein":"Calories and protein"} for ${f.name}`}));
    const w=mlWater(d);if(w)out.push({k:"water",d,t:"Water",step:w.step,w:w.w});
    /* 8 s after the private entries first arrive, so a new phone doesn't ask for ones that are still loading */
    if((d<t||nowMin()>=1200)&&rfSeen&&Date.now()-rfSeen>8e3&&!rfHas(RF.e[d]))out.push({k:"reflect",d,t:"Reflection"})});
  return out}
/* "That's all I had": stops asking for these meals, or for more water until the next check */
function mlSay(x){change(()=>{const keep=addDays(today(),-10),O=Object.fromEntries(Object.entries(S.mlOk||{}).filter(([k])=>k.split("|")[1]>=keep));
  (x.k==="food"?x.m:[x.step]).forEach(m=>{O[[x.k,x.d,m].join("|")]=1});S.mlOk=O},"Got it")}

/* A skill: {id, name, days:{date:1}} plus, when you've filled them in, ic (picture), aim, min (minutes a day), next (where to start next time),
   steps:[{id,s:stage,t:text,done:date}], links:[{id,t,u}]. Practice is ordinary tracked time: S.time {cat:"Skill", subjectId: the skill's id, note}. */
const SK_MIN=10,skMin=sk=>+sk.min||SK_MIN;
const skIc=sk=>sk.ic||String(sk.name||"?").trim().slice(0,1).toUpperCase();
const skTimes=sk=>S.time.concat(S.timer?[S.timer]:[]).filter(e=>e.cat==="Skill"&&e.subjectId===sk.id);
/* {date: minutes} for every day you practised */
function skByDay(sk){const m={};skTimes(sk).forEach(e=>{const d=dayOf(e.start);m[d]=(m[d]||0)+entryMs(e)/6e4});return m}
const skAll=sk=>skTimes(sk).reduce((a,e)=>a+entryMs(e),0);
const skNext=sk=>(sk.steps||[]).find(x=>!x.done);
const skWeek=()=>{const a=wkOf(today());return [...Array(7)].map((_,i)=>addDays(a,i))};
const skDur=min=>fmtDur(min*6e4);
/* a day counts once you've practised the skill's minutes; you can still tick it by hand */
function skTick(id,d){const sk=find("skills",id);if(!sk||sk.app||sk.days[d]||(skByDay(sk)[d]||0)+.01<skMin(sk))return false;sk.days[d]=1;return true}
/* what Krishna and "hey Duo" get to know about a skill */
function skCoach(sk){const r=sk.app&&saInfo(sk.app),n=skNext(sk),min=Math.round(skAll(sk)/6e4);
  return r?{fillsItselfIn:true,progress:r.big,now:r.now,next:r.sub}:{goal:sk.aim||undefined,minutesADay:skMin(sk),minutesTotal:min||undefined,nextStep:n?n.t:undefined,leftOffAt:sk.next||undefined}}
/* the line under a skill's name on a day: how today is going */
function skToday(sk){const t=today(),min=Math.floor(skByDay(sk)[t]||0),on=!!sk.days[t];
  if(sk.app)return on?"Done today":"Nothing done today yet";
  if(on)return "Done today"+(min?" · "+skDur(min):"");
  return min?`${skDur(min)} today, ${skDur(Math.max(1,skMin(sk)-min))} to go`:`${skDur(skMin(sk))} to do today`}

/* ---------- plan my day by voice (Dec 24) ----------
   You say what you need to do and the AI (js/voice) sends back one "plan" action with your hours laid out.
   S.dayPlan = {date, blocks:[{id, s:"16:00", e:"17:00", text, sid: subject, todo: to-do id, brk: a break, done}]}. Only one day is kept.
   Times past midnight belong to the same app day (it ends at your day start hour, usually 3 AM). */
const DP_EX="Chem for an hour, gym, laundry, and dinner is at 7";
const DP_ASK="(They tapped Plan my day, so make a day plan out of this. Everything in it is something to schedule, not something already done.)";
const DP_SYS=`DAY PLAN: when they ask you to plan their day, or to change the plan, send {"type":"plan","blocks":[{"start":"16:00","end":"17:00","text":"Chem","subject":"","todo":"to-do id or empty","break":false}]}
- Always send the whole day in order, no overlaps. When they change something, start from "dayPlan" and keep the rest, including done blocks, as it is.
- Nothing new starts before now. Start about 5 minutes from now, on a 5 minute mark. Finish by their usual bedtime ("lastSleep"), or 23:00 if you don't know it.
- Times they say are fixed. So is anything in "upcoming" today with a time. Fit the rest around those, hard or due-soonest work first.
- Guess sensible lengths when they don't say. Put a 10 minute break (break true) between long study blocks. Leave some room, never fill every minute.
- Only plan what they said, plus fixed calendar items. If a block is one of their open to-dos, give its id. Use a subject name only for studying.
- If it won't all fit, leave out the least urgent and say which in your sentence.
- "I need to do X today" on its own is a to-do, not a plan.`;
const dpMin=t=>{const m=toMin(t);return m<dayStartH()*60?m+1440:m};
const dpEnd=b=>dpMin(b.e)||1440; /* ends at midnight when the day starts at midnight */
const dpHas=()=>!!(S.dayPlan&&S.dayPlan.date===today()&&S.dayPlan.blocks.length);
const dpTimes=b=>hm(dpMin(b.s))+" to "+hm(dpEnd(b));
const dpContext=()=>dpHas()?S.dayPlan.blocks.map(b=>({start:b.s,end:b.e,text:b.text,todo:b.todo||undefined,break:b.brk||undefined,done:b.done||undefined})):null;
/* the AI's blocks, checked: real times, in order, nothing overlapping */
function dpClean(L){let end=-1;const old=dpHas()?S.dayPlan.blocks.slice():[];
  return (Array.isArray(L)?L:[]).map(b=>{if(!b||typeof b!=="object")return null;const s=coHM(b.start),e=coHM(b.end),text=String(b.text||"").trim().slice(0,80),ok=t=>t&&+t.slice(0,2)<24&&+t.slice(3)<60;
    if(!text||!ok(s)||!ok(e)||dpEnd({e})<=dpMin(s))return null;const i=old.findIndex(o=>o.text.toLowerCase()===text.toLowerCase()),was=i<0?null:old.splice(i,1)[0],todo=S.todos.some(t=>t.id===b.todo)?b.todo:"";
    return {id:uid(),s,e,text,sid:coSid(b.subject),todo,brk:!!b.break,done:!!(was&&was.done)}}).filter(Boolean)
    .sort((a,b)=>dpMin(a.s)-dpMin(b.s)).filter(b=>{if(dpMin(b.s)<end)return false;end=dpEnd(b);return true}).slice(0,30)}
function dpTick(id){const b=dpHas()&&S.dayPlan.blocks.find(x=>x.id===id);if(!b)return;
  change(()=>{b.done=!b.done;const t=b.todo&&find("todos",b.todo);if(t){t.done=b.done;t.doneOn=b.done?today():"";t.doneAt=b.done?Date.now():0}})}

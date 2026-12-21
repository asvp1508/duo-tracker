/* ---------- test prep planner ----------
   For each test in the next 3 weeks that has a subject: a target of study hours (major 6h, minor 3h, practice 1h,
   or e.planH if changed), counted from 10 days before the test. What's left is spread evenly over the days left
   before the test, so today's share goes up if you skip a day and down if you get ahead. */
const PLAN_H={major:6,minor:3,practice:1},PLAN_FROM=10;
const planH=e=>e.planH!=null&&isFinite(+e.planH)?+e.planH:(PLAN_H[wOf(e)]??3);
const planOn=e=>e&&!e.done&&e.type==="test"&&!!subj(e.subjectId)&&daysUntil(e.date)>=1&&daysUntil(e.date)<=21&&planH(e)>0;
function testPlan(e){const t=today(),H=planH(e)*60,from=addDays(e.date,-PLAN_FROM),days=daysUntil(e.date),f=x=>x.cat==="Study"&&x.subjectId===e.subjectId;
  const before=t>from?Math.floor(timeIn(S,{a:from<t?from:t,b:addDays(t,-1)},f)/6e4):0,todayM=Math.floor(timeIn(S,1,f)/6e4);
  const left=Math.max(0,H-before),need=Math.ceil(left/days/5)*5,doneM=before+todayM;
  return {e,H,before,todayM,need:Math.min(left,need),leftToday:Math.max(0,Math.min(left,need)-todayM),doneM,days,pct:Math.min(100,Math.round(doneM/Math.max(1,H)*100)),sub:subj(e.subjectId)}}
const plans=()=>S.events.filter(planOn).sort((a,b)=>a.date<b.date?-1:1).map(testPlan);
function planCard(where){const P=plans();if(!P.length||peek)return where==="calendar"?`<section class="card wide"><h2>Test prep plans</h2><p class="mute" style="margin:0">Add a test with a subject in the next 3 weeks and the app spreads its study hours over the days before it.</p></section>`:"";
  return `<section class="card wide plancard"><div class="row"><h2 class="grow" style="margin:0">Test prep</h2><span class="mute">${P.length} test${P.length>1?"s":""} coming</span></div>${P.map(p=>{const strip=[...Array(Math.min(p.days,10))].map((_,i)=>`<i class="${i===0?(p.leftToday?"now":"ok"):""}" title="${esc(niceDate(addDays(today(),i)))}"><b>${esc(parseD(addDays(today(),i)).toLocaleDateString(undefined,{weekday:"narrow"}))}</b>${i===0?p.need:Math.ceil(Math.max(0,p.H-p.doneM-(p.leftToday?0:0))/p.days/5)*5}</i>`).join("");
    return `<div class="plan"><div class="row" style="gap:10px"><span class="dot" style="background:${esc(/^#[0-9a-f]{6}$/i.test(p.sub.color)?p.sub.color:"#888")}"></span><b class="grow">${esc(p.e.title)} <span class="mute">· ${esc(whenTxt(p.days))}</span></b>
      <span class="row planh" style="gap:4px"><button class="mini" data-act="planH" data-id="${esc(p.e.id)}" data-d="-1" aria-label="One hour less">−</button><span class="num">${fmtDur(p.H*6e4)} goal</span><button class="mini" data-act="planH" data-id="${esc(p.e.id)}" data-d="1" aria-label="One hour more">+</button></span></div>
      <div class="row" style="gap:10px;margin:6px 0"><div class="bar grow"><i style="width:${p.pct}%;background:${esc(p.sub.color||"var(--blue)")}"></i></div><span class="num mute">${fmtDur(p.doneM*6e4)} / ${fmtDur(p.H*6e4)}</span></div>
      <div class="row" style="gap:10px"><span class="grow">${p.doneM>=p.H?"✅ Goal hit. Anything more is bonus.":p.leftToday?`Today: <b>${p.leftToday}m</b> of ${esc(p.sub.name)} left <span class="mute">(${p.need}m planned)</span>`:`✅ Today's ${p.need}m done`}</span>${p.leftToday&&p.doneM<p.H?`<button class="go" data-act="startStudy" data-id="${esc(p.sub.id)}">Start</button>`:""}</div>
      <div class="planstrip" aria-label="Minutes planned per day, in minutes">${strip}</div></div>`}).join("")}<p class="mute" style="font-size:13px;margin:8px 0 0">Minutes a day to reach each goal by the day before the test. Skip a day and the rest goes up. Counts study on that subject from 10 days out.</p></section>`}
const planSide=xpc=>plans().filter(p=>p.leftToday&&p.doneM<p.H).slice(0,2).map(p=>`<button class="q-row" data-act="startStudy" data-id="${esc(p.sub.id)}"><i></i><span class="grow">Prep: ${esc(p.e.title)} <span class="mute">· ${p.leftToday}m today</span></span>${xpc(p.leftToday)}</button>`);

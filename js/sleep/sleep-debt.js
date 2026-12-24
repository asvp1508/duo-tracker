/* ---------- sleep debt and consistency (2026-12-24) ----------
   Debt: over the last 7 nights, hours under your own sleep target add up and hours over it pay some back (never below 0).
   Consistency 0-100: how steady your last 14 nights are = 100 - 15 x spread of hours slept - 10 x spread of bedtimes
   (standard deviations, in hours). Nights you didn't log are left out, never counted as zero sleep. */
const SD_CRASH=10,sdNum=v=>v.toFixed(1).replace(/\.0$/,"");
const sdDev=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)};
/* hours after noon, so 11:50 PM and 12:10 AM are 20 minutes apart */
const sdBed=e=>{const[h,m]=String(e.bed).split(":").map(Number);return ((h*60+m+720)%1440)/60};
function sleepDebt(X){X=X||S;const t=calToday(),goal=+X.sleepGoal||8,by={};
  X.sleep.forEach(e=>{if(e.date>addDays(t,-14)&&e.date<=t&&/^\d+:\d+$/.test(e.bed||"")&&/^\d+:\d+$/.test(e.wake||""))by[e.date]=e});
  const L=Object.keys(by).sort().map(d=>({d,h:sleepHrs(by[d]),bed:sdBed(by[d])})),wk=L.filter(x=>x.d>addDays(t,-7));
  let debt=0;wk.forEach(x=>{debt=Math.max(0,debt+goal-x.h)});
  const last=wk.slice(-3),low=last.length===3&&last.every(x=>x.h<5),dh=L.length>1?sdDev(L.map(x=>x.h)):0,db=L.length>1?sdDev(L.map(x=>x.bed)):0;
  return {goal,debt,nights:wk.length,n14:L.length,dh,db,score:L.length>=4?Math.max(0,Math.round(100-dh*15-db*10)):null,crash:wk.length>=3&&(debt>=SD_CRASH||low),low}}
/* earlier bedtime that clears it in a week, in steps of 15 minutes, at most 90 */
const sdPlan=D=>Math.min(90,Math.max(15,Math.ceil(D.debt*60/7/15)*15));
const sdSpread=h=>fmtDur(Math.max(1,h*60)*6e4);
function sleepDebtCard(){const D=sleepDebt();if(D.nights<3)return `<section class="card wide sdebt"><h2>Sleep debt</h2><p class="mute">Log at least 3 nights in a week and this shows how much sleep you owe yourself and how steady it is.</p></section>`;
  const c=D.debt>=SD_CRASH?"var(--late)":D.debt>=4?"var(--warn)":"var(--ok)",s=D.score,w=s==null?"":s>=80?"Steady":s>=55?"A bit up and down":"All over the place";
  return `<section class="card wide sdebt"><h2>Sleep debt</h2><div class="sdgrid"><div><p class="big" style="color:${c}">${sdNum(D.debt)}h</p><p class="mute">behind your ${D.goal}h target over the last 7 nights${D.nights<7?` (${D.nights} logged)`:""}. ${D.debt<1?"You're caught up.":`Going to bed ${sdPlan(D)} min earlier ${D.debt*60/7<=90?"for a week clears it":"every night starts paying it back"}.`}</p></div>
   <div><p class="big">${s==null?"–":s}${s==null?"":`<span class="stof">/100</span>`}</p><p class="mute"><b>Consistency.</b> ${s==null?"Needs 4 logged nights in 2 weeks.":`${w}: bedtime moves around by about ${sdSpread(D.db)} and hours slept by ${sdSpread(D.dh)}.`}</p></div></div>
   ${D.crash?`<p class="sdwarn">⚠️ You're heading for a crash. Make tonight an early one.</p>`:""}</section>`}
/* Today: only when you're heading for a crash, once a day, never on a gentle day */
function sleepWarn(){if(peek||gentle()||lsGet(".sdOk","")===today())return "";const D=sleepDebt();if(!D.crash)return "";
  return `<section class="card wide row sdtoday"><span class="grow"><b>😴 You're heading for a crash.</b><br><span class="mute">${D.low?"Your last 3 logged nights were all under 5 hours.":`You're ${sdNum(D.debt)}h short on sleep this week.`} Make tonight an early one.</span></span><button data-tab="sleep">See sleep</button><button class="linkb" data-act="sdOk">Okay</button></section>`}

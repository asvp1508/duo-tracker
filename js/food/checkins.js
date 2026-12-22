/* ---------- Food + water check-ins ----------
   No push server (free plan), so these are in-app: a card on Today when a meal time passes with nothing logged, or water falls
   behind pace, plus an optional pop-up while the app is open in a tab. New food entries carry "at" so we know when you ate.
   S.checkin={off,meals:[[name,"HH:MM"]],water:bool}; S.ckSkip={key:1} for "skipped"/"later". */
const CK_MEALS=[["Breakfast","07:30"],["Lunch","12:30"],["Dinner","19:00"]];
const ckCfg=()=>{const c=S.checkin||{};return {off:!!c.off,meals:Array.isArray(c.meals)&&c.meals.length?c.meals:CK_MEALS,water:c.water!==false}};
function ckDue(){const c=ckCfg();if(c.off||peek||gentle())return [];const cuW=cuShown().water.length>0;const t=today(),n=nowMin(),out=[],skip=S.ckSkip||{};
  const ms=c.meals.map(([nm,hh])=>[nm,toMin(hh)]).filter(x=>x[1]!=null).sort((a,b)=>a[1]-b[1]);
  ms.forEach(([nm,m],i)=>{const until=i<ms.length-1?ms[i+1][1]:m+4*60,key=t+"|"+nm;if(n<m||n>=until||skip[key])return;
    const from=parseD(t).getTime()+(m-90)*6e4;if(S.food.some(f=>f.date===t&&f.at&&f.at>=from))return;out.push({k:"meal",key,nm,m})});
  if(c.water&&!cuW){const g=S.waterGoal||8,w=S.water[t]||0,a=9*60,b=21*60,pace=Math.floor(g*Math.max(0,Math.min(1,(n-a)/(b-a)))),snooze=skip["water|"+t]||0;
    if(n>=a+60&&w<pace-1&&Date.now()>snooze)out.push({k:"water",key:"water|"+t,w,g,pace})}
  return out}
let ckSeen=new Set();
function ckTick(){if(!me||loading)return;const d=ckDue(),fresh=d.filter(x=>!ckSeen.has(x.key+(x.k==="water"?x.pace:"")));if(!fresh.length)return;
  fresh.forEach(x=>ckSeen.add(x.key+(x.k==="water"?x.pace:"")));
  const x=fresh[0];ping("alert");osNotify(x.k==="meal"?x.nm+" check-in":"Water check",x.k==="meal"?"What did you have? Tap to log it in a second.":`You're at ${x.w} of ${x.g} glasses. About ${x.pace} by now.`,"ck");
  const ae=document.activeElement;if(tab==="today"&&!document.getElementById("focus")&&!(ae&&/INPUT|TEXTAREA|SELECT/.test(ae.tagName)))render()}
function ckCard(){const d=ckDue();if(!d.length)return "";
  const hid=new Set(S.foodHide||[]),recent=[...new Map(S.food.slice().reverse().map(f=>[foodKey(f.name),f])).entries()].filter(([k])=>k&&!hid.has(k)).map(e=>e[1]).slice(0,5);
  return `<section class="card wide ckcard">${d.map((x,i)=>x.k==="meal"?`<div class="ckrow" style="--i:${i}"><span class="ckic">${icon("food")}</span><div class="grow"><b>${esc(x.nm)} check-in</b><p class="mute">It's past ${esc(hm(x.m))} and nothing's logged yet. What did you have?</p>
    <div class="row ckq">${recent.map(f=>`<button data-act="ckFood" data-id="${esc(f.id)}">${esc(f.name)} <small>${+f.kcal}</small></button>`).join("")}<button class="go" data-act="ckLog">Log something else</button><button class="ghost" data-act="ckSkip" data-id="${esc(x.key)}">Skipped it</button></div></div></div>`
   :`<div class="ckrow" style="--i:${i}"><span class="ckic w">${icon("drop")}</span><div class="grow"><b>Water check</b><p class="mute">${x.w} of ${x.g} glasses so far. You'd be around ${x.pace} by now.</p><div class="row ckq"><button class="go ckglass" data-act="ckWater">${icon("drop")} +1 glass</button><button class="ghost" data-act="ckLater" data-id="${esc(x.key)}">Later</button></div></div><div class="ckmeter" aria-hidden="true">${[...Array(x.g)].map((_,k)=>`<i class="${k<x.w?"on":k<x.pace?"due":""}"></i>`).join("")}</div></div>`).join("")}</section>`}
function ckSettings(){const c=ckCfg();return `<section class="card"><h2>Check-ins</h2><p class="mute" style="margin-top:-6px">A nudge on Today when a meal time passes with nothing logged, and when water falls behind. Pop-ups too if you turn them on (works while the app is open in a tab).</p>
  <label class="row" style="gap:10px;margin:8px 0"><input type="checkbox" data-act="ckToggle"${c.off?"":" checked"} style="width:20px;height:20px;accent-color:var(--red)"><span class="grow">Meal and water check-ins</span></label>
  ${c.off?"":`<form class="row" data-form="ckMeals" autocomplete="off" style="gap:8px">${c.meals.map(([nm,hh],i)=>`<label class="row" style="gap:6px"><span class="mute" style="min-width:66px">${esc(nm)}</span><input type="time" name="m${i}" value="${esc(hh)}" step="300" aria-label="${esc(nm)} time"></label>`).join("")}<button>Save times</button></form>
  <label class="row" style="gap:10px;margin:10px 0 0"><input type="checkbox" data-act="ckWaterT"${c.water?" checked":""} style="width:20px;height:20px;accent-color:var(--red)"><span class="grow">Water reminders (9 AM to 9 PM, only when you're behind)</span></label>
  <label class="row" style="gap:10px;margin:10px 0 0"><input type="checkbox" data-act="osNotify"${osNotifyOn()?" checked":""}${"Notification" in window?"":" disabled"} style="width:20px;height:20px;accent-color:var(--red)"><span class="grow">Pop-up alerts on this device</span></label>`}</section>`}

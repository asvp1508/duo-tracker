/* ---------- Quest look (Dec 19): Today as a game. Everything is worked out from what you already log; nothing new is stored except S.look.
   Colours come from the theme: --red is your accent, --blue the second accent, --warn the gold for XP. Classic look is untouched (S.look="classic"). ---------- */
const lookQuest=()=>lwOn()||S.look!=="classic";
/* The clean layout (Dec 25, js/clean) is the default and keeps the Quest styling. "full" is Quest with every tab in the menu and every
   card on Today. An older saved "quest" gets the clean layout too: it was only ever the default. */
const lookClean=()=>lwOn()||lookQuest()&&S.look!=="full";
const QXP={studyMin:1,skill:10,sleep:10,sleepGood:10,glass:2,waterGoal:10,meal:5,todo:15,gym:30};
function xpTotal(X){if(!X)return 0;let x=0;const sg=+X.sleepGoal||8,wg=+X.waterGoal||8;
  for(const e of X.time||[])if(e.cat==="Study"&&e.end)x+=Math.floor((e.end-e.start)/6e4)*QXP.studyMin;
  if(X.timer&&X.timer.cat==="Study")x+=Math.floor(entryMs(X.timer)/6e4);
  for(const s of X.skills||[])x+=Object.keys(s.days||{}).length*QXP.skill;
  for(const e of X.sleep||[]){x+=QXP.sleep;try{if(sleepHrs(e)>=sg-.5)x+=QXP.sleepGood}catch(err){}}
  for(const n of Object.values(X.water||{}))x+=Math.min(+n||0,wg)*QXP.glass+((+n||0)>=wg?QXP.waterGoal:0);
  const meals={};for(const f of X.food||[])meals[f.date]=(meals[f.date]||0)+1;for(const n of Object.values(meals))x+=Math.min(n,4)*QXP.meal;
  x+=(X.todos||[]).filter(t=>t.done).length*QXP.todo;
  x+=new Set((X.sets||[]).map(s=>s.date).concat(movesOf(X).filter(m=>m.kind!=="meditate").map(m=>m.date))).size*QXP.gym;
  try{x+=tgXP(X)}catch(e){}try{x+=cardXP(X)}catch(e){}
  return x}
function xpToday(X){const t=today(X),sg=+X.sleepGoal||8,wg=+X.waterGoal||8,w=+(X.water||{})[t]||0;let x=Math.floor(studyMs(X,1)/6e4)*QXP.studyMin;
  x+=(X.skills||[]).filter(s=>s.days&&s.days[t]).length*QXP.skill;
  const sl=(X.sleep||[]).find(e=>e.date===t);if(sl){x+=QXP.sleep;try{if(sleepHrs(sl)>=sg-.5)x+=QXP.sleepGood}catch(e){}}
  x+=Math.min(w,wg)*QXP.glass+(w>=wg?QXP.waterGoal:0);x+=Math.min((X.food||[]).filter(f=>f.date===t).length,4)*QXP.meal;
  x+=(X.todos||[]).filter(d=>d.done&&d.doneOn===t).length*QXP.todo;if(gymDays(X,1))x+=QXP.gym;try{x+=tgXP(X,1)}catch(e){}try{x+=cardXP(X,1)}catch(e){}return x}
const lvNeed=n=>100+20*(n-1);
function lvOf(xp){let n=1,left=xp;while(left>=lvNeed(n)&&n<999){left-=lvNeed(n);n++}return {n,into:left,need:lvNeed(n)}}
const LVNAME=n=>n<5?"Novice":n<10?"Apprentice":n<20?"Scholar":n<35?"Adept":n<50?"Sage":"Master";
function qBadges(X){const t=today(X),wk=win(X,"wk"),wg=+X.waterGoal||8;
  const deep=(X.time||[]).some(e=>e.cat==="Study"&&e.end&&inWin(dk(new Date(e.start-dayStartH(X)*36e5)),wk)&&e.end-e.start>=60*6e4);
  const early=(X.sleep||[]).some(e=>inWin(e.date,wk)&&/^\d+:\d+$/.test(e.wake||"")&&(+e.wake.split(":")[0]*60+ +e.wake.split(":")[1])<=390);
  const hyd=Object.entries(X.water||{}).filter(([d,n])=>inWin(d,wk)&&n>=wg).length;
  return [{k:"streak",l:topStreak(X)+"-day streak",got:topStreak(X)>=3,c:"var(--warn)",ic:"skills"},{k:"deep",l:"Deep work",got:deep,c:"var(--red)",ic:"study"},
   {k:"early",l:"Early bird",got:early,c:"var(--blue)",ic:"sleep"},{k:"hyd",l:"Hydrated x3",got:hyd>=3,c:"var(--blue)",ic:"drop"},{k:"gym",l:"Gym x3",got:gymDays(X,"wk")>=3,c:"var(--late)",ic:"gym"},{k:"tog",l:"Study buddies",got:(()=>{try{return tgMs(X,"wk")>=60*6e4}catch(e){return false}})(),c:"var(--ok)",ic:"duo"}]}
const qBadgeCard=L=>`<section class="card q-badges"><h2>Badges this week</h2><div class="q-bwrap">${L.map(b=>`<div class="q-b${b.got?" got":""}" style="--bc:${b.c}"><span>${icon(b.ic)}</span><small>${esc(b.l)}</small></div>`).join("")}</div></section>`;
function qBoss(){const ev=S.events.filter(e=>!e.done&&e.type==="test"&&daysUntil(e.date)>=0&&daysUntil(e.date)<=14).sort((a,b)=>a.date<b.date?-1:1)[0];if(!ev)return null;
  const sub=subj(ev.subjectId),p=planOn(ev)?testPlan(ev):null,mins=p?p.doneM:sub?Math.floor(timeIn(S,7,e=>e.cat==="Study"&&e.subjectId===sub.id)/6e4):0,need=p?p.H:180,ready=Math.min(100,Math.round(mins/Math.max(1,need)*100));return {ev,sub,mins,ready,need}}
function qRing(id,n){const X=id===me?S:buddies[id];return `<span class="q-av${id===me?"":" b"}"><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28"></circle></svg><b>${initial(id)}</b>${id===me?"":pdot(id)}<em>Lv ${n}</em></span>`}

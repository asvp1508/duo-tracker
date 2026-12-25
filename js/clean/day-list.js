/* ---------- clean layout: "Your day", one list (Dec 25) ----------
   Side quests, the day guide (js/guide/day-list.js), what's due and your to-dos used to be separate cards that asked for the same things.
   Here they're one list, most urgent first: 5 rows, then "Show all". Nothing is stored; it's worked out from the same places. */
const LY_SHOW=5;
/* the guide's rows that the side quests already have */
const LY_SAME=new Set(["sleep","todos","skills","study","cards"]);
const lyRowOff=el=>featOff(el.dataset.tab)||(el.dataset.act==="water"&&featOff("food"))||(el.dataset.act==="skill"&&featOff("skills"))||(el.dataset.act==="todo"&&featOff("todo"));
function lyRank(el){const a=el.dataset.act,k=el.dataset.tab;
  if(a==="todo"){const x=find("todos",el.dataset.id);return x&&x.due&&x.due<=today()?0:7}
  return k==="sleep"?2:a==="skill"?5:k==="cards"?5:a==="water"||k==="food"?6:3}
/* box: today's page as it was drawn, due: dates coming up, boss: the next test in 2 weeks (qBoss), which is always in the list */
function lyDayCard(box,due,boss){
  const R=[...box.querySelectorAll(".q-side .q-row")].filter(el=>!lyRowOff(el)).map(el=>{const n=lyRank(el);
    if(el.dataset.act==="water"&&!el.classList.contains("done")){const x=el.querySelector(".q-xp");if(x)x.insertAdjacentHTML("beforebegin",'<span class="ly-plus">+1</span>')}
    return {n,done:el.classList.contains("done"),h:el.outerHTML}});
  for(const e of due)R.push({n:daysUntil(e.date)<=(e.remind??2)?1:4,h:`<button class="q-row" data-tab="calendar"><i></i><span class="grow">${esc(e.title)} <span class="mute">· ${e.type==="test"?"test ":"due "}${whenTxt(daysUntil(e.date))}${boss&&boss.ev.id===e.id?`, ${boss.ready}% ready`:""}</span></span></button>`});
  for(const {x,done} of dgList())if(!LY_SAME.has(x.k)&&!featOff(x.tab)&&!featOff(x.k)&&!(x.k==="second"&&featOff("movie"))&&(!x.eve||done||dgEve()))
    R.push({n:4,done,h:done?`<div class="q-row done"><i></i><span class="grow">${esc(x.n())}</span></div>`
      :`<div class="q-row ly-do"><i></i><button class="grow" data-act="dgGo" data-id="${x.k}">${esc(x.n())}</button><button class="linkb ly-skip" data-act="dgSkip" data-id="${x.k}" aria-label="Skip for today: ${esc(x.n())}">Skip</button></div>`});
  const more=S.todos.filter(x=>!x.done).length-3;
  if(more>0&&!featOff("todo"))R.push({n:8,h:`<button class="q-row" data-tab="todo"><i></i><span class="grow">${more} more to-do${more>1?"s":""}</span></button>`});
  const L=[...R.filter(r=>!r.done).sort((a,b)=>a.n-b.n),...R.filter(r=>r.done)],n=L.filter(r=>r.done).length,all=ui.lyAll||L.length<=LY_SHOW+1;
  return `<section class="card q-side ly-day"><div class="row"><h2 class="grow">Your day</h2><span class="mute">${n} of ${L.length} done</span><button class="linkb" data-act="dgEdit">Edit</button></div>
   ${(all?L:L.slice(0,LY_SHOW)).map(r=>r.h).join("")||'<p class="mute">Nothing left for today.</p>'}${L.length>LY_SHOW+1?`<button class="linkb ly-mid" data-act="lyAll" aria-expanded="${!!ui.lyAll}">${ui.lyAll?"Show less":"Show all "+L.length}</button>`:""}</section>`}

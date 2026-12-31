/* Today's opening screen in a look: what's left, how your duo is doing, the first rows of "Your day" as slabs, and the timer. The rows
   are the same ones the card has (js/clean/day-list.js), moved here, so ticking and tapping work the same. */
const LW_ROWS=5;
let lwDay={rows:[],left:0};
/* html = Today as the clean layout drew it, with every row of Your day in it */
function lwSplit(html){const t=document.createElement("template");t.innerHTML=html;const card=t.content.querySelector(".ly-day"),L=card?[...card.querySelectorAll(".q-row")]:[];
  const more=L.find(r=>r.dataset.tab==="todo"&&/more to-do/.test(r.textContent)),n=more?+(more.textContent.match(/\d+/)||[1])[0]:0;
  const R=lwKey()==="glass"?L.slice(0,LW_ROWS):lwPick(L);
  lwDay={left:L.filter(r=>!r.classList.contains("done")).length-(more?1:0)+n,all:L.length,rows:R.map(r=>r.outerHTML)};
  if(card){card.querySelector('[data-act="lyAll"]')?.remove();R.forEach(r=>r.remove());if(L.length<=R.length)card.remove();else card.querySelector("h2").textContent="The rest of your day"}
  t.content.querySelector(".q-hero h1")?.remove();return t.innerHTML}
function lwBuddy(){const id=buddyIds()[0],X=buddies[id];if(!X||featOff("duo"))return "";return esc(firstName(id))+(X.timer?" is "+esc(timerLabel(X,X.timer)).replace(/^[A-Z]/,c=>c.toLowerCase()):" has "+xpToday(X)+" XP today")}
function lwTodayHTML(){const t=S.timer||S.paused,w=S.water[today()]||0;
  return `<h1>${lwDay.left?lwDay.left===1?"thing left":"things left":"All done"}</h1><p class="lw-by">${lwBuddy()}</p><div class="lw-rows">${lwDay.rows.join("")}</div>
   <div class="lw-go">${featOff("study")?"":t?`<button data-act="focus">${esc(timerLabel(S,t))} <b class="num" data-lwt>${focusClock(elapsed())}</b></button>`:'<button data-act="startStudy" data-id="">Start studying</button>'}${featOff("food")?"":`<button data-act="water" aria-label="Water, add one glass"><b>${w}/${S.waterGoal||8}</b> water</button>`}</div>`}

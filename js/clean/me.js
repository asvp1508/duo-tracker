/* ---------- clean layout: the Me place (Dec 25) ----------
   You at the top, a tile for each of your tabs, and the settings people actually look for. */
const LY_TILE={goals:()=>{const n=S.goals.filter(g=>!golOver(g)).length;return n?n+" going":"Set one"},skills:()=>{const n=S.skills.length;return n?S.skills.filter(s=>s.days[today()]).length+" of "+n+" today":"Add one"},
  reflect:()=>"Only you see it",stats:()=>"+"+xpToday(S)+" XP today",money:()=>"Budget and savings",movie:()=>"One second a day"};
V.me=()=>{const L=lvOf(xpTotal(S)),B=qBadges(S),T=lyTabs("me").filter(k=>k!=="me"&&k!=="settings");
  const row=(n,act,id)=>`<button data-act="${act}"${id!=null?` data-id="${id}"`:""}><span class="grow">${n}</span>${icon("lygo")}</button>`;
  return `<section class="card wide ly-me">${qRing(me,L.n)}<span class="grow"><b>${esc(firstName(me))}</b><span class="mute">Level ${L.n} · ${B.filter(b=>b.got).length} of ${B.length} badges this week</span></span></section>
  <div class="wide ly-tiles">${T.map(k=>`<button class="card" data-tab="${k}">${icon(k)}<b>${lyName(k)}</b><span class="mute">${LY_TILE[k]?LY_TILE[k]():""}</span></button>`).join("")}</div>
  <section class="card wide ly-rows">${row("Looks, a new one every day","lySet","Looks")}${row("Theme and look","lySet","Theme")}${row("Sounds and alerts","lySet","Alerts")}${row("Turn features on or off","featEdit")}${row("What's new","newsGo")}${row("All settings","lySet","")}</section>`};
/* open Settings with one part unfolded */
function lySet(name){goTo("settings");const i=lyFolds().findIndex(f=>f[0]===name);if(name&&i>=0){lyFoldOpen(i);document.querySelector(`[data-fold="${i}"]`)?.scrollIntoView({block:"start"})}}

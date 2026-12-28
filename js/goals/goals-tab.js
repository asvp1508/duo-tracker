/* ---------- the Goals tab ----------
   No goals yet: what this is, and ideas to tap. After that: what needs you, repeating goals, goals with an end, reached ones, your duo's. */
const GOL_HELP=`<ol class="gl-help"><li><b>Pick something you want.</b> A grade, a max, 12 books, 4 workouts a week.</li><li><b>Duo keeps count.</b> Study, gym, sleep, food, to-dos and grades count by themselves. For anything else you tap Add.</li><li><b>Check if you're on pace.</b> The little line on the bar is where you'd be today on an even pace. Behind it? It tells you what it takes to catch up.</li></ol>`;
function golSum(L){const P=L.map(g=>[g,golPace(g,S)]),b=P.filter(x=>["behind","late"].includes(x[1].k)),ok=P.filter(x=>["good","done"].includes(x[1].k)).length;
  if(b.length)return `<b>${b.length===1?esc(b[0][0].title)+" needs you.":b.length+" goals need you."}</b> ${b.length===1?esc(b[0][1].say):esc(b.slice(0,3).map(x=>x[0].title).join(", "))+"."}`;
  return ok?`<b>${ok===L.length?"Everything's on pace.":ok+" of "+L.length+" on pace."}</b> Keep going.`:"Tap a goal to see its steps, history and settings."}
V.goals=()=>{golSync(S);
  if(ui.gf&&!peek)return golFormCard();
  const L=S.goals.slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)),on=L.filter(g=>!golOver(g)),rep=on.filter(g=>g.every),one=on.filter(g=>!g.every).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||((a.due||"9")<(b.due||"9")?-1:1)),over=L.filter(golOver).sort((a,b)=>(a.doneOn||"")<(b.doneOn||"")?1:-1);
  if(!L.length)return peek?`<section class="card wide"><h2>Goals</h2><p class="mute">No goals yet.</p></section>`:`<section class="card wide gl-start"><h2>Set your first goal</h2>${GOL_HELP}${golIdeas()}</section>${golDuoCard()}`;
  const sec=(n,G)=>G.length?`<section class="wide gl-sec"><h2>${n}</h2><div class="gl-grid">${G.map(golCard).join("")}</div></section>`:"";
  return `<section class="card wide gl-head"><div class="row"><h2 class="grow">Goals</h2>${peek?"":`<button class="go" data-act="golNew">New goal</button>`}</div>${on.length?`<p>${golSum(on)}</p>`:`<p class="mute">You've reached every goal here. What's next?</p>`}
    ${peek?"":`<button class="linkb" data-act="golHelp" aria-expanded="${!!ui.golHelp}">How goals work</button>${ui.golHelp?GOL_HELP:""}`}</section>
   ${sec("Every week and month",rep)}${sec(rep.length?"Working toward":"Your goals",one)}
   ${over.length?`<section class="card wide gl-done"><h2>Reached · ${over.length}</h2>${over.map(golDoneRow).join("")}</section>`:""}${golDuoCard()}`};

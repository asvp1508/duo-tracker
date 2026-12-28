/* The Skills tab: one card per skill, then ways to add one. Opening a skill shows its own page (skill-page.js). */
const skWeekRow=sk=>{const t=today();return `<div class="skwk" role="img" aria-label="${skWeek().filter(d=>sk.days[d]).length} of 7 days this week">${skWeek().map(d=>`<span class="${sk.days[d]?"on":""}${d===t?" now":""}${d>t?" off":""}"><i>${sk.days[d]?"✓":""}</i>${parseD(d).toLocaleDateString(undefined,{weekday:"narrow"})}</span>`).join("")}</div>`};
/* what to do next: the note you left yourself, else the next step of the plan, else where the linked app is */
function skLine(sk){
  if(sk.app){const r=peek?null:saInfo(sk.app);return r?`<b>${esc(r.now)}</b><span class="mute">${esc(r.sub)}</span>`:""}
  const n=skNext(sk),k=sk.next||(n&&n.t);return k?`<span class="mute">${sk.next?"You left off at":"Next step"}</span><b>${esc(k)}</b>`:(sk.steps||[]).length?`<b>Every step of the plan is done</b>`:`<span class="mute">No plan yet. Open it to add your first step.</span>`}
function skCard(sk){const id=esc(sk.id),n=streak(sk),on=!!sk.days[today()],run=S.timer&&S.timer.cat==="Skill"&&S.timer.subjectId===sk.id;
  const go=sk.app?`<a class="skbtn go" href="${esc(saApp(sk.app)?.url||"#skills")}" target="_blank" rel="noopener">Open ${esc(saApp(sk.app)?.app||"the app")}</a>`
    :`<button class="go" data-act="${run?"focus":"skGo"}" data-id="${id}">${run?"Back to the timer":"Practice"}</button><button data-act="skill" data-id="${id}" aria-pressed="${on}">${on?"✓ Done today":"Tick today"}</button>`;
  return `<section class="card skc${on?" done":""}" data-item="${id}"><button class="skhead" data-act="skOpen" data-id="${id}"><span class="skic" aria-hidden="true">${esc(skIc(sk))}</span><span class="grow"><b>${esc(sk.name)}</b><span class="mute">${esc(skToday(sk))}</span></span><span class="skst"><b class="num">${n}</b><span class="mute">day${n===1?"":"s"} in a row</span></span></button>
  ${skWeekRow(sk)}<div class="sknext">${skLine(sk)}</div><div class="row skgo">${go}<button data-act="skOpen" data-id="${id}">See more</button></div></section>`}
V.skills=()=>{const open=ui.skOpen&&find("skills",ui.skOpen);if(open)return skPage(open);
  const t=today(),L=S.skills,left=L.filter(s=>!s.days[t]).length;
  const top=L.length?`<section class="card wide sktop"><h2>${left?left===L.length?"Nothing practiced yet today":left+" of "+L.length+" left today":"All done today"}</h2><p class="mute">A little every day. A day counts when you've put in the minutes, or when you tick it yourself.</p></section>`:"";
  return top+`<div class="wide skcards">${L.map(skCard).join("")}${peek?"":skAppCards()}</div>`+(L.length?"":peek?`<section class="card wide"><p class="mute">No skills yet.</p></section>`:"")+(peek?"":skAdd())};

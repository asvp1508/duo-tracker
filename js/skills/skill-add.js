/* Adding a skill: a ready-made plan, your own, or a learning app that hasn't sent anything yet. */
const skHasPlan=p=>S.skills.some(s=>s.plan===p.k);
function skAdd(){const open=ui.skAdd||!S.skills.length;
  if(!open)return `<button class="wide skmore" data-act="skAdd">+ Add a skill</button>`;
  return `<section class="card wide skadd"><h2>${S.skills.length?"Add a skill":"Pick your first skill"}</h2><p class="mute">Each plan has nine steps you can prove you did, from your first day to the goal. You can change any of it later.</p>
  <div class="skplans">${SK_PLANS.filter(p=>!skHasPlan(p)).map(p=>`<button data-act="skPlan" data-id="${p.k}"><span class="skic" aria-hidden="true">${p.ic}</span><span class="grow"><b>${esc(p.n)}</b><span class="mute">${esc(p.aim)}</span></span></button>`).join("")}</div>
  <form autocomplete="off" class="skform" data-form="skill"><h3>Or make your own</h3><label>What do you want to get good at?<input autocomplete="off" name="label" maxlength="60" placeholder="e.g. Photography" required></label><label>What will you be able to do?<input autocomplete="off" name="aim" maxlength="120" placeholder="e.g. Shoot a friend's birthday on my own"></label><label>Minutes a day<input autocomplete="off" name="min" type="number" inputmode="numeric" min="1" max="600" value="15"></label><div class="row"><button class="go">Add skill</button>${S.skills.length?`<button type="button" data-act="skAdd">Close</button>`:""}</div></form></section>`}
/* a plan turned into a skill of your own */
const skFromPlan=p=>({id:uid(),name:p.n,days:{},plan:p.k,ic:p.ic,aim:p.aim,min:p.min,steps:p.st.flatMap(([s,L])=>L.map(t=>({id:uid(),s,t}))),links:p.at?[{id:uid(),t:p.at[0],u:p.at[1]}]:[]});
/* a linked app you haven't started, or took off this page */
function skAppCards(){return SK_APPS.filter(a=>!saSkill(a.k)&&(saInfo(a.k)||saAllowed(a))).map(a=>{const off=saInfo(a.k);
  return `<section class="card skc skapp"><div class="skhead"><span class="skic" aria-hidden="true">${a.ic}</span><span class="grow"><b>${esc(a.n)}</b><span class="mute">${off?"You took this off your skills. What you did is still saved.":`Finish one part in ${esc(a.app)} and it shows up here by itself. Sign in there with ${esc(authUser?.email||"the Google account you use here")}.`}</span></span></div>
  <div class="row skgo">${off?`<button class="go" data-act="saShow" data-id="${a.k}">Put it back</button>`:""}<a class="skbtn${off?"":" go"}" href="${a.url}" target="_blank" rel="noopener">Open ${esc(a.app)}</a></div></section>`}).join("")}

/* ---------- vacation and school break mode (2026-12-21) ----------
   S.breaks = [{id,kind:"vac"|"school",from,to,name,at}] in your own doc, so your duo sees it. Dates are app days (your day start counts).
   On a break day: skill streaks don't break (a check-in still counts), the app goes quiet like a gentle day
   (no Catch up, no check-in prompts, Heads up loses its red), Catch up never asks about those days later,
   and your duo sees "on vacation till …" on the Duo tab. Scoring in Duo isn't changed. */
const BR_KIND={vac:["🏖️","Vacation"],school:["🎒","School break"]},BR_MAX_DAYS=90;
const brList=X=>Array.isArray((X||S).breaks)?(X||S).breaks:[];
const brOn=(X,d)=>brList(X).find(b=>b&&b.from<=d&&d<=b.to)||null;
const brNow=X=>brOn(X||S,today(X||S));
const brSoon=(X,n)=>{const t=today(X||S);return brList(X).filter(b=>b&&b.from>t&&b.from<=addDays(t,n)).sort((a,b)=>a.from<b.from?-1:1)[0]||null};
const brKind=b=>BR_KIND[b.kind]||BR_KIND.vac;
const brName=b=>b.name||brKind(b)[1];
const brDay=d=>parseD(d).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"});
const brDays=(a,b)=>Math.round((parseD(b)-parseD(a))/864e5)+1;

/* Today: a card while you're on a break, or a heads-up the 3 days before one starts */
function brToday(){if(peek)return "";const b=brNow(S);
  if(b){const n=brDays(b.from,today()),of=brDays(b.from,b.to),left=brDays(today(),b.to);
    return `<section class="card wide brcard"><span class="bre" aria-hidden="true">${brKind(b)[0]}</span><div class="grow"><b>${esc(brName(b))}</b> <span class="mute">· day ${n} of ${of}</span><br><span class="mute">${left>1?`${left} days left, back to normal ${esc(brDay(addDays(b.to,1)))}.`:"Last day. Back to normal tomorrow."} Streaks won't break and the app won't nag you. ${esc(duoWord())} can see you're on a break.</span></div><button data-act="brEnd" data-id="${esc(b.id)}">End it today</button><button class="linkb" data-tab="settings">Edit</button></section>`}
  const s=brSoon(S,3);if(!s)return "";const d=brDays(today(),s.from)-1;
  return `<div class="card wide row brsoon"><span class="grow">${brKind(s)[0]} ${esc(brName(s))} starts ${d<=1?"tomorrow":"in "+d+" days"} (${esc(brDay(s.from))} to ${esc(brDay(s.to))}).</span><button class="linkb" data-tab="settings">Change</button></div>`}
const duoWord=()=>{const ids=buddyIds();return ids.length===1?firstName(ids[0]):"Your duo"};

/* Duo tab: your duo's break, so you know why they're quiet */
function brDuo(){return buddyIds().map(id=>{const B=buddies[id];if(!B)return "";const b=brNow(B),s=b?null:brSoon(B,7),x=b||s;if(!x)return "";
  return `<div class="card wide row brduo"><span class="bre" aria-hidden="true">${brKind(x)[0]}</span><span class="grow">${b?`<b>${esc(firstName(id))} is on ${esc(brName(b).toLowerCase())}</b> till ${esc(brDay(b.to))}. Their streaks are paused, not broken.`:`${esc(firstName(id))}'s ${esc(brName(s).toLowerCase())} starts ${esc(brDay(s.from))} and runs to ${esc(brDay(s.to))}.`}</span></div>`}).join("")}

/* Settings: add, see and remove breaks */
function brCard(){const t=today(),L=brList(S).filter(b=>b&&b.to>=t).sort((a,b)=>a.from<b.from?-1:1),k="vac";
  return `<section class="card wide brset"><h2>Vacation and school breaks</h2><p class="mute" style="margin-top:-6px">Going away or off school? Mark the days. While it's on, your streaks don't break, Catch up and check-ins stop nagging, and ${esc(duoWord())} sees you're on a break. Your Duo score works the same.</p>
   ${L.length?`<ul class="list">${L.map(b=>`<li><span class="grow">${brKind(b)[0]} <b>${esc(brName(b))}</b><small>${esc(brDay(b.from))} to ${esc(brDay(b.to))}${b.from<=t?" · on now":""}</small></span>${b.from<=t?`<button data-act="brEnd" data-id="${esc(b.id)}">End it today</button>`:""}<button data-act="brDel" data-id="${esc(b.id)}">Remove</button></li>`).join("")}</ul>`:""}
   <form data-form="brAdd" autocomplete="off" style="display:grid;gap:10px;margin-top:10px"><div class="row" style="gap:6px;flex-wrap:wrap" role="radiogroup" aria-label="Kind of break">${Object.entries(BR_KIND).map(([id,[e,n]])=>`<button type="button" class="${k===id?"go":""}" data-brk="${id}" role="radio" aria-checked="${k===id}">${e} ${n}</button>`).join("")}</div>
    <input type="hidden" name="kind" value="${esc(k)}"><label>Name <span class="mute">(optional)</span><br><input name="name" maxlength="40" placeholder="${k==="vac"?"Trip to India, Disney…":"Winter break, spring break…"}"></label>
    <div class="row" style="gap:10px;flex-wrap:wrap"><label>From<br><input type="date" name="from" value="${esc(t)}" required></label><label>To<br><input type="date" name="to" min="${esc(t)}" required></label><button type="submit" class="go" style="align-self:end">Save</button></div></form></section>`}

/* a new break: from must be on or before to, not over 90 days, and replaces any break it overlaps */
function brAdd(f){const from=String(f.from||""),to=String(f.to||""),kind=BR_KIND[f.kind]?f.kind:"vac";
  if(!/^\d{4}-\d\d-\d\d$/.test(from)||!/^\d{4}-\d\d-\d\d$/.test(to)){toast("Pick both dates");return}
  if(to<from){toast("The end date is before the start");return}if(to<today()){toast("That break is already over");return}
  if(brDays(from,to)>BR_MAX_DAYS){toast("Breaks can be up to "+BR_MAX_DAYS+" days");return}
  const name=String(f.name||"").trim().slice(0,40);
  change(()=>{S.breaks=brList(S).filter(b=>b&&(b.to<from||b.from>to)&&b.to>=addDays(today(),-60)).concat({id:uid(),kind,from,to,name,at:Date.now()}).slice(-20)},brKind({kind})[0]+" "+(name||BR_KIND[kind][1])+" saved")}
/* end a break now: today stops being a break day; a break that hasn't really started yet is removed */
function brEnd(id){const y=addDays(today(),-1);change(()=>{S.breaks=brList(S).map(b=>b.id!==id?b:y<b.from?null:{...b,to:y}).filter(Boolean)},"Break ended. Welcome back!")}
/* picking the kind just flips the buttons, so typed dates aren't lost */
document.addEventListener("click",e=>{const b=e.target.closest("[data-brk]");if(!b)return;const f=b.closest("form");if(!f)return;
  f.querySelector("[name=kind]").value=b.dataset.brk;f.querySelectorAll("[data-brk]").forEach(x=>{const on=x===b;x.classList.toggle("go",on);x.setAttribute("aria-checked",on)});
  f.querySelector("[name=name]").placeholder=b.dataset.brk==="vac"?"Trip to India, Disney…":"Winter break, spring break…"});

/* ---------- clean layout: Today in a few cards (Dec 25) ----------
   Takes the page the Quest look draws (with everything other features add to it) and keeps: the greeting, your day,
   your duo, and one notice at a time. Cards that have a home elsewhere are left out here. Anything it doesn't know waits its turn as a
   notice, so a new card on Today always shows up. */
/* has a home elsewhere: Search and the mic (ask, plan, talk), Us (question, free time, scores), Calendar, Stats, Dharma, Your day */
const LY_GONE=/askrow|dpask|jvcard|dqcard|gita|q-badges|\bremind\b|cdcard|ftask|brctoday|sectoday|chatnote|dgcard|\bkq|j5card|q-boss|q-side|q-main|q-hero|^card Party/;
const LY_SOON=/lyhello|rfwarn|\balert\b|card care|tgcard|frzcard|bdcard|cvwarn|nbig (warn|late)/; /* can't wait: from your duo, or gone by tomorrow */
const LY_LATE=/nftoday|last backup|Google Calendar|wrapban|nbig soft|sunwins|brsoon/; /* nice to know, so they wait behind the rest */
function lyHero(el){if(!el)return "";const L=lvOf(xpTotal(S)),q=el.querySelector(".q-lv");el.querySelector(".chips")?.remove();
  if(q)q.innerHTML=`${qRing(me,L.n)}<div class="grow"><div class="row"><b class="grow">Level ${L.n}</b><span class="mute num">🔥 ${topStreak(S)} day streak</span></div><div class="q-bar"><i style="width:${Math.max(2,L.into/L.need*100)}%"></i></div></div>`;
  return el.outerHTML}
function lyDuo(){const L=buddyIds();if(!L.length||featOff("duo"))return "";const n=chatOff()||myLock()?0:chatUnread();
  return `<section class="card ly-duo">${L.map(id=>{const X=buddies[id],l=lvOf(xpTotal(X));return `<button class="ly-who" data-act="peek" data-id="${esc(id)}">${qRing(id,l.n)}<span class="grow"><b>${esc(firstName(id))}</b><span class="mute">${X.timer?esc(timerLabel(X,X.timer)):xpToday(X)+" XP today"}</span><small class="pres" data-pres="${esc(id)}"></small></span></button>`}).join("")}
   ${chatOff()?`<button data-tab="duo">Scores</button>`:`<button class="${n?"go":""}" data-tab="chat">${n?n+" new text"+(n>1?"s":""):"Chat"}</button>`}<p class="reflnote" data-refl hidden></p></section>`}
/* once, for anyone who hasn't picked a layout: what changed and the way back */
const lyHello=()=>S.look==="clean"||nfFresh()?"":`<section class="card lyhello"><b>Duo has a cleaner layout</b><p class="mute">Everything is still here, sorted into 5 tabs. The mic and camera are at the top of every screen.</p><div class="row"><button class="go" data-act="look" data-id="clean">Got it</button><button data-act="look" data-id="full">Go back to the old one</button></div></section>`;
/* one notice, and how many more are waiting */
function lyNotices(L){if(!L.length)return "";const at=el=>{const n=phName(el);return LY_SOON.test(n)?0:LY_LATE.test(n)?2:1},Q=L.map(el=>[at(el),el]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),n=Q.length-1;
  return `<div class="ly-notes">${(ui.lyMore?Q:Q.slice(0,1)).map(el=>el.outerHTML).join("")}${n?`<button class="linkb ly-mid" data-act="lyMore" aria-expanded="${!!ui.lyMore}">${ui.lyMore?"Show less":n+" more reminder"+(n>1?"s":"")}</button>`:""}</div>`}
function lyToday(html){const t=document.createElement("template");t.innerHTML=lyHello()+lyCatch()+html;const box=t.content;featHide(box);
  const night=box.querySelector(".sncard");if(night)night.remove(); /* going to sleep / I'm awake: always on top, never waits behind a notice */
  const note=box.querySelector(".card.care");if(note)note.remove(); /* what your duo left goes above everything, until you remove it (Dec 31). Older ones stay in the reminders */
  const boss=qBoss(),due=S.events.filter(e=>!e.done&&daysUntil(e.date)>=0&&(daysUntil(e.date)<=(e.remind??2)||boss&&boss.ev.id===e.id));
  const notes=[...box.children].flatMap(phCards).filter(el=>!LY_GONE.test(phName(el)));
  const day=lyDayCard(box,due,boss);
  return (note?note.outerHTML:"")+lyHero(box.querySelector(".q-hero"))+(night&&!featOff("sleep")?night.outerHTML:"")+`<div class="ly-grid"><div class="stack">${day}</div><div class="stack">${lyDuo()}${lyNotices(notes)}</div></div>`}

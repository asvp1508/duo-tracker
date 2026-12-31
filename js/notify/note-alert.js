/* ---------- a note was left for you: the alert (Dec 30) ----------
   Arjun asked for this: when your duo leaves something (js/notify/care-note.js), you hear about it on every tab, also in the
   middle of texting. A bar (#cnBar) stays on top until you open it, Today gets a badge, and it rings once per device.
   None of these say what the note says: on Today it stays closed until you tap Open.
   S.careSeen = ids of notes you opened, synced, so opening on your phone clears your laptop too. */
const CN_FROM=Date.parse("2026-12-30T08:00:00Z"); /* notes from before that day don't ring. That day's do: one of them sat unseen behind an older note */
const cnNew=c=>+c.at>=CN_FROM&&!(S.careSeen||[]).includes(c.id)&&!moLocked(c); /* a morning note says nothing before its 6 AM */
const cnList=()=>!me||loading||denied?[]:careAll().filter(cnNew);
const cnText=L=>{const c=L[L.length-1],n=firstName(c.from);return L.length>1&&L.every(x=>x.from===c.from)?`${n} left you ${L.length} notes`:L.length>1?`You have ${L.length} new notes`:c.mo?`${n} left you a morning note`:`${n} left you something`};

/* this bar and the logging bar share one holder, so they stack instead of covering each other when you scroll */
const topBars=document.createElement("div");topBars.id="topBars";mlBar.before(topBars);
const cnBar=document.createElement("section");cnBar.id="cnBar";cnBar.setAttribute("role","status");cnBar.hidden=true;
topBars.append(cnBar,mlBar);

function cnPaint(){
  const L=cnList(),on=L.length>0&&rlOpen,h=on?`<button data-act="cnOpen"><span aria-hidden="true">💌</span><b>${esc(cnText(L))}</b><i>Open</i></button>`:"";
  if(cnBar.dataset.h!==h){cnBar.dataset.h=h;cnBar.innerHTML=h;cnBar.hidden=!on;phFit()}
  cnBadge(on?L.length:0);cnRing(L)}
/* the logging bar and its full-screen list (must-log-show.js) leave a note you just opened alone for 5 minutes */
let cnRead=0;const cnReading=()=>Date.now()-cnRead<3e5;
/* the first Today button in the menu, whichever layout is on */
function cnBadge(n){const b=document.querySelector('#tabs .ly-place,#tabs [data-tab="today"]');let e=document.getElementById("cnBadge");
  if(!n||!b)return e?.remove();
  if(!e||e.parentElement!==b){e?.remove();e=document.createElement("b");e.id="cnBadge";e.className="nbadge";b.appendChild(e)}
  e.textContent=n;e.setAttribute("aria-label",n+" new from your duo")}
/* once per note on each device. A study lock keeps it quiet, the bar still waits for you */
function cnRing(L){const told=lsGet(".cnTold",[]),nw=L.filter(c=>!told.includes(c.id));if(!nw.length)return;
  lsSet(".cnTold",[...told,...nw.map(c=>c.id)].slice(-100));if(myLock())return;
  ping("alert");osNotify(cnText(nw),"Open Duo to see it","note")}

/* on Today: closed until you open it */
const cnCard=c=>`<section class="card care moseal"><div class="care-h"><span class="care-k" aria-hidden="true">💌</span><span class="grow"><b>${esc(firstName(c.from))} left you ${c.mo?"a morning note":"something"}</b><small class="mute">Left ${esc(careWhen(c))}</small></span><button class="go" data-act="cnOpen" data-id="${esc(c.id)}">Open</button></div></section>`;
/* the bar opens everything new, the card only its own note */
function cnOpen(id){const L=cnList().filter(c=>!id||c.id===id);if(!L.length)return cnPaint();
  S.careSeen=[...(S.careSeen||[]),...L.map(c=>c.id)].slice(-200);cnRead=Date.now();save();goTo("today");
  const el=document.querySelector("#main .care");if(el){el.scrollIntoView({block:"center"});burst(el,true)}}

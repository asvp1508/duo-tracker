/* Note for your duo (2026-12-10): you write a note, optionally with a "gentle day". It lives in YOUR doc (S.care),
   like nudges, and shows on their Today, in your words, until THEY remove it (Dec 24; it used to vanish at the end of the day).
   Removing puts the note's id in the reader's own S.careGone, so it's gone on all their devices.
   A gentle day still lasts one day. It only quiets the app's own nagging on their side (no Catch up, no check-in prompts,
   Heads up loses its red). Nothing here reads or guesses anything from anyone's data. */
const CARE_KEEP=Date.parse("2026-12-23T08:00:00Z"); /* notes from before this had already run out, so they don't come back */
const careToday=(c,X)=>(c.mo||dayOf(+c.at,X))===today(X); /* a morning note (js/notify/morning-note.js) belongs to its morning */
const careLive=(c,X)=>!!c&&typeof c.text==="string"&&+c.at>=CARE_KEEP&&!((X&&X.careGone)||[]).includes(c.id)&&(!!c.text.trim()||(!!c.gentle&&careToday(c,X)));
const careIn=()=>peek?[]:careAll();
const careAll=()=>{if(!me)return [];return buddyIds().flatMap(id=>(buddies[id].care||[]).filter(c=>c&&c.to===me&&careLive(c,S)).map(c=>({...c,from:id}))).sort((a,b)=>a.at-b.at)};
const gentle=()=>careIn().some(c=>c.gentle&&careToday(c,S))||!!brNow(S); /* a vacation or school break day is quiet too (js/today/break-mode.js) */
const careOut=b=>(S.care||[]).filter(c=>c.to===b&&careLive(c,buddies[b]));
/* As long as you like. Only something book-sized is turned down (never cut), because all your data shares one 1 MB record */
const careLong=t=>t.length>5e4&&(toast("That's longer than a note can hold. Split it into two, nothing was deleted"),true);
const careAdd=(b,text,g,mo)=>{S.care=[...(S.care||[]).filter(c=>careLive(c,buddies[c.to])),{id:uid(),to:b,text,gentle:g,at:Date.now(),...(mo?{mo}:{})}].slice(-40)};
const careWhen=c=>{const d=new Date(+c.at),t=d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});return dayOf(+c.at)===today()?"at "+t:"on "+d.toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})+" at "+t};
function careCard(){const hid=lsGet(".careHide",0); /* .careHide: notes closed on this device before Dec 24 */
  const top=c=>cnNew(c)?1e4:(S.careSeen||[]).indexOf(c.id); /* new ones first, then the last one opened, then the newest: the clean Today shows one at a time, so an old note must not hide a newer one */
  return careIn().filter(c=>c.at>hid).sort((a,b)=>top(b)-top(a)||b.at-a.at).map(c=>{if(moLocked(c))return moSealed(c);if(cnNew(c))return cnCard(c); /* js/notify/note-alert.js */const n=esc(firstName(c.from));
  return `<section class="card care"><div class="care-h"><span class="care-k">🪷</span><span class="grow"><b>From ${n}</b><small class="mute">Left for you ${esc(careWhen(c))}</small></span><button data-act="careGone" data-id="${esc(c.id)}" title="Stays here until you remove it">Remove</button></div>
  ${c.text.trim()?`<p class="care-x">${esc(c.text)}</p>`:""}${c.gentle&&careToday(c,S)?`<p class="care-g">${n} turned on a gentle day for you. The app won't nag you about anything today. Take it easy.</p>`:""}</section>`}).join("")}
function careSend(b){const out=careOut(b),on=out.some(c=>c.gentle&&careToday(c,buddies[b])),n=firstName(b);
  return `<section class="card wide care-send"><h2>Leave something for ${esc(n)}</h2><p class="mute" style="margin-top:-6px">Shows at the top of ${esc(n)}'s Today, in your words, until ${esc(n)} removes it.</p>
  ${out.length?`<ul class="list">${out.map(c=>`<li><span class="grow">${c.text.trim()?`“${esc(c.text)}”`:`<span class="mute">(gentle day only)</span>`}<small>Sent ${esc(careWhen(c))}${c.gentle&&careToday(c,buddies[b])?" · gentle day":""}${moSent(c)}</small></span><button data-act="careDel" data-id="${esc(c.id)}">Take back</button></li>`).join("")}</ul>`:""}
  <form data-form="care" autocomplete="off" style="display:grid;gap:8px;margin-top:8px"><input type="hidden" name="to" value="${esc(b)}"><textarea name="text" rows="3" placeholder="Write ${esc(n)} something..." style="width:100%;resize:vertical"></textarea>
  <div class="row"><label class="grow" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="gentle"${on?" checked":""}> Gentle day: no Catch up or reminders nagging ${esc(n)} today</label></div>
  <div class="row"><label class="grow" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="morning"> Morning note: opens at 6 AM</label><button class="go">Leave it</button></div></form>
  ${on?`<div class="row" style="margin-top:6px"><span class="grow mute">Gentle day is on for ${esc(n)} until ${esc(n)}'s day ends.</span><button data-act="careOff" data-id="${esc(b)}">Turn it off</button></div>`:""}</section>`}

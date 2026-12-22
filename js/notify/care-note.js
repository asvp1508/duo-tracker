/* Note for your duo (2026-12-10): you write a note, optionally with a "gentle day". It lives in YOUR doc (S.care),
   like nudges, and shows on their Today, in your words, for the rest of the day you sent it.
   A gentle day only quiets the app's own nagging on their side (no Catch up, no check-in prompts, Heads up loses its red).
   Nothing here reads or guesses anything from anyone's data. */
const careIn=()=>{if(!me||peek)return [];const t=today();return buddyIds().flatMap(id=>(buddies[id].care||[]).filter(c=>c&&c.to===me&&typeof c.text==="string"&&dayOf(+c.at)===t).map(c=>({...c,from:id}))).sort((a,b)=>a.at-b.at)};
const gentle=()=>careIn().some(c=>c.gentle)||!!brNow(S); /* a vacation or school break day is quiet too (js/today/break-mode.js) */
const careOut=b=>(S.care||[]).filter(c=>c.to===b&&dayOf(c.at,buddies[b])===today(buddies[b]));
function careCard(){const all=careIn(),hid=lsGet(".careHide",0),list=all.filter(c=>c.at>hid);if(!list.length)return "";
  const tm=ms=>new Date(ms).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),g=all.some(c=>c.gentle);
  return `<section class="card care"><div class="care-h"><span class="care-k">🪷</span><span class="grow"><b>From ${esc(firstName(list[list.length-1].from))}</b><small class="mute">${list.length>1?"Today":"Left for you at "+esc(tm(list[0].at))}</small></span><button data-act="careHide" data-id="${list[list.length-1].at}" title="Put it away">Close</button></div>
  ${list.filter(c=>c.text.trim()).map(c=>`<p class="care-x">${esc(c.text)}</p>${list.length>1?`<small class="mute">${esc(tm(c.at))}</small>`:""}`).join("")}
  ${g?`<p class="care-g">${esc(firstName(list[list.length-1].from))} turned on a gentle day for you. The app won't nag you about anything today. Take it easy.</p>`:""}</section>`}
function careSend(b){const out=careOut(b),on=out.some(c=>c.gentle),n=firstName(b);
  return `<section class="card wide care-send"><h2>Leave something for ${esc(n)}</h2><p class="mute" style="margin-top:-6px">Shows at the top of ${esc(n)}'s Today, in your words, until ${esc(n)}'s day ends.</p>
  ${out.length?`<ul class="list">${out.map(c=>`<li><span class="grow">${c.text.trim()?`“${esc(c.text)}”`:`<span class="mute">(gentle day only)</span>`}<small>Sent ${esc(new Date(c.at).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}))}${c.gentle?" · gentle day":""}</small></span><button data-act="careDel" data-id="${esc(c.id)}">Take back</button></li>`).join("")}</ul>`:""}
  <form data-form="care" autocomplete="off" style="display:grid;gap:8px;margin-top:8px"><input type="hidden" name="to" value="${esc(b)}"><textarea name="text" rows="3" maxlength="600" placeholder="Write ${esc(n)} something..." style="width:100%;resize:vertical"></textarea>
  <div class="row"><label class="grow" style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="gentle"${on?" checked":""}> Gentle day: no Catch up or reminders nagging ${esc(n)} today</label><button class="go">Leave it</button></div></form>
  ${on?`<div class="row" style="margin-top:6px"><span class="grow mute">Gentle day is on for ${esc(n)} until ${esc(n)}'s day ends.</span><button data-act="careOff" data-id="${esc(b)}">Turn it off</button></div>`:""}</section>`}

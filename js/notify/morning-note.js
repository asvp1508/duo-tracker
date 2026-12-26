/* ---------- morning note (2026-12-24) ----------
   A care note (js/notify/care-note.js) with mo = the morning it's for. It stays locked on their Today until they log that
   night's sleep (or any later one, so a missed morning never loses it), then it's a normal note that stays until they remove it. */
const moLocked=(c,X)=>!!(c&&c.mo)&&!((X&&X.sleep)||[]).some(e=>e.date>=c.mo);
/* Before noon with last night not logged yet, it's still this morning's note. Otherwise it's for tomorrow. */
function moFor(b){const t=calToday(),B=buddies[b]||{};return new Date().getHours()<12&&!(B.sleep||[]).some(e=>e.date>=t)?t:addDays(t,1)}
const moWord=d=>d===calToday()?"this morning":d===addDays(calToday(),1)?"tomorrow morning":parseD(d).toLocaleDateString(undefined,{weekday:"long"})+" morning";
const moOpenIds=()=>careIn().filter(c=>c.mo&&!moLocked(c,S)).map(c=>c.id);

/* their side: a sealed card, without the words */
function moSealed(c){const n=esc(firstName(c.from)),due=calToday()>=c.mo;
  return `<section class="card care moseal"><div class="care-h"><span class="care-k" aria-hidden="true">💌</span><span class="grow"><b>${n} left you a morning note</b><small class="mute">${due?"Log last night's sleep and it opens.":`It opens when you log your sleep ${esc(moWord(c.mo))}.`}</small></span>${due?`<button class="go" data-act="moLog">Log sleep</button>`:`<span aria-hidden="true">🔒</span>`}</div></section>`}
/* your side: what the list of sent notes says about it */
const moSent=(c,b)=>!c.mo?"":moLocked(c,buddies[b])?` · 🔒 opens when ${esc(firstName(b))} logs sleep ${esc(moWord(c.mo))}`:` · opened`;

/* Evenings: write tonight's note right from Today. On phones it's one row until you tap Write (css/phone-evening.css). */
function moCard(){if(peek||!me||lsGet(".moNo","")===today())return "";const h=new Date().getHours();if(h<20&&h>=dayStartH())return "";
  return buddyIds().filter(b=>!(S.care||[]).some(c=>c.to===b&&c.mo===moFor(b))).map(b=>{const n=esc(firstName(b));
    return `<section class="card wide mocard${ui.moWrite===b?" open":""}"><div class="mohead"><h2>🌅 Leave ${n} a morning note</h2><button class="mowrite" data-act="moWrite" data-id="${esc(b)}">Write</button></div><p class="mute">It stays locked until ${n} wakes up and logs their sleep.</p>
     <form data-form="moNote" autocomplete="off"><input type="hidden" name="to" value="${esc(b)}"><textarea name="text" rows="2" maxlength="600" aria-label="Morning note for ${n}" placeholder="Something nice to wake up to..."></textarea>
     <div class="row"><button type="button" class="linkb" data-act="moNo">Not tonight</button><span class="grow"></span><button class="go">Seal it</button></div></form></section>`}).join("")}
function moAdd(b,text,g){const d=moFor(b);change(()=>careAdd(b,text,g,d),"Sealed. "+firstName(b)+" opens it "+moWord(d))}

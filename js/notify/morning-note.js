/* ---------- morning note (2026-12-24) ----------
   A care note (js/notify/care-note.js) with mo = the morning it's for. It stays locked on their Today until 6 AM that day, on
   their clock (Dec 31; it used to wait for them to log their sleep). Then it's a normal new note: the bar and the badge
   (note-alert.js) say it's there, and it stays until they remove it. */
const MO_HOUR=6;
const moAt=d=>{const t=parseD(d);t.setHours(MO_HOUR,0,0,0);return +t};
const moLocked=c=>!!(c&&c.mo)&&Date.now()<moAt(c.mo);
/* the next 6 AM: this morning's when it's still before that, otherwise tomorrow's */
const moFor=()=>{const t=calToday();return Date.now()<moAt(t)?t:addDays(t,1)};
const moWord=d=>(d===calToday()?"today":d===addDays(calToday(),1)?"tomorrow":parseD(d).toLocaleDateString(undefined,{weekday:"long"}))+" at 6 AM";

/* their side: a sealed card, without the words */
const moSealed=c=>`<section class="card care moseal"><div class="care-h"><span class="care-k" aria-hidden="true">💌</span><span class="grow"><b>${esc(firstName(c.from))} left you a morning note</b><small class="mute">It opens ${esc(moWord(c.mo))}.</small></span><span aria-hidden="true">🔒</span></div></section>`;
/* your side: what the list of sent notes says about it */
const moSent=c=>!c.mo?"":moLocked(c)?` · 🔒 opens ${esc(moWord(c.mo))}`:"";

/* Evenings: write tonight's note right from Today. On phones it's one row until you tap Write (css/phone-evening.css). */
function moCard(){if(peek||!me||lsGet(".moNo","")===today())return "";const h=new Date().getHours();if(h<20&&h>=dayStartH())return "";
  return buddyIds().filter(b=>!(S.care||[]).some(c=>c.to===b&&c.mo===moFor())).map(b=>{const n=esc(firstName(b));
    return `<section class="card wide mocard${ui.moWrite===b?" open":""}"><div class="mohead"><h2>🌅 Leave ${n} a morning note</h2><button class="mowrite" data-act="moWrite" data-id="${esc(b)}">Write</button></div><p class="mute">It stays locked until 6 AM.</p>
     <form data-form="moNote" autocomplete="off"><input type="hidden" name="to" value="${esc(b)}"><textarea name="text" rows="2" maxlength="600" aria-label="Morning note for ${n}" placeholder="Something nice to wake up to..."></textarea>
     <div class="row"><button type="button" class="linkb" data-act="moNo">Not tonight</button><span class="grow"></span><button class="go">Seal it</button></div></form></section>`}).join("")}
function moAdd(b,text,g){const d=moFor();change(()=>careAdd(b,text,g,d),"Sealed. It opens for "+firstName(b)+" "+moWord(d))}

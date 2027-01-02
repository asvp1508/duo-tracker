/* ---------- gym: one logged set in Recent workouts, and the form that changes it (Jan 2) ---------- */
function setRow(s){const p=partOf(s),id=esc(s.id);
  if(ui.setEd===s.id&&!peek)return `<li><form autocomplete="off" data-form="setEdit" class="seted"><input type="hidden" name="id" value="${id}">
    <label>Exercise<input autocomplete="off" name="ex" maxlength="60" required value="${esc(s.ex)}"></label>
    <div class="sethree"><label>Weight (${esc(S.unit)})<input autocomplete="off" name="w" type="number" inputmode="decimal" step="any" min="0" required value="${+s.w}"></label><label>Reps<input autocomplete="off" name="r" type="number" inputmode="numeric" min="1" required value="${+s.r}"></label><label>Date<input autocomplete="off" name="date" type="date" required max="${today()}" value="${esc(s.date)}"></label></div>
    <div class="row"><button class="go">Save</button><button type="button" data-act="setEdX">Cancel</button></div></form></li>`;
  return `<li><span class="grow">${esc(s.ex)}${p?`<br><span class="mute">${esc(p)}</span>`:""}</span><span class="num">${+s.w} ${esc(S.unit)} × ${+s.r}</span>${peek?"":`<button class="x" data-act="setEd" data-id="${id}" aria-label="Edit ${esc(s.ex)} set">✎</button>`}<button class="x" data-act="delSet" data-id="${id}" aria-label="Delete">✕</button></li>`}
/* how many workout days the list shows */
const gyDays=()=>peek?6:ui.gyDays||6;
const gyOlder=n=>!peek&&n>gyDays()?`<button class="linkb" data-act="gyOlder">Show older workouts</button>`:"";
function setChange(s,f){const ex=exClean(f.ex)||s.ex,w=Math.max(0,+f.w||0);
  if(!exSame(ex,s.ex)){delete s.part;const p=partOf({ex});if(p)s.part=p}
  /* a weight typed now is in today's unit, so the kg to lb change leaves it alone */
  if(w!==+s.w){s.w=w;s.u=S.unit;delete s.was;delete s.kept}
  s.ex=ex;s.r=Math.round(+f.r);if(/^\d{4}-\d\d-\d\d$/.test(f.date))s.date=f.date;if(s.ai)s.ai={...s.ai,ok:Math.min(s.ai.ok,s.r)}}

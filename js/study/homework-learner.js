/* ---------- homework time learner ----------
   Study sessions started from a to-do carry its id (e.todo). Once to-dos are finished, the app learns how long each
   kind really takes you: same subject + same kind (test prep, assignment, other) first, then subject, then everything.
   Open to-dos get an estimate, and the To-do tab warns when what's due by tomorrow won't fit before your usual bedtime. */
function hwKind(t){const e=evOf(S,t.ev);return e?(e.type==="test"?"test":"asg"):/quiz|test|exam|study for/i.test(t.text)?"test":/essay|paper|report|lab/i.test(t.text)?"big":"asg"}
function hwLearn(){const done=S.todos.filter(t=>t.done),byT={};S.time.forEach(e=>{if(e.todo)byT[e.todo]=(byT[e.todo]||0)+entryMs(e)});
  const rows=done.filter(t=>byT[t.id]>=5*6e4).map(t=>({sid:todoSubj(t),k:hwKind(t),m:byT[t.id]/6e4}));
  const med=a=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y);return s[Math.floor(s.length/2)]};return {rows,med,byT}}
function hwEst(t,L){L=L||hwLearn();const sid=todoSubj(t),k=hwKind(t),A=L.rows,pick=f=>A.filter(f).map(r=>r.m);
  for(const [f,src] of [[r=>r.sid===sid&&r.k===k,"subj+kind"],[r=>r.sid===sid,"subj"],[r=>r.k===k,"kind"],[()=>true,"all"]]){const a=pick(f);if(a.length>=(src==="all"?3:2))return {m:Math.max(5,Math.round(L.med(a)/5)*5),n:a.length,src,spent:Math.round((L.byT[t.id]||0)/6e4)}}
  return null}
function hwBed(){const s=S.sleep.slice(-14).map(e=>e.bed).filter(b=>/^\d+:\d+$/.test(b||"")).map(b=>{let m=+b.split(":")[0]*60+ +b.split(":")[1];if(m<12*60)m+=1440;return m});if(s.length<3)return 23*60;s.sort((a,b)=>a-b);return s[Math.floor(s.length/2)]}
function hwCard(){if(peek)return "";const L=hwLearn(),t=today(),open=S.todos.filter(x=>!x.done&&x.due&&x.due<=addDays(t,1)),est=open.map(x=>({x,e:hwEst(x,L)})).filter(y=>y.e);
  if(!L.rows.length)return `<section class="card wide hwcard"><h2>How long will tonight take?</h2><p class="mute" style="margin:0">Start study timers from your to-dos (▶ Study) and tick them off. After a few, the app learns how long each kind of homework really takes you and warns you when a night is overloaded.</p></section>`;
  const tot=est.reduce((a,y)=>a+Math.max(0,y.e.m-y.e.spent),0),d=new Date(),nowM=d.getHours()*60+d.getMinutes()+(d.getHours()<dayStartH()?1440:0),bed=hwBed(),free=Math.max(0,bed-nowM),over=tot>free&&tot>0;
  return `<section class="card wide hwcard${over?" over":""}"><div class="row"><h2 class="grow" style="margin:0">${over?"⚠️ Tonight is overloaded":"Tonight's homework"}</h2><span class="mute">learned from ${L.rows.length} finished to-do${L.rows.length>1?"s":""}</span></div>
   ${est.length?`<p style="margin:8px 0">About <b>${fmtDur(tot*6e4)}</b> of work is due by tomorrow. You usually go to bed around <b>${esc(hm(bed%1440))}</b>, so you have about <b>${fmtDur(free*6e4)}</b>.${over?" Start with the biggest one now, or move something to another day.":tot?" You've got this.":""}</p>
   <ul class="list">${est.sort((a,b)=>b.e.m-a.e.m).map(({x,e})=>`<li><span class="grow">${esc(x.text)}<br><span class="mute">usually ~${fmtDur(e.m*6e4)}${e.spent?` · ${fmtDur(e.spent*6e4)} done`:""} · based on ${e.n} like it</span></span><button class="go" data-act="studyTodo" data-id="${esc(x.id)}">▶ Study</button></li>`).join("")}</ul>`:`<p class="mute" style="margin:6px 0 0">Nothing due by tomorrow has an estimate yet.</p>`}</section>`}

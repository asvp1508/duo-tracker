/* ---------- goals: steps ----------
   Any goal can be cut into steps. A goal counted in steps (kind "steps") is done when they all are. "Do it today" puts a step on
   your to-do list; ticking either one ticks the other (golSync reads the to-do). */
const golNext=g=>golSteps(g).find(s=>!s.done);
function golStepTick(g,id){const s=golSteps(g).find(x=>x.id===id);if(!s)return;s.done=!s.done;s.on=s.done?today():"";
  const t=s.td&&S.todos.find(x=>x.id===s.td);if(t){t.done=s.done;t.doneOn=s.on;t.doneAt=s.done?Date.now():0}}
function golStepToday(g,id){const s=golSteps(g).find(x=>x.id===id);if(!s||s.done)return;const old=s.td&&S.todos.find(x=>x.id===s.td);
  if(old){todoMoveOff(old,today());old.due=today();return}
  const t={id:uid(),text:s.text,due:today(),subjectId:g.src==="study"&&subj(g.sub)?g.sub:"",pri:false,done:false,doneOn:"",at:Date.now(),ev:""};S.todos.push(t);s.td=t.id}
const golStepOn=s=>{const t=s.td&&S.todos.find(x=>x.id===s.td);return !!t&&!t.done&&t.due===today()};
/* "Read chapter 1" typed one per line */
const golStepsFrom=txt=>String(txt||"").split("\n").map(x=>x.trim().slice(0,120)).filter(Boolean).slice(0,40);
const golStepRow=(g,s,edit)=>`<li class="${s.done?"done":""}"><button class="chk${s.done?" on":""}" data-act="golStep" data-id="${esc(g.id)}" data-s="${esc(s.id)}" aria-pressed="${!!s.done}" aria-label="${esc(s.text)}">${s.done?"✓":""}</button><span class="grow">${esc(s.text)}${s.done&&s.on?`<br><span class="mute">${golDay(s.on)}</span>`:""}</span>${s.done||peek?"":golStepOn(s)?`<span class="mute">On today's list</span>`:`<button class="linkb" data-act="golStepToday" data-id="${esc(g.id)}" data-s="${esc(s.id)}">Do it today</button>`}${edit&&!peek?`<button class="x" data-act="golStepDel" data-id="${esc(g.id)}" data-s="${esc(s.id)}" aria-label="Remove step">✕</button>`:""}</li>`;
/* closed: just the next one. open: all of them, and a box for more */
function golStepsHTML(g,open){const L=golSteps(g);
  if(!open){const n=golNext(g);return n?`<ul class="list gl-steps">${golStepRow(g,n)}</ul>`:""}
  return `<h3>Steps${L.length?` · ${L.filter(s=>s.done).length} of ${L.length}`:""}</h3>${L.length?`<ul class="list gl-steps">${L.map(s=>golStepRow(g,s,true)).join("")}</ul>`:peek?"":`<p class="mute">Cut it into small steps, so you always know what to do next.</p>`}
   ${peek?"":`<form class="row" data-form="golStepNew" autocomplete="off"><input type="hidden" name="id" value="${esc(g.id)}"><input class="grow" name="text" maxlength="120" required placeholder="Add a step" aria-label="New step"><button>Add</button></form>`}`}

/* ---------- search ----------
   "/" or Ctrl/⌘+K, or the 🔍 button in the header. Looks through to-dos, calendar, subjects, flashcards, chat,
   session notes, goals, skills, bucket list, money and countdowns. Enter opens the top result. */
function srchItems(){const I=[],add=(kind,tab,txt,sub,id,when)=>I.push({kind,tab,txt:String(txt||""),sub:String(sub||""),id,when});
  S.todos.forEach(t=>add("To-do","todo",t.text,(t.done?"done":"")+(t.due?" · due "+niceDate(t.due):""),t.id,t.due));
  S.events.forEach(e=>add("Calendar","calendar",e.title,niceDate(e.date)+(e.type?" · "+e.type:""),e.id,e.date));
  S.subjects.forEach(s=>add("Subject","study",s.name,"",s.id));
  (S.cards||[]).forEach(c=>add("Flashcard","cards",c.q,c.a,c.id));
  S.goals.forEach(g=>add("Goal","goals",g.title,g.unit?g.cur+"/"+g.target+" "+g.unit:"",g.id));S.skills.forEach(k=>add("Skill","skills",k.name,"🔥 "+streak(k),k.id));
  S.time.filter(e=>e.note).forEach(e=>skillOf(S,e)?add("Practice note","skills",e.note,skillOf(S,e).name+" · "+niceDate(dayOf(e.start)),e.subjectId,dayOf(e.start)):add("Study note","study",e.note,((subj(e.subjectId)||{}).name||"")+" · "+niceDate(dayOf(e.start)),e.id,dayOf(e.start)));
  (S.bucket||[]).forEach(b=>add("Bucket list","duo",b.text,"",b.id));(S.money||[]).forEach(m=>add("Money","money",m.note||m.cat,money(+m.amt)+" · "+niceDate(m.date),m.id,m.date));
  (S.cds||[]).forEach(c=>add("Countdown","calendar",c.title,niceDate(c.date),c.id,c.date));
  try{if(!chatOff()&&!myLock())chatAll().filter(m=>m.x&&!m.s).forEach(m=>add("Chat","chat",m.x,(m.from===me?"You":firstName(m.from))+" · "+niceDate(dk(new Date(m.t))),m.id,dk(new Date(m.t))))}catch(e){}
  return I}
function srchFind(q){q=q.trim().toLowerCase();if(!q)return [];const w=q.split(/\s+/);return srchItems().map(it=>{const h=(it.txt+" "+it.sub).toLowerCase();if(!w.every(x=>h.includes(x)))return null;const s=(it.txt.toLowerCase().startsWith(q)?3:0)+(it.txt.toLowerCase().includes(q)?2:0)+(it.when&&it.when>=addDays(today(),-30)?1:0);return {...it,s}}).filter(Boolean).sort((a,b)=>b.s-a.s||(b.when||"").localeCompare(a.when||"")).slice(0,40)}
const srchMark=(t,q)=>{const w=q.trim().split(/\s+/).filter(Boolean).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));return w.length?String(t).split(new RegExp("("+w.join("|")+")","ig")).map((p,i)=>i%2?`<mark>${esc(p)}</mark>`:esc(p)).join(""):esc(t)};
function srchOpen(){if(document.getElementById("srch")||!me||!rlOpen)return;const el=document.createElement("div");el.id="srch";el.className="sheet srch";el.setAttribute("role","dialog");el.setAttribute("aria-label","Search");
  el.innerHTML=`<form autocomplete="off" onsubmit="return false"><div class="row" style="gap:8px"><span aria-hidden="true">🔍</span><input id="srchIn" class="grow" placeholder="Search to-dos, tests, cards, chat…" aria-label="Search" enterkeyhint="go"><button type="button" data-x aria-label="Close">Esc</button></div><div id="srchOut" class="srchout" role="listbox"></div></form>`;
  document.body.appendChild(el);const inp=el.querySelector("#srchIn"),out=el.querySelector("#srchOut");let R=[],sel=0;
  const paint=()=>{const q=inp.value;R=srchFind(q);sel=Math.min(sel,Math.max(0,R.length-1));out.innerHTML=q.trim()?(R.length?R.map((r,i)=>`<button type="button" class="sres${i===sel?" on":""}" data-i="${i}" role="option" aria-selected="${i===sel}"><span class="stag">${esc(r.kind)}</span><span class="grow"><b>${srchMark(clip(r.txt,90),q)}</b>${r.sub?`<br><span class="mute">${srchMark(clip(r.sub,90),q)}</span>`:""}</span></button>`).join(""):`<p class="mute">Nothing matches “${esc(q)}”.</p>`):`<p class="mute">Tip: press / or Ctrl+K anywhere to search.</p>`};
  const go=i=>{const r=R[i];if(!r)return;close();peek=null;tab=r.tab;history.replaceState(null,"","#"+tab);render();scrollTo(0,0);
    setTimeout(()=>{if(r.kind==="Chat"){try{chatJump(r.id)}catch(e){}return}const t=document.querySelector(`[data-id="${CSS.escape(r.id)}"]`);const row=t&&(t.closest("li,.deck,.cd,.cap,.tile,.msave")||t);if(row){row.scrollIntoView({block:"center",behavior:"smooth"});row.classList.add("flash");setTimeout(()=>row.classList.remove("flash"),1700)}},120)};
  const close=()=>{el.remove();removeEventListener("keydown",key,true)};
  const key=e=>{if(e.key==="Escape"){e.preventDefault();close()}else if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(R.length-1,sel+1);paint()}else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(0,sel-1);paint()}else if(e.key==="Enter"&&document.activeElement===inp){e.preventDefault();go(sel)}};
  addEventListener("keydown",key,true);inp.addEventListener("input",()=>{sel=0;paint()});el.addEventListener("click",e=>{const b=e.target.closest(".sres");if(b)return go(+b.dataset.i);if(e.target===el||e.target.closest("[data-x]"))close()});paint();inp.focus()}
addEventListener("keydown",e=>{const ae=document.activeElement,typing=ae&&(/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)||ae.isContentEditable);
  if((e.key==="k"||e.key==="K")&&(e.ctrlKey||e.metaKey)){e.preventDefault();srchOpen();return}if(e.key==="/"&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();srchOpen()}});

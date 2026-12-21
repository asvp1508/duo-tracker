/* ---------- open book: a subject's journal ---------- */
let bookState=null;
const subjSessions=id=>S.time.filter(e=>e.cat==="Study"&&e.subjectId===id&&e.end).sort((a,b)=>b.start-a.start);
function subjStreak(id){const days=new Set(subjSessions(id).map(e=>dayOf(e.start)));let d=today();if(!days.has(d))d=addDays(d,-1);let n=0;while(days.has(d)){n++;d=addDays(d,-1)}return n}
const weekStart=ms=>wkOf(dayOf(ms));
function bookPages(id){const s=subjOf(S,id);if(!s)return [];const ses=subjSessions(id),tot=ses.reduce((a,e)=>a+entryMs(e),0),wk=timeIn(S,"wk",e=>e.cat==="Study"&&e.subjectId===id);
  const byDay={};ses.forEach(e=>{const k=dayOf(e.start);byDay[k]=(byDay[k]||0)+entryMs(e)});const best=Object.entries(byDay).sort((a,b)=>b[1]-a[1])[0];
  const tests=S.events.filter(e=>!e.done&&e.subjectId===id&&daysUntil(e.date)>=0).sort((a,b)=>a.date<b.date?-1:1).slice(0,4);
  const course=(S.grades&&S.grades.courses||[]).find(c=>c.subjectId===id);const g=course?courseGrade(course,"actual"):null;
  const first=ses.length?ses[ses.length-1].start:0;
  const cover=`<div class="pgtitle">${esc(s.name)}</div><div class="pgsub">${first?"Since "+new Date(first).toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"}):"A fresh notebook"}</div>
   <div class="pgstats"><div><b>${fmtDur(tot)}</b><span>all time</span></div><div><b>${fmtDur(wk)}</b><span>this week</span></div><div><b>${ses.length}</b><span>session${ses.length===1?"":"s"}</span></div><div><b>${subjStreak(id)}</b><span>day streak</span></div></div>
   ${best?`<p class="pgline">Best day: <b>${niceDate(best[0])}</b>, ${fmtDur(best[1])}</p>`:""}
   ${course?`<p class="pgline">Grade: <b>${pct(g)} ${g!=null?letter(g):""}</b> <a data-tab="grades" class="pglink">open Grades</a></p>`:""}
   <div class="pghead">Coming up</div>${tests.length?tests.map(e=>`<p class="pgline">${e.type==="test"?"Test":"Due"}: <b>${esc(e.title)}</b>, ${whenTxt(daysUntil(e.date))}</p>`).join(""):`<p class="pgline pgmute">Nothing on the calendar for this subject.</p>`}
   <p class="pgmute pgfoot">${ses.length?"Turn the page for every session, newest first.":"Start a timer and your sessions get written in here."}</p>`;
  const rows=[];let lastW="";ses.forEach(e=>{const w=weekStart(e.start);if(w!==lastW){lastW=w;const wt=ses.filter(x=>weekStart(x.start)===w).reduce((a,x)=>a+entryMs(x),0);rows.push({h:`Week of ${parseD(w).toLocaleDateString(undefined,{month:"short",day:"numeric"})}`,t:fmtDur(wt)})}rows.push({e})});
  const pages=[cover];const PER=7;for(let i=0;i<rows.length;i+=PER){let chunk=rows.slice(i,i+PER);pages.push(chunk.map(r=>r.h?`<div class="pghead"><span>${r.h}</span><span>${r.t}</span></div>`:(()=>{const e=r.e,d=new Date(e.start);return `<div class="pgent"><div class="pgwhen"><b>${d.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})}</b> · ${d.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"})} · ${fmtDur(entryMs(e))}</div><input class="pgnote" autocomplete="off" data-note="${esc(e.id)}" value="${esc(e.note||"")}" placeholder="What did you cover?" maxlength="140"></div>`})()).join(""))}
  return pages}
function openBook(id){if(!subjOf(S,id))return;bookState={id,k:0};drawBook(0)}
function closeBook(){document.getElementById("bookov")?.remove();document.body.style.overflow="";bookState=null}
function drawBook(dir){if(!bookState)return;const s=subjOf(S,bookState.id);if(!s)return closeBook();const pages=bookPages(bookState.id),one=matchMedia("(max-width:760px)").matches,per=one?1:2,max=Math.max(0,Math.ceil(pages.length/per)-1);
  bookState.k=Math.max(0,Math.min(bookState.k,max));const k=bookState.k,c=/^#[0-9a-f]{6}$/i.test(s.color)?s.color:"#2251d6";
  let ov=document.getElementById("bookov");if(!ov){ov=document.createElement("div");ov.id="bookov";ov.className="bookov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label",s.name+" notebook");document.body.appendChild(ov);document.body.style.overflow="hidden";ov.addEventListener("click",e=>{if(e.target===ov)closeBook()})}
  const pg=i=>`<div class="pg${dir?(dir>0?" turnf":" turnb"):""}">${pages[i]!=null?pages[i]:`<p class="pgmute pgend">The rest of this notebook is still blank.</p>`}<span class="pgno">${i+1}</span></div>`;
  ov.innerHTML=`<div class="book" style="--bc:${c}"><button class="bx" data-act="closeBook" aria-label="Close">✕</button><div class="spread${one?" one":""}">${one?pg(k):pg(2*k)+pg(2*k+1)}</div>
   <div class="bnav"><button data-act="bookTurn" data-id="-1"${k===0?" disabled":""} aria-label="Previous page">‹</button><span>${k+1} / ${max+1}</span><button data-act="bookTurn" data-id="1"${k===max?" disabled":""} aria-label="Next page">›</button>${S.timer&&S.timer.subjectId===s.id?"":`<button class="go" data-act="startStudy" data-id="${esc(s.id)}">Study ${esc(s.name)}</button>`}</div></div>`}
document.addEventListener("keydown",e=>{if(!bookState)return;if(e.key==="Escape"){if(e.target.blur)e.target.blur();closeBook();return}if(e.target.closest&&e.target.closest("input"))return;if(e.key==="ArrowRight"){bookState.k++;drawBook(1)}if(e.key==="ArrowLeft"&&bookState.k>0){bookState.k--;drawBook(-1)}});
document.addEventListener("input",e=>{const f=e.target.dataset&&e.target.dataset.tm;if(f&&ui.themeDraft&&hx(e.target.value)){ui.themeDraft[f]=e.target.value;applyTheme("custom",ui.themeDraft)}});
document.addEventListener("change",e=>{const f=e.target.dataset&&e.target.dataset.tm;if(f&&ui.themeDraft&&hx(e.target.value)){ui.themeDraft[f]=e.target.value;render()}});
document.addEventListener("change",e=>{const id=e.target.dataset&&e.target.dataset.note;if(!id)return;const x=S.time.find(t=>t.id===id);if(x){x.note=e.target.value.trim().slice(0,140);save();toast("Note saved")}});

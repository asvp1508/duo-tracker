/* ---------- College ---------- */
const CO=()=>{const c=(S.college=S.college||{});["schools","essays","recs","tests","aid","acts","plan"].forEach(k=>c[k]=c[k]||[]);c.tl=c.tl||{};c.year=c.year||"";return c};
const SCHOOL_STATUS=["Curious","Researching","Applying","Submitted","Accepted","Waitlisted","Deferred","Rejected","Committed"];
const PLANS=["RD","EA","ED","ED2","REA","Rolling"];
const ESSAY_STATUS=["Not started","Brainstorming","Drafting","Revising","Done"];
const REC_STATUS=["To ask","Asked","Submitted"];
const LEVELS=["Regular","Honors","AP","IB","Dual enrollment"];
const DEFAULT_CHECK=["Application form","Main essay","Supplements","Recommendations sent","Transcript requested","Test scores sent (if needed)","Fee or waiver","FAFSA / CSS Profile"];
const TIMELINE={
 "9":["Try a few clubs, sports or activities","Build good study habits, grades start counting now","Start your activities list here (add as you go)","Summer: try something new: a job, program or project"],
 "10":["Take the PSAT 10 or a practice test to see where you stand","Pick 1–2 activities to go deeper in, aim for a role","Plan junior year courses: take on harder ones where you're ready","Start a list of colleges you're curious about","Summer: a program, job, volunteering or your own project"],
 "11":["PSAT/NMSQT in October","Take the SAT or ACT in spring (retake in fall if needed)","AP exams in May","Visit or virtually tour a few campuses","Ask 2 teachers for recommendation letters by end of year","Build your school list: reaches, targets, safeties","Summer: draft your main essay"],
 "12":["Finalize your school list","FAFSA and CSS Profile open around Oct 1","Early deadlines (usually Nov 1 or 15)","Send test scores and request transcripts","Regular deadlines (usually Jan 1–15)","Compare offers and aid, decide by May 1"]};
const yrName=y=>({"9":"Freshman","10":"Sophomore","11":"Junior","12":"Senior"})[y]||"";
const opts=(arr,sel)=>arr.map(v=>`<option${v===sel?" selected":""}>${esc(v)}</option>`).join("");
const typeTag=t=>t?`<span class="tag ct-${esc(t)}">${esc(t)}</span>`:"";
const colIn=(coll,id,f,v,attrs="")=>`<input autocomplete="off" data-col="${coll}:${esc(id)}:${f}" value="${esc(v??"")}" ${attrs}>`;
const colSel=(coll,id,f,arr,v,label)=>`<select data-col="${coll}:${esc(id)}:${f}" aria-label="${label}">${opts(arr,v)}</select>`;
const colDel=(coll,id)=>`<button class="x" data-act="colDel" data-id="${coll}:${esc(id)}" aria-label="Delete">✕</button>`;
/* College dates become your own calendar events (reminders + Google Calendar). Not shown in Duo. */
function syncCollegeEvents(){const c=CO(),want={};
  c.schools.forEach(s=>{if(s.deadline&&s.status!=="Curious")want["s:"+s.id]={title:`${s.name} ${s.plan||""} deadline`.replace(/\s+/g," "),date:s.deadline,remind:14};if(s.aidDeadline)want["sa:"+s.id]={title:`${s.name} financial aid due`,date:s.aidDeadline,remind:10};if(s.rel&&s.rel.length===10&&relPending(s))want["sr:"+s.id]={title:`${s.name} decision out`,date:s.rel,remind:1}});
  c.aid.forEach(a=>{if(a.date&&!a.done)want["a:"+a.id]={title:a.label,date:a.date,remind:10}});
  c.tests.forEach(t=>{if(t.date&&!t.score)want["t:"+t.id]={title:t.test+" test day",date:t.date,remind:7}});
  S.events=S.events.filter(e=>{if(!e.colKey)return true;const w=want[e.colKey];if(!w){if(e.gid)S.gcalDel.push(e.gid);return false}return true});
  Object.entries(want).forEach(([k,w])=>{let e=S.events.find(x=>x.colKey===k);if(!e){e={id:uid(),colKey:k,type:"other",subjectId:"",time:"",done:false,remind:w.remind};S.events.push(e)}e.title=w.title;e.date=w.date})}
function collegeDue(){const c=CO(),out=[];
  c.schools.forEach(s=>{if(s.status==="Curious")return;const left=(s.check||[]).filter(i=>!i.done).length;if(s.deadline&&!["Submitted","Accepted","Waitlisted","Deferred","Rejected","Committed"].includes(s.status))out.push({date:s.deadline,what:`${s.name} application${s.plan?" ("+s.plan+")":""}`,note:left?left+" checklist item"+(left>1?"s":"")+" left":"Checklist done, submit it"});if(s.aidDeadline)out.push({date:s.aidDeadline,what:s.name+" financial aid",note:""})});
  c.schools.forEach(s=>{if(relPending(s)&&s.rel.length===10)out.push({date:s.rel,what:s.name+" decision",note:"Tentative release date"})});
  c.aid.filter(a=>a.date&&!a.done).forEach(a=>out.push({date:a.date,what:a.label,note:"Financial aid"}));
  c.tests.filter(t=>t.date&&!t.score).forEach(t=>out.push({date:t.date,what:t.test,note:t.target?"Target "+t.target:"Test day"}));
  c.essays.filter(e=>e.status!=="Done").forEach(e=>{const s=c.schools.find(x=>x.id===e.schoolId);if(s&&s.deadline)out.push({date:s.deadline,what:"Essay: "+(e.title||e.prompt.slice(0,40)),note:e.status+(e.limit?` · ${+e.words||0}/${e.limit} words`:"")})});
  return out.filter(x=>daysUntil(x.date)>=-1).sort((a,b)=>a.date<b.date?-1:1)}
function actsCard(c,title){return `<section class="card wide"><h2>${title}</h2><p class="mute" style="margin-top:-6px">Add things as they happen so nothing's forgotten when it's time to apply. The Common App gives you 10 activities and 150 characters each.</p>
  <ul class="list">${c.acts.map(a=>`<li style="flex-wrap:wrap"><span class="tag">${a.kind==="award"?"Award":"Activity"}</span><span class="grow"><b>${esc(a.name)}</b>${a.role?" · "+esc(a.role):""}<br><span class="mute">${a.grades?"Grades "+esc(a.grades):""}${a.hrs?" · "+esc(a.hrs)+" hrs/week":""}</span></span>${colDel("acts",a.id)}
   <textarea data-col="acts:${esc(a.id)}:desc" maxlength="150" rows="2" placeholder="What you did, in 150 characters" style="width:100%">${esc(a.desc||"")}</textarea><span class="mute" style="font-size:12px">${(a.desc||"").length}/150</span></li>`).join("")||`<li class="mute">Nothing yet. Clubs, sports, jobs, family responsibilities, projects and awards all count.</li>`}</ul>
  <form class="row" data-form="colAct" autocomplete="off" style="margin-top:8px"><select name="kind" aria-label="Kind"><option value="activity">Activity</option><option value="award">Award / honor</option></select><input autocomplete="off" name="name" placeholder="e.g. Robotics club" required class="grow"><input autocomplete="off" name="role" placeholder="Role (optional)" style="width:150px"><input autocomplete="off" name="grades" placeholder="Grades e.g. 9–11" style="width:130px"><input autocomplete="off" name="hrs" type="number" min="0" step="0.5" placeholder="Hrs/wk" style="width:90px"><button class="go">Add</button></form></section>`}
function testsCard(c,plan){return `<section class="card"><h2>${plan?"Test plan":"Test scores"}</h2><ul class="list">${c.tests.map(t=>`<li><span class="grow"><b>${esc(t.test)}</b><br><span class="mute">${t.date?niceDate(t.date)+" · "+whenTxt(daysUntil(t.date)):"No date yet"}${t.target?" · target "+esc(t.target):""}</span></span><label class="mute" style="font-size:12px">Score ${colIn("tests",t.id,"score",t.score,'style="width:80px" inputmode="numeric"')}</label>${colDel("tests",t.id)}</li>`).join("")||`<li class="mute">${plan?"Plan when you'll take the PSAT, SAT or ACT.":"Add your SAT, ACT or AP scores."}</li>`}</ul>
  <form class="row" data-form="colTest" autocomplete="off" style="margin-top:8px"><input autocomplete="off" name="test" placeholder="e.g. SAT" required style="width:120px"><input autocomplete="off" type="date" name="date" aria-label="Test date"><input autocomplete="off" name="target" placeholder="Target" style="width:90px"><input autocomplete="off" name="score" placeholder="Score" style="width:90px"><button class="go">Add</button></form><p class="mute" style="font-size:13px">Upcoming test days go on your calendar.</p></section>`}

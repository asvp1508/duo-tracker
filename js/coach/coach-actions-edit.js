/* Coach actions that change or remove what's already there (by the ids the coach sees), plus the smaller lists.
   Each takes (a, go): returns the one-line label, and makes the change when go is true (inside one change(), so Undo
   and Recently deleted work as usual). Returns null when the item isn't found or the input is unusable. */
const CO_LISTS={todos:"To-do",events:"Calendar item",food:"Food",sets:"Gym set",sleep:"Night",moves:"Workout",money:"Money entry",time:"Session",cards:"Flashcard",goals:"Goal",skills:"Skill",subjects:"Subject",cds:"Countdown",bucket:"Bucket list item",saves:"Savings goal"};
const coArr=k=>k==="moves"?movesOf(S):(S[k]||[]);
const coFind=(k,id)=>coArr(k).find(x=>x&&x.id===id);
const coName=x=>x.text||x.title||x.name||x.ex||x.q||x.note||(x.bed?x.date+" "+x.bed+"-"+x.wake:"")||x.date||"";
const coDate=d=>/^\d{4}-\d\d-\d\d$/.test(String(d||""))?d:"";
Object.assign(CO_DO,{
  todo_done:(a,go)=>{const x=coFind("todos",a.id);if(!x)return null;const on=a.done!==false;if(go){x.done=on;x.doneOn=on?today():"";x.doneAt=on?Date.now():0}return (on?"Done: ":"Not done: ")+x.text},
  todo_edit:(a,go)=>{const x=coFind("todos",a.id);if(!x)return null;if(go){if(a.text)x.text=String(a.text).trim().slice(0,200)||x.text;if("due" in a)x.due=coDate(a.due);if("important" in a)x.pri=!!a.important;if(a.subject)x.subjectId=coSid(a.subject)}return "Edit to-do: "+(a.text||x.text)+(a.due?" · due "+niceDate(a.due):"")},
  event_edit:(a,go)=>{const e=coFind("events",a.id);if(!e)return null;if(go){if(a.title)e.title=String(a.title).trim().slice(0,120)||e.title;if(coDate(a.date))e.date=a.date;if("time" in a)e.time=coHM(a.time);if(["test","assignment","other"].includes(a.kind))e.type=a.kind;if(e.src==="canvas")e.edited=true}return "Edit calendar: "+(a.title||e.title)+(coDate(a.date)?" · "+niceDate(a.date):"")},
  event_done:(a,go)=>{const e=coFind("events",a.id);if(!e)return null;if(go)e.done=a.done!==false;return "Done: "+e.title},
  delete:(a,go)=>{const k=CO_LISTS[a.list]?a.list:"",x=k&&coFind(k,a.id);if(!x)return null;if(go){if(x.gid)S.gcalDel.push(x.gid);if(k==="moves")S.moves=movesOf(S);S[k]=coArr(k).filter(y=>y!==x)}return "Delete "+CO_LISTS[k]+": "+String(coName(x)).slice(0,60)},
  skill_add:(a,go)=>{const n=String(a.name||"").trim().slice(0,60);if(!n)return null;if(go)S.skills.push({id:uid(),name:n,days:{}});return "New skill: "+n},
  skill_check:(a,go)=>{const s=coFind("skills",a.id)||S.skills.find(k=>k.name.toLowerCase()===String(a.name||"").toLowerCase());if(!s||s.app)return null;const d=coDate(a.date)||today(),on=a.done!==false;if(go){if(on)s.days[d]=1;else delete s.days[d]}return (on?"Checked in: ":"Un-check: ")+s.name+(d!==today()?" · "+niceDate(d):"")},
  goal_add:(a,go)=>{const t=String(a.title||"").trim().slice(0,80),tg=+a.target;if(!t||!(tg>0))return null;const g=golFromCoach(a,t,tg);if(go)S.goals.push(g);return "New goal: "+t+" ("+golAmt(tg,g.unit)+(g.every?" every "+g.every:"")+")"},
  goal_set:(a,go)=>{const g=coFind("goals",a.id);if(!g||!isFinite(+a.cur))return null;if(!golManual(g))return null;if(go)golPut(g,+a.cur);return "Goal "+g.title+": "+golAmt(+a.cur)+" of "+golAmt(g.target,g.unit)},
  subject_add:(a,go)=>{const n=String(a.name||"").trim().slice(0,40);if(!n||S.subjects.some(s=>s.name.toLowerCase()===n.toLowerCase()))return null;if(go)S.subjects.push({id:uid(),name:n,color:["#f472b6","#facc15","#4ade80","#38bdf8","#a78bfa","#fb923c"][S.subjects.length%6]});return "New subject: "+n},
  countdown:(a,go)=>{const t=String(a.title||"").trim().slice(0,60);if(!t||!coDate(a.date))return null;if(go)S.cds=[...(S.cds||[]),{id:uid(),title:t,date:a.date,emoji:String(a.emoji||"⏳").slice(0,4),at:Date.now()}].slice(-30);return "Countdown: "+t+" · "+niceDate(a.date)},
  bucket:(a,go)=>{const t=String(a.text||"").trim().slice(0,120);if(!t)return null;if(go)S.bucket=[...(S.bucket||[]),{id:uid(),text:t,at:Date.now(),done:0}].slice(-200);return "Bucket list: "+t},
  break:(a,go)=>{const f=coDate(a.from),t=coDate(a.to),k=BR_KIND[a.kind]?a.kind:"vac";if(!f||!t||t<f||t<today()||brDays(f,t)>BR_MAX_DAYS)return null;if(go)S.breaks=brList(S).filter(b=>b&&(b.to<f||b.from>t)).concat({id:uid(),kind:k,from:f,to:t,name:String(a.name||"").slice(0,40),at:Date.now()}).slice(-20);return BR_KIND[k][1]+": "+niceDate(f)+" to "+niceDate(t)}});

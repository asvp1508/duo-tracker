const classicToday=()=>{
  const t=today(),r=recs(),top=r.find(x=>x.score>0)||r[0];
  const due=S.events.filter(e=>!e.done&&daysUntil(e.date)>=0&&daysUntil(e.date)<=(e.remind??2));
  const todoDue=S.todos.filter(x=>!x.done&&x.due&&daysUntil(x.due)<=0);
  const inbox=buddyIds().flatMap(id=>(buddies[id].nudges||[]).filter(n=>n.to===me&&n.at>S.seenNudge).map(n=>({...n,from:id})));
  const kc=kcalOn(S,t),w=S.water[t]||0,lastSleep=S.sleep.find(e=>e.date===t),studied=studyMs(S,1),goalMin=S.studyGoal||120;
  const next=upcoming()[0],openTodos=todoSort(S.todos.filter(x=>!x.done));
  const week=[...Array(7)].map((_,i)=>{const k=addDays(wkOf(t),i),from=dayBegin(k),to=dayBegin(addDays(k,1));return {k,v:S.time.concat(S.timer?[S.timer]:[]).filter(e=>e.cat==="Study"&&e.start>=from&&e.start<to).reduce((a,e)=>a+entryMs(e),0)/36e5}}),wmx=Math.max(goalMin/60,...week.map(x=>x.v),.5);
  const hour=new Date().getHours(),greet=bdLive()&&bdShowHer()?"Happy birthday":hour<dayStartH()?"Up late":hour<12?"Good morning":hour<18?"Good afternoon":"Good evening";
  const sub=next?`${next.title} ${whenTxt(daysUntil(next.date))}.`:"No deadlines coming up.";
  const empty=!S.subjects.length&&!S.skills.length&&!S.events.length;
  const shorts=[[top?"startStudy":"", top?top.s.id:"", "play", top?"Study "+top.s.name:"Study"],["", "food","food","Log food"],["","gym","gym","Log a set"],["","sleep","sleep","Log sleep"],["","todo","todo","Add to-do"],["","reflect","reflect","Reflect"],["water","","drop","+1 water"]];
  const mem=id=>{const X=id===me?S:buddies[id],live=!!X.timer;return `<button class="mem" ${id===me?'data-tab="settings"':`data-act="peek" data-id="${esc(id)}"`}><span class="av${id===me?"":" b"}${live?" live":""}">${initial(id)}${id===me?"":pdot(id)}</span>${esc(id===me?"You":firstName(id))}${id===me?"":`<small class="pres" data-pres="${esc(id)}"></small>`}<small>${live?esc(timerLabel(X,X.timer)):"🔥 "+topStreak(X)+" · "+fmtDur(studyMs(X,1))}</small></button>`};
  const unread=chatOff()||myLock()?0:chatUnread();
  return `${rfStuckCard()}${rfStrayCard()}${bdCard()}${careCard()}${topToday()}${unread?`<div class="card row chatnote"><span class="grow">💬 ${unread} new message${unread>1?"s":""} from ${esc(chatWho())}</span><button class="go" data-tab="chat">Open chat</button></div>`:""}${inbox.length?`<div class="alert b">${inbox.map(n=>`${esc(firstName(n.from))}: ${esc(n.text)}`).join("<br>")}<button data-act="seen">Got it</button></div>`:""}
  ${!Object.values(movedTo).includes(me)&&!S.subjects.length&&!S.time.length&&!S.sleep.length&&!S.food.length?`<div class="card row"><span class="grow">New Google account? If you used Duo Tracker on another Gmail, bring everything over: Settings → Backups → <b>Restore from file</b> with the backup you downloaded there.</span><button class="go" data-tab="settings">Open Settings</button></div>`:""}
  ${S.updated&&Date.now()-lsGet(".lastDownload",0)>14*864e5&&S.subjects.length+S.skills.length+S.food.length>3?`<div class="card row"><span class="grow">It's been a while since your last backup file.</span><button data-act="download">Download backup</button></div>`:""}
  ${S.gcalOn&&gPending()?`<div class="card row"><span class="grow">${gPending()} date${gPending()>1?"s":""} not in Google Calendar yet.</span><button class="go" data-act="gsync">Sync now</button></div>`:""}
  <section class="card hero" id="hero">${S.heroKrishna===false?"":`<div id="heroK" hidden></div>`}<canvas id="heroCv" aria-hidden="true"></canvas><div class="tip" id="heroTip"></div>
   <div class="over"><span class="mute" style="font-weight:700">${parseD(today()).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</span><h1>${greet},<br><em>${esc(bdLive()&&bdShowHer()?BD.name:firstName(me))}.</em></h1><p style="margin:0;font-weight:600;max-width:40ch">${esc(sub)} ${S.skills.filter(s=>s.days[t]).length} of ${S.skills.length} skills done today.</p>
   <div class="chips"><div class="chip"><b>${fmtDur(studied)}</b><span>studied today</span></div><div class="chip"><b>🔥 ${topStreak(S)}</b><span>best streak</span></div><div class="chip"><b>${gymDays(S,"wk")}</b><span>gym days this week</span></div><div class="chip"><b>${heroCount(S)}</b><span>wins in 4 weeks</span></div></div></div>
   <div class="legend"><span><i style="background:var(--red)"></i>You</span>${buddyIds().map(b=>`<span><i style="background:var(--blue)"></i>${esc(firstName(b))}</span>`).join("")}<span class="desc">Each dot is a study session, workout, night of sleep, skill day or meal day from the last 4 weeks. Drag to spin.</span></div></section>
  ${j5Card()}${lowToday()}${ckCard()}${kqToday()}${talkCard("today")}${remindHTML(due,todoDue)}
  <div class="dash"><div class="stack">

   ${empty?`<section class="card"><h2>Set up in two minutes</h2><p style="margin:0">Add subjects in <a href="#study">Study</a>, tests and due dates in <a href="#calendar">Calendar</a>, and a daily skill or two in <a href="#skills">Skills</a>.</p></section>`:""}
   <section class="card"><h2>Shortcuts</h2><div class="shorts">${shorts.map(([act,id,ic,l])=>act?`<button data-act="${act}" data-id="${esc(id)}">${icon(ic)}${esc(l)}</button>`:`<button data-tab="${id}">${icon(ic)}${esc(l)}</button>`).join("")}</div></section>
   <div class="pair">
    <section class="card"><h2>Study today</h2>${dial(studied/(goalMin*6e4),fmtDur(studied),"of "+fmtDur(goalMin*6e4)+" goal","s")}
     ${top?`<p style="text-align:center;margin:10px 0 8px"><span class="mute">Study this first</span><br><b style="font-size:20px">${esc(top.s.name)}</b><br><span class="mute">${esc(top.why)}</span></p>${S.timer&&S.timer.cat==="Study"&&S.timer.subjectId===top.s.id?`<button class="red" data-act="stop" style="width:100%">Stop timer</button>`:`<button class="red" data-act="startStudy" data-id="${esc(top.s.id)}" style="width:100%">Start ${esc(top.s.name)}</button>`}`:`<p class="mute" style="text-align:center">Add subjects to get a pick.</p>`}</section>
    <section class="card"><h2>This week</h2><p class="mute" style="margin-top:-6px">Study hours per day, Sunday to Saturday</p><div class="cols">${week.map(x=>`<div><b style="height:${x.v/wmx*100}%"></b>${parseD(x.k).toLocaleDateString(undefined,{weekday:"narrow"})}</div>`).join("")}</div>
     <div style="margin-top:14px;display:grid;gap:10px">
      <div><div class="row mute"><span class="grow">Calories</span><b class="num" style="color:var(--ink)">${kc} / ${S.foodGoal.kcal}</b></div><div class="bar"><i style="width:${Math.min(100,kc/S.foodGoal.kcal*100)}%"></i></div></div>
      <div><div class="row mute"><span class="grow">Water</span><b class="num" style="color:var(--ink)">${w} / ${S.waterGoal}</b></div><div class="bar b"><i style="width:${Math.min(100,w/S.waterGoal*100)}%"></i></div></div>
      <div><div class="row mute"><span class="grow">Sleep last night</span><b class="num" style="color:var(--ink)">${lastSleep?sleepHrs(lastSleep).toFixed(1)+"h":"–"}</b></div><div class="bar o"><i style="width:${lastSleep?Math.min(100,sleepHrs(lastSleep)/S.sleepGoal*100):0}%"></i></div></div>
     </div></section>
   </div>
  </div><div class="stack">
   ${gitaHTML(gitaDay(t),"card")}
   <section><h2 style="margin-left:4px">Your day</h2><div class="tiles">
    <div class="tile"><h2>${icon("todo")}To-do</h2>${openTodos.slice(0,4).map(x=>`<button class="sw" data-act="todo" data-id="${esc(x.id)}" role="switch" aria-checked="false"><i></i><span class="grow">${subj(x.subjectId)?`<span class="dot" style="display:inline-block;width:9px;height:9px;margin-right:6px;vertical-align:middle;background:${esc(subj(x.subjectId).color)}"></span>`:""}${esc(x.text)}${x.due?` <span class="mute"${daysUntil(x.due)<0?' style="color:var(--red)"':""}>· ${daysUntil(x.due)<0?"overdue":whenTxt(daysUntil(x.due))}</span>`:""}</span></button>`).join("")||`<p class="mute" style="margin:0">All clear.</p>`}<span class="foot">${openTodos.length} open · ${todosDone(S,1)} done today</span></div>
    <div class="tile"><h2>${icon("skills")}Daily skills</h2>${S.skills.slice(0,4).map(s=>`<button class="sw${s.days[t]?" on":""}" data-act="skill" data-id="${esc(s.id)}" role="switch" aria-checked="${!!s.days[t]}"><i></i><span class="grow">${esc(s.name)}</span><span class="mute">🔥${streak(s)}</span></button>`).join("")||`<p class="mute" style="margin:0">No skills yet.</p>`}<span class="foot">${S.skills.filter(s=>s.days[t]).length} / ${S.skills.length} done</span></div>
    <div class="tile"><h2>${icon("calendar")}Coming up</h2>${upcoming().slice(0,3).map(e=>`<div><b style="font-size:14px">${esc(e.title)}</b>${newPill(e)}<br><span class="mute">${whenTxt(daysUntil(e.date))}</span></div>`).join("")||`<p class="mute" style="margin:0">Nothing due.</p>`}<span class="foot"><a href="#calendar">Open calendar</a></span></div>
    <div class="tile"><h2>${icon("goals")}Goals</h2>${S.goals.slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)).slice(0,3).map(g=>`<div><div class="row" style="font-size:14px"><span class="grow">${esc(g.title)}</span><span class="mute num">${goalPct(g)}%</span></div><div class="bar"><i style="width:${goalPct(g)}%"></i></div></div>`).join("")||`<p class="mute" style="margin:0">No goals yet.</p>`}<span class="foot">Gym ${gymDays(S,"wk")} day${gymDays(S,"wk")===1?"":"s"} this week</span></div>
   </div></section>
   <section class="card"><h2>Members</h2><p class="reflnote" data-refl hidden></p><div class="members">${[me,...buddyIds()].map(mem).join("")}<button class="mem" data-tab="duo"><span class="av add">+</span>Invite<small>Share the link</small></button></div></section>
  </div></div>`;
};

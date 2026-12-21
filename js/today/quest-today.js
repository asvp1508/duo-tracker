function questToday(){
  const t=today(),r=recs(),top=r.find(x=>x.score>0)||r[0],L=lvOf(xpTotal(S)),xt=xpToday(S),badges=qBadges(S),boss=qBoss();
  const due=S.events.filter(e=>!e.done&&daysUntil(e.date)>=0&&daysUntil(e.date)<=(e.remind??2)),todoDue=S.todos.filter(x=>!x.done&&x.due&&daysUntil(x.due)<=0);
  const inbox=buddyIds().flatMap(id=>(buddies[id].nudges||[]).filter(n=>n.to===me&&n.at>S.seenNudge).map(n=>({...n,from:id})));
  const hour=new Date().getHours(),greet=bdLive()&&bdShowHer()?"Happy birthday":hour<dayStartH()?"Up late":hour<12?"Good morning":hour<18?"Good afternoon":"Good evening";
  const unread=chatOff()||myLock()?0:chatUnread(),w=S.water[t]||0,wg=S.waterGoal||8;
  const goal=45,onTop=top?Math.floor(timeIn(S,1,e=>e.cat==="Study"&&e.subjectId===top.s.id)/6e4):0,running=top&&S.timer&&S.timer.cat==="Study"&&S.timer.subjectId===top.s.id;
  const xpc=(n,done)=>`<span class="q-xp${done?" done":""}">+${n} XP</span>`;
  const side=[];
  for(const s of S.skills.slice(0,4))side.push(`<button class="q-row${s.days[t]?" done":""}" data-act="skill" data-id="${esc(s.id)}" role="switch" aria-checked="${!!s.days[t]}"><i></i><span class="grow">${esc(s.name)}</span>${xpc(QXP.skill,s.days[t])}</button>`);
  const sl=S.sleep.find(e=>e.date===t);side.push(sl?`<div class="q-row done"><i></i><span class="grow">Log sleep · ${sleepHrs(sl).toFixed(1)}h</span>${xpc(QXP.sleep,1)}</div>`:`<button class="q-row" data-tab="sleep"><i></i><span class="grow">Log last night's sleep</span>${xpc(QXP.sleep)}</button>`);
  side.push(`<button class="q-row${w>=wg?" done":""}" data-act="water"><i></i><span class="grow">${w>=wg?"Water goal hit":`Drink ${wg-w} more glass${wg-w>1?"es":""}`} <span class="mute">${w}/${wg}</span></span>${xpc(QXP.glass,w>=wg)}</button>`);
  const meals=S.food.filter(f=>f.date===t).length;side.push(`<button class="q-row${meals>=3?" done":""}" data-tab="food"><i></i><span class="grow">${meals?`Log your meals <span class="mute">${meals} so far</span>`:"Log what you ate"}</span>${xpc(QXP.meal,meals>=3)}</button>`);
  for(const x of todoSort(S.todos.filter(x=>!x.done)).slice(0,3))side.push(`<button class="q-row" data-act="todo" data-id="${esc(x.id)}" role="switch" aria-checked="false"><i></i><span class="grow">${esc(x.text)}${x.due?` <span class="mute"${daysUntil(x.due)<0?' style="color:var(--late)"':""}>· ${daysUntil(x.due)<0?"overdue":whenTxt(daysUntil(x.due))}</span>`:""}</span>${xpc(QXP.todo)}</button>`);
  side.splice(Math.min(side.length,S.skills.slice(0,4).length),0,...planSide(xpc),...(cardsDue().length?[`<button class="q-row" data-tab="cards"><i></i><span class="grow">Review ${cardsDue().length} flashcard${cardsDue().length>1?"s":""}</span>${xpc(Math.min(cardsDue().length,CARD_XP_CAP))}</button>`]:[]));
  const doneN=side.filter(h=>h.includes('q-row done')).length;
  const party=buddyIds().map(id=>{const X=buddies[id],l=lvOf(xpTotal(X));return `<div class="q-party"><button class="q-pm" data-act="peek" data-id="${esc(id)}">${qRing(id,l.n)}<span class="grow"><b>${esc(firstName(id))}</b> <span class="mute">Lv ${l.n} · ${X.timer?"on a quest: "+esc(timerLabel(X,X.timer)):xpToday(X)+" XP today"}</span><small class="pres" data-pres="${esc(id)}"></small></span></button></div>`}).join("");
  return `${rfStuckCard()}${rfStrayCard()}${bdCard()}${careCard()}${topToday()}${unread?`<div class="card row chatnote"><span class="grow">💬 ${unread} new message${unread>1?"s":""} from ${esc(chatWho())}</span><button class="go" data-tab="chat">Open chat</button></div>`:""}${inbox.length?`<div class="alert b">${inbox.map(n=>`${esc(firstName(n.from))}: ${esc(n.text)}`).join("<br>")}<button data-act="seen">Got it</button></div>`:""}
  ${!Object.values(movedTo).includes(me)&&!S.subjects.length&&!S.time.length&&!S.sleep.length&&!S.food.length?`<div class="card row"><span class="grow">New Google account? If you used Duo Tracker on another Gmail, bring everything over: Settings → Backups → <b>Restore from file</b> with the backup you downloaded there.</span><button class="go" data-tab="settings">Open Settings</button></div>`:""}
  ${S.updated&&Date.now()-lsGet(".lastDownload",0)>14*864e5&&S.subjects.length+S.skills.length+S.food.length>3?`<div class="card row"><span class="grow">It's been a while since your last backup file.</span><button data-act="download">Download backup</button></div>`:""}
  ${S.gcalOn&&gPending()?`<div class="card row"><span class="grow">${gPending()} date${gPending()>1?"s":""} not in Google Calendar yet.</span><button class="go" data-act="gsync">Sync now</button></div>`:""}
  <section class="card hero q-hero" id="hero">${S.heroKrishna===false?"":`<canvas class="hero-k" id="heroK" aria-hidden="true"></canvas>`}<canvas id="heroCv" aria-hidden="true"></canvas><div class="tip" id="heroTip"></div>
   <div class="over"><span class="mute" style="font-weight:700">${parseD(t).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"})}</span>
   <h1>${greet}, <em>${esc(bdLive()&&bdShowHer()?BD.name:firstName(me))}.</em></h1>
   <div class="q-lv">${qRing(me,L.n)}<div class="grow"><div class="row"><b class="grow">Level ${L.n} · ${LVNAME(L.n)}</b><span class="mute num">${L.into} / ${L.need} XP</span></div><div class="q-bar"><i style="width:${Math.max(2,L.into/L.need*100)}%"></i></div><span class="mute">${L.need-L.into} XP to level ${L.n+1}</span></div></div>
   <div class="chips"><div class="chip"><b>+${xt}</b><span>XP today</span></div><div class="chip"><b>🔥 ${topStreak(S)}</b><span>best streak</span></div><div class="chip"><b>${badges.filter(b=>b.got).length}/${badges.length}</b><span>badges this week</span></div></div></div></section>
  <div class="q-grid"><div class="stack">
   ${top?`<section class="card q-main"><div class="row"><span class="q-k">MAIN QUEST</span><span class="grow"></span>${xpc(goal)}</div>
    <h2>${esc(top.s.name)} · ${goal} min</h2><p class="mute">${esc(top.why)}</p>
    <div class="row" style="gap:12px"><div class="q-bar g grow"><i style="width:${Math.min(100,onTop/goal*100)}%"></i></div><b class="num">${onTop} / ${goal}m</b></div>
    ${running?`<button class="q-go" data-act="stop">Stop quest</button>`:`<button class="q-go" data-act="startStudy" data-id="${esc(top.s.id)}">${onTop?"Continue quest":"Start quest"}</button>`}</section>`:`<section class="card q-main"><span class="q-k">MAIN QUEST</span><h2>Pick a subject</h2><p class="mute">Add subjects in Study and the app picks your main quest.</p><button class="q-go" data-tab="study">Open Study</button></section>`}
   ${boss?`<section class="card q-boss"><div class="row"><span class="q-k" style="color:var(--late)">BOSS · ${esc(whenTxt(daysUntil(boss.ev.date)).toUpperCase())}</span><span class="grow"></span><span class="mute">ready ${boss.ready}%</span></div>
    <h2>${esc(boss.ev.title)}</h2><div class="q-bar hp"><i style="width:${100-boss.ready}%"></i></div>
    <p class="mute" style="margin:6px 0 0">${boss.sub?`Every minute of ${esc(boss.sub.name)} hits it. ${boss.need===180?boss.mins+"m in the last 7 days, 3h knocks it out.":fmtDur(boss.mins*6e4)+" of your "+fmtDur(boss.need*6e4)+" prep goal done."}`:"Link this test to a subject in Calendar so study counts against it."}</p></section>`:""}
   <section class="card q-badges"><h2>Badges this week</h2><div class="q-bwrap">${badges.map(b=>`<div class="q-b${b.got?" got":""}" style="--bc:${b.c}"><span>${icon(b.ic)}</span><small>${esc(b.l)}</small></div>`).join("")}</div></section>
  </div><div class="stack">
   <section class="card q-side"><div class="row"><h2 class="grow" style="margin:0">Side quests</h2><span class="mute">${doneN} of ${side.length}</span></div>${side.join("")}</section>
   ${party?`<section class="card"><div class="row"><h2 class="grow" style="margin:0">Party</h2><button class="linkb" data-tab="duo">Scoreboard</button></div>${party}<p class="reflnote" data-refl hidden></p></section>`:""}
  </div></div>
  ${lowToday()}${ckCard()}${kqToday()}${talkCard("today")}${remindHTML(due,todoDue)}
  ${gitaHTML(gitaDay(t),"card")}`}
/* grouped sidebar (Quest look). Phones: 4 main tabs + More, which opens every section in groups. */
const QGROUPS=[["Daily",["today","todo","calendar"]],["School",["study","cards","grades","college","time"]],["Body",["food","gym","sleep"]],["Together",["duo","chat","dharma"]],["You",["goals","skills","money","reflect","stats","settings"]]];
const QMAIN=["today","study","duo","chat"];
function questNav(){const name=Object.fromEntries(TABS),has=k=>name[k]&&(k!=="chat"||!chatOff());
  const btn=(k,cls)=>`<button data-tab="${k}" class="${k===tab?"on ":""}${cls||""}"${k===tab?' aria-current="page"':""}>${icon(k)}<span>${name[k]}</span>${k==="chat"?'<b class="nbadge" id="chatBadge"></b>':""}</button>`;
  const seen=new Set(QGROUPS.flatMap(g=>g[1])),extra=TABS.map(x=>x[0]).filter(k=>!seen.has(k)&&has(k));
  const groups=QGROUPS.map(([g,ks],i)=>`<div class="q-grp"><small>${g}</small>${ks.concat(i===4?extra:[]).filter(has).map(k=>btn(k,QMAIN.includes(k)?"pm":"")).join("")}</div>`).join("");
  return `<div class="q-brand"><span>D</span>Duo Tracker</div>${groups}<button class="q-more${ui.navMore?" on":""}" data-act="navMore" aria-expanded="${!!ui.navMore}">${icon("more")}<span>More</span></button>`}
IC.money='<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>';IC.cards='<rect x="3" y="6" width="14" height="13" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v11"/><path d="M7 11h6M7 14.5h4"/>';IC.more='<rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/>';
V.today=()=>lookQuest()?questToday():classicToday();

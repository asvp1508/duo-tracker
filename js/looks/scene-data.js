/* What a look's opening scene knows: your real day, in the few words the scenes use. D and V only exist inside the scenes (scene.js hands
   them over); out here they're LWD and LWV. */
const LW_NUM=["Nothing","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve"];
const LWD={tab:"today",tasks:[],
  get name(){return esc(firstName(me))},get duo(){const b=buddyIds()[0];return b?esc(firstName(b)):"yesterday"},get day(){return parseD(today()).toLocaleDateString("en-US",{weekday:"long"})},get date(){return parseD(today()).toLocaleDateString("en-US",{month:"long",day:"numeric"})},
  get timer(){return S.timer||S.paused},get subject(){const t=this.timer;return t?esc(t.cat==="Study"?(subjOf(S,t.subjectId)||{}).name||"Study":(skillOf(S,t)||{}).name||t.cat):"Study"},
  get goal(){return focusMs(this.timer||{method:S.studyMethod})/1e3},get secs(){return this.timer?Math.min(this.goal,elapsed()/1e3|0):0},get running(){return !!S.timer},
  get study(){return Math.round(studyMs(S,1)/6e4)},get studyGoal(){return 180},get water(){return S.water[today()]||0},get waterGoal(){return S.waterGoal||8},
  get sleep(){const e=S.sleep.slice().sort((a,b)=>a.date<b.date?1:-1)[0];return e?+sleepHrs(e).toFixed(1):0},get streak(){return topStreak(S)},get xp(){return xpToday(S)},
  get her(){const X=buddies[buddyIds()[0]];return {xp:X?xpToday(X):0,now:X&&X.timer?esc(timerLabel(X,X.timer)):"a break",mins:0}},
  get test(){const e=S.events.filter(e=>!e.done&&e.type==="test"&&daysUntil(e.date)>=0).sort((a,b)=>a.date<b.date?-1:1)[0];return e?esc(e.title)+" "+whenTxt(daysUntil(e.date)):"No tests coming up"},
  left(){return lwDay.left},doneN(){return this.tasks.filter(t=>t.done).length},toggle(i){lwRun(this.tasks[i])},say(){},go(){},play(){}};
const lwClock=s=>pad(s/60|0)+":"+pad((s|0)%60);
const LWV={left:()=>LWD.left(),done:()=>LWD.doneN(),total:()=>LWD.tasks.length,time:()=>lwClock(LWD.goal-LWD.secs),mm:()=>lwClock(LWD.goal-LWD.secs).split(":")[0],ss:()=>lwClock(LWD.goal-LWD.secs).split(":")[1],
  study:()=>fmtDur(studyMs(S,1)),water:()=>LWD.water,xp:()=>LWD.xp,play:()=>LWD.running?"Pause":"Start",word:()=>{const n=LWD.left();return n?(LW_NUM[n]||n)+(n===1?" thing":" things"):"Nothing"},things:()=>LWD.left()===1?"thing left":"things left",
  gap:()=>Math.abs(LWD.her.xp-LWD.xp),ahead:()=>(LWD.xp>=LWD.her.xp?"ahead of ":"behind ")+LWD.duo};
const lwV=(k,tag="span")=>`<${tag} data-v="${k}">${LWV[k]()}</${tag}>`;
const lwTk=f=>LWD.tasks.map(t=>`<button class="tk${t.done?" done":""}" data-task="${t.id}" aria-pressed="${t.done}">${f(t)}</button>`).join("");
/* The six tasks of the scene stay the same six all day, so ticking one changes it in place instead of moving the list. */
const lwCut=(s,n)=>s.length>n?s.slice(0,n-1).trimEnd()+"…":s;
function lwRow(r){const b=r.matches("button")?r:r.querySelector("button")||r,d=b.dataset,g=(r.querySelector(".grow")||r).cloneNode(true),m=g.querySelector(".mute"),w=m?m.textContent.replace(/^[\\s·]+/,"").split(",")[0]:"";m?.remove();
  return {k:[d.act,d.id,d.tab].join("|")+(d.id?"":g.textContent.trim().split(" ")[0]),act:d.act,arg:d.id,tab:d.tab,t:esc(lwCut(g.textContent.trim(),24)),s:"",w:esc(lwCut(w,16)),done:r.classList.contains("done"),el:r}}
function lwPick(L){const all=L.map(lwRow),same=LWD.of===today()+me,old=same?LWD.tasks:[],out=[],said=[];
  for(const o of old){const n=all.find(x=>x.k===o.k),gone=!n&&o.act==="todo"&&find("todos",o.arg)?.done;if(n||gone)out.push(Object.assign(o,n||{done:true,el:null}))}
  for(const n of all)if(out.length<6&&!n.done&&!out.some(o=>o.k===n.k))out.push(n);
  for(const n of all)if(out.length<6&&!out.some(o=>o.k===n.k))out.push(n);
  for(const [t,tab] of [["Plan tomorrow","todo"],["Look at the week","calendar"],["Check your goals","goals"],["Practice a skill","skills"],["Write it down","reflect"],["See your stats","stats"]])if(out.length<6)out.push({k:"x"+tab,tab,t,s:"",w:"",done:false});
  out.forEach((t,i)=>{if(t.was!==undefined&&t.was!==t.done)said.push(t);t.was=t.done;t.id=i});LWD.of=today()+me;LWD.tasks=out;LWD.said=said;return out.map(t=>t.el).filter(Boolean)}
function lwRun(t){if(!t)return;if(t.act&&ACT[t.act])ACT[t.act](t.arg);else if(t.tab)goTo(t.tab)}

/* ---------- desk mode: what it shows ----------
   Everything comes from what's already loaded on the device, so desk mode reads nothing from Firebase, and it only
   saves when you tap something (a glass of water, a tick, the timer). */
/* the most urgent thing: to-dos in the To-do tab's order, plus dates that never had a to-do, soonest first */
function deskNext(){const T=todoSort(S.todos.filter(t=>!t.done)),has=new Set(S.todos.map(t=>t.ev).filter(Boolean));
  const E=S.events.filter(e=>!e.done&&!has.has(e.id)&&daysUntil(e.date)>=0&&daysUntil(e.date)<=14);
  const L=[...T.map(t=>({k:"todo",id:t.id,title:t.text,due:t.due||"",sid:todoSubj(t)})),...E.map(e=>({k:"ev",id:e.id,title:e.title,due:e.date,time:e.time||"",sid:e.subjectId||"",tick:e.type==="assignment"}))];
  return L.map((x,i)=>[x,i]).sort(([a,i],[b,j])=>(a.due?0:1)-(b.due?0:1)||(a.due<b.due?-1:a.due>b.due?1:0)||i-j).map(([x])=>x)}
function deskNextHTML(){const L=deskNext(),on=S.sess&&S.sess.todo&&L.find(x=>x.id===S.sess.todo),x=on||L[0];
  if(!x)return `<small>Next up</small><b class="dkt">Nothing left to do</b><span class="dkm">Enjoy it.</span>`;
  const s=subj(x.sid),n=x.due?daysUntil(x.due):null,late=n!==null&&n<0,more=L.length-1;
  const meta=[s&&s.name!==x.title?esc(s.name):"",n===null?"":`<span class="${late?"late":n<=1?"soon":""}">${late?"overdue":"due "+whenTxt(n)}${x.time?" "+esc(x.time):""}</span>`,more?more+" more after":""].filter(Boolean).join(" · ");
  return `<small>${on?"Working on":"Next up"}</small><div class="dkrow">${x.k==="todo"||x.tick?`<button class="dkck" data-act="deskDone" data-id="${esc(x.id)}" data-k="${x.k}" aria-label="Mark done: ${esc(x.title)}"></button>`:""}<b class="dkt">${esc(x.title)}</b></div><span class="dkm">${meta}</span>`}
/* the timer: running, paused, on a break, or how much you've studied today with a Start button */
function deskTimer(){const b=S.brk,t=S.timer||S.paused,btn=(a,l,go)=>`<button${go?' class="go"':""} data-act="${a}">${l}</button>`;
  if(b&&!t){const left=b.dur-(Date.now()-b.start);return {on:1,p:Math.min(1,1-left/b.dur),n:left>0?"Break":"Break's over",t:focusClock(Math.abs(left)),b:btn("nextRound",left>0?"Skip break":"Start round "+(b.round+1),left<=0)+btn("focusStop","Done")}}
  if(!t)return {n:"Studied today",t:fmtDur(timeIn(S,1,e=>e.cat==="Study")),b:btn("deskStart","Start studying",1)};
  const m=methodOf(t.method),ms=elapsed(),f=focusInfo(),five=typeof j5On==="function"&&j5On();
  /* "Just 5 minutes" asks a question when the 5 are up (js/study/five-minutes.js) */
  if(five&&ms>=focusMs(t))return {on:1,p:1,n:"5 minutes done",t:focusClock(ms),b:btn("j5Keep","Keep going",1)+btn("j5Stop","Stop here")};
  return {on:1,off:!!S.paused,p:t.cat==="Study"?Math.min(1,ms/focusMs(t)):0,n:(S.paused?"Paused · ":"")+f.name,t:focusClock(m.brk&&t.cat==="Study"?Math.max(0,m.focus*6e4-ms):ms),b:btn("focusPause",S.paused?"Resume":"Pause",!!S.paused)+btn("focusStop","Stop")}}
/* Start: on the next thing if it's schoolwork, else what the app ranks first */
function deskStart(){const x=deskNext()[0],r=recs()[0];
  if(x&&x.sid)x.k==="todo"?ACT.studyTodo(x.id):studyStart(x.sid);else if(r)studyStart(r.s.id);else startTimer("Study")}

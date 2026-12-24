/* ---------- lock-in streak (2026-12-24) ----------
   A lock-in = you and your duo studying at the same time for 25 minutes. Breaks up to 20 minutes are fine; quitting before
   25 means it doesn't count. The streak is days in a row with one. Worked out from both people's logs, so nothing new is
   stored and both of you see the same number. A vacation or school break day (either of you) doesn't break it. */
const LK_MIN=25*6e4,LK_GAP=20*6e4,LKM={};
/* time added by hand starts at noon on the dot (FORMS.manual), and nobody was locked in for that */
const lkIv=X=>studyIv(X).filter(([a])=>a%36e5!==0);
/* one shared day clock, so the day rolls over at the same moment for both */
const lkClock=b=>({dayStart:Math.max(dayStartH(S),dayStartH(buddies[b]))});
function lkStretches(A,B){const out=[];let i=0,j=0;while(i<A.length&&j<B.length){const lo=Math.max(A[i][0],B[j][0]),hi=Math.min(A[i][1],B[j][1]);
    if(hi>lo){const l=out[out.length-1];if(l&&lo-l.end<=LK_GAP){l.ms+=hi-lo;l.end=hi}else out.push({at:lo,end:hi,ms:hi-lo})}
    if(A[i][1]<B[j][1])i++;else j++}return out}
function lkInfo(b){const B=buddies[b],tk=X=>X.timer?X.timer.start:0,k=[me,S.updated,B.updated,S.time.length,B.time.length,tk(S),tk(B),Math.floor(Date.now()/6e4)].join();
  if(LKM[b]&&LKM[b].k===k)return LKM[b];
  const C=lkClock(b),t=today(C),days={},L=lkStretches(lkIv(S),lkIv(B));L.forEach(x=>{const d=dayOf(x.at,C);days[d]=Math.max(days[d]||0,x.ms)});
  const ok=d=>(days[d]||0)>=LK_MIN,first=Object.keys(days).sort()[0]||t;let run=0,best=0,total=0;
  for(let d=first;d<=t;d=addDays(d,1)){if(ok(d)){run++;total++;best=Math.max(best,run)}else if(d!==t&&!brOn(S,d)&&!brOn(B,d))run=0}
  const l=L[L.length-1],cur=l&&Date.now()-l.end<=LK_GAP&&dayOf(l.at,C)===t?l.ms:0;
  return LKM[b]={k,t,days,run,best,total,cur,done:ok(t)}}
const lkDays=n=>n+" day"+(n===1?"":"s");
const lkLeft=I=>Math.max(1,Math.ceil((LK_MIN-I.cur)/6e4));

/* inside the "Studying together" card and on the focus screen */
function lkLine(b){const I=lkInfo(b);if(I.done)return `<div class="lkline">🔒 Today's lock-in is done. Streak: <b>${lkDays(I.run)}</b>.</div>`;
  return `<div class="lkline">🔒 ${lkLeft(I)} more min together ${I.run?`makes it <b>${I.run+1} days</b> in a row`:"starts a lock-in streak"}<div class="bar" aria-hidden="true"><i style="width:${Math.min(100,I.cur/LK_MIN*100).toFixed(0)}%"></i></div></div>`}
const lkFocus=b=>{const I=lkInfo(b);return I.done?`🔒 Lock-in done · ${lkDays(I.run)}`:`🔒 ${lkLeft(I)} min to lock in`};
/* Today, from 5 PM: only when there's a streak to lose */
function lkRisk(){const h=new Date().getHours();if(peek||gentle()||(h<17&&h>=dayStartH()))return "";
  return buddyIds().filter(b=>{const I=lkInfo(b);return I.run&&!I.done&&!tgNow(b)&&!brNow(buddies[b])}).map(b=>`<div class="card wide row lkrisk"><span class="grow">🔒 <b>${lkDays(lkInfo(b).run)}</b> of locking in with ${esc(firstName(b))}. 25 minutes together tonight keeps it.</span>${tgInviteBtn(b)}</div>`).join("")}
/* Duo tab */
function lkCard(b){const I=lkInfo(b),n=esc(firstName(b)),L=[...Array(14)].map((_,i)=>addDays(I.t,i-13));
  return `<section class="card wide lkcard"><h2>Lock-in streak</h2><div class="row"><div class="grow"><p class="big">🔒 ${lkDays(I.run)}</p><p class="mute">${I.done?"Today's is done.":tgNow(b)?`${lkLeft(I)} more min finishes today's.`:"Study at the same time for 25 minutes to get today's. Quit early and it doesn't count."} Best ${I.best} · ${I.total} in total with ${n}.</p></div>${I.done||tgNow(b)?"":tgInviteBtn(b)}</div>
   <div class="lkdots" role="img" aria-label="${L.filter(d=>(I.days[d]||0)>=LK_MIN).length} of the last 14 days had a lock-in">${L.map(d=>{const m=I.days[d]||0;return `<i class="${m>=LK_MIN?"on":m?"part":""}${d===I.t?" now":""}" data-tip="${esc(niceDate(d))}: ${m?fmtDur(m)+" together":"no lock-in"}"></i>`}).join("")}</div></section>`}

/* stopping before the 25 minutes are up asks once */
function lkStay(){const b=buddyIds().find(id=>{if(!tgNow(id))return false;const I=lkInfo(id);return !I.done&&I.cur>=6e4});if(!b)return true;const I=lkInfo(b);
  return confirm(`${lkLeft(I)} more min with ${firstName(b)} finishes today's lock-in${I.run?" and keeps your "+I.run+"-day streak":""}. Stop anyway?`)}
setInterval(()=>{if(!me||loading||peek||!S.timer)return;for(const b of buddyIds()){if(!tgNow(b))continue;const I=lkInfo(b);if(!I.done||lsGet(".lkDone."+b,"")===I.t)continue;
  lsSet(".lkDone."+b,I.t);toast(`🔒 Locked in with ${firstName(b)}. ${lkDays(I.run)} in a row`);burst(document.getElementById("focusDuo")||document.querySelector(".tgcard"),true)}},1e4);

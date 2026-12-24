/* ================= Dec 19 batch 1: study together, test prep planner, Week Wrapped, duo bets, forgotten-timer check ================= */
/* ---------- study together ----------
   Nothing new is stored for the overlap itself: it's worked out from both people's study logs (and running timers).
   Every minute you and your duo are both studying earns 1 extra XP on top of the usual 1 XP a minute.
   S.tg = {at, sid} is an open invite ("study with me?") that shows on your duo's Today for 20 minutes. */
const TG_OPEN=20*6e4;
const studyIv=X=>(X&&X.time||[]).filter(e=>e.cat==="Study"&&e.end>e.start).map(e=>[e.start,e.end]).concat(X&&X.timer&&X.timer.cat==="Study"?[[X.timer.start,Date.now()]]:[]).sort((a,b)=>a[0]-b[0]);
function overlapMs(A,B,from=0,to=Infinity){const a=studyIv(A),b=studyIv(B);let i=0,j=0,s=0;while(i<a.length&&j<b.length){const lo=Math.max(a[i][0],b[j][0],from),hi=Math.min(a[i][1],b[j][1],to);if(hi>lo)s+=hi-lo;if(a[i][1]<b[j][1])i++;else j++}return s}
const tgPartners=X=>X===S?buddyIds().map(id=>buddies[id]):[S];
function tgMs(X,w){const ww=w==null?null:win(X,w),from=ww?dayBegin(ww.a,X):0,to=ww?dayBegin(addDays(ww.b,1),X):Infinity;return tgPartners(X).reduce((a,B)=>a+overlapMs(X,B,from,to),0)}
const tgXP=(X,w)=>Math.floor(tgMs(X,w)/6e4);
const tgNow=id=>{const B=buddies[id];return !!(B&&B.timer&&B.timer.cat==="Study"&&S.timer&&S.timer.cat==="Study")};
function tgInvites(){return buddyIds().filter(id=>{const g=buddies[id].tg;return g&&Date.now()-g.at<TG_OPEN&&lsGet(".tgSeen."+id,0)<g.at})}
function tgCard(){if(peek)return "";const out=[];
  for(const id of buddyIds()){const B=buddies[id],bt=B.timer&&B.timer.cat==="Study"?B.timer:null,inv=tgInvites().includes(id),mine=S.timer&&S.timer.cat==="Study";
    if(bt&&mine){const m=Math.floor(tgMs(S,1)/6e4);out.push(`<section class="card wide tgcard on"><div class="tgav"><span>${initial(me)}</span><span>${initial(id)}</span></div><div class="grow"><b>Studying together with ${esc(firstName(id))}</b><br><span class="mute">${m} together minute${m===1?"":"s"} today, each one worth double XP. ${esc(firstName(id))} is on ${esc(timerLabel(B,bt).replace(/^Studying /,""))}.</span>${lkLine(id)}</div></section>`);continue}
    if(bt||inv){const subs=S.subjects.slice(0,5);out.push(`<section class="card wide tgcard"><div class="tgav"><span>${initial(id)}</span></div><div class="grow"><b>${bt?`${esc(firstName(id))} is studying ${esc((subjOf(B,bt.subjectId)||{}).name||"")} right now`:`${esc(firstName(id))} wants to study together`}</b><br><span class="mute">Join in and every minute you overlap counts double XP for both of you, and 25 minutes counts for your lock-in streak.</span>
      <div class="row tgjoin">${subs.map(s=>`<button class="go" data-act="tgJoin" data-id="${esc(s.id)}" data-b="${esc(id)}">${esc(s.name)}</button>`).join("")}<button data-act="tgJoin" data-id="" data-b="${esc(id)}">${subs.length?"Something else":"Join"}</button>${inv&&!bt?`<button class="linkb" data-act="tgNo" data-b="${esc(id)}">Not now</button>`:""}</div></div></section>`)}}
  return out.join("")}
function tgInviteBtn(id){const g=S.tg,open=g&&Date.now()-g.at<TG_OPEN;return `<button data-act="tgInvite" data-id="${esc(id)}"${open?" disabled":""}>🤝 ${open?"Invite sent":"Study together"}</button>`}
function tgFocus(el){const f=el.querySelector("#focusDuo");if(!f)return;const ids=buddyIds().filter(id=>{const B=buddies[id];return B.timer&&B.timer.cat==="Study"});
  const h=ids.length&&S.timer&&S.timer.cat==="Study"?ids.map(id=>{const B=buddies[id];return `<span class="fduo">🤝 ${esc(firstName(id))} · ${esc((subjOf(B,B.timer.subjectId)||{}).name||"studying")} · <span class="num">${fmtClock((B.timer.acc||0)+Date.now()-B.timer.start)}</span></span><small>${lkFocus(id)}</small>`}).join("")+`<small>Together time counts double XP</small>`:"";
  if(f.dataset.h!==h.replace(/\d+:\d+:\d+/g,"")){f.dataset.h=h.replace(/\d+:\d+:\d+/g,"")}f.innerHTML=h}

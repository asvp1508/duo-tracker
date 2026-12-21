/* ---------- forgotten timers ----------
   S.timer.seen = the last time someone was using the app while the timer ran (written about every 10 minutes, synced).
   If a timer has run 3+ hours and nobody's been on for 90+ minutes, the app asks before counting all of it. */
const TM_LONG=3*36e5,TM_AWAY=90*6e4;
function tmCheck(){const t=S.timer;if(!t||!me||!rlOpen||document.hidden||document.getElementById("tmChk"))return;const now=Date.now(),seen=Math.max(t.seen||0,t.start,t.ok||0),run=elapsed();
  if(run>TM_LONG&&now-seen>TM_AWAY&&now-(t.ok||0)>TM_LONG){tmAsk(seen);return}
  if(now-lastAct<2*6e4&&now-(t.seen||0)>10*6e4){t.seen=now;save()}}
function tmAsk(seen){const t=S.timer,el=document.createElement("div");el.className="sheet";el.id="tmChk";const at=new Date(seen).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"}),day=dayOf(seen)!==today()?" "+niceDate(dayOf(seen)):"";
  el.innerHTML=`<form autocomplete="off"><h2>Still going?</h2><p>Your <b>${esc(timerLabel(S,t))}</b> timer has been running for <b>${fmtDur(elapsed())}</b>. The last time anyone used the app was <b>${esc(at+day)}</b>.</p>
   <div style="display:grid;gap:8px;margin-top:12px"><button class="go" type="button" data-tm="cut">Stop it at ${esc(at)}</button><button type="button" data-tm="now">Stop it now (count all ${fmtDur(elapsed())})</button><button type="button" data-tm="keep">I'm still studying, keep going</button><button type="button" class="linkb" data-tm="del" style="color:var(--late)">Throw this session away</button></div></form>`;
  document.body.appendChild(el);el.addEventListener("click",e=>{const b=e.target.closest("[data-tm]");if(!b)return;const k=b.dataset.tm;el.remove();tmDo(k,seen)})}
function tmDo(k,seen){const t=S.timer;if(!t)return;
  if(k==="keep"){t.ok=Date.now();t.seen=Date.now();save();toast("Okay, the timer keeps going");return}
  if(k==="now"){ACT.stop();return}
  const start=t.start;S.paused=null;S.brk=null;S.timer=null;S.sess=null;
  if(k==="cut"&&seen-start>3e4)S.time.push({id:uid(),cat:t.cat,subjectId:t.subjectId,start,end:seen,...sessTag(t)});
  save();closeFocus();render();toast(k==="cut"?"Stopped at "+new Date(seen).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})+", logged "+fmtDur(Math.max(0,seen-start)):"Session thrown away")}
setInterval(()=>{try{tmCheck()}catch(e){}},2e4);document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(()=>{try{tmCheck()}catch(e){}},800)});

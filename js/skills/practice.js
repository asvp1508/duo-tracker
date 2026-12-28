/* Practising: the ordinary timer and full-screen focus, with cat "Skill". When a session ends, the day is ticked if you've put in the
   minutes, and a small sheet asks what you did and where to start next time. */
{const was=stopTimer;stopTimer=function(silent,ask,keep){const t=S.timer,sk=t&&t.cat==="Skill"?t:null;was(silent,ask,keep);if(!sk)return;
  if(skTick(sk.subjectId,dayOf(sk.start))){save();if(!silent)render()}
  if(ask||!silent)setTimeout(()=>skAsk(sk.subjectId),400)}}
{const was=endSession;endSession=function(){const t=S.timer||S.paused;was();if(t&&t.cat==="Skill")setTimeout(()=>skAsk(t.subjectId),400)}}
function skAsk(id){const sk=find("skills",id),x=S.time.filter(e=>e.cat==="Skill"&&e.subjectId===id&&e.end&&Date.now()-e.end<15*6e4).sort((a,b)=>b.end-a.end)[0];if(!sk||!x||peek)return;
  document.getElementById("skSheet")?.remove();const st=skNext(sk),min=Math.floor(skByDay(sk)[dayOf(x.start)]||0),el=document.createElement("div");el.className="sheet";el.id="skSheet";el.setAttribute("role","dialog");el.setAttribute("aria-label","After practice");
  el.innerHTML=`<form autocomplete="off" class="skform"><h2>${esc(sk.name)}: ${skDur(min)} today</h2>${sk.days[dayOf(x.start)]?"":`<p class="mute">${skDur(Math.max(1,skMin(sk)-min))} more and today counts.</p>`}
  <label>What did you work on?<input autocomplete="off" name="note" maxlength="140" value="${esc(x.note||"")}"></label><label>Where do you start next time?<input autocomplete="off" name="next" maxlength="140" value="${esc(sk.next||"")}"></label>
  ${st?`<label class="opt"><input type="checkbox" name="did"><span>I can do this now: <b>${esc(st.t)}</b></span></label>`:""}<div class="row"><button class="go">Save</button><button type="button" data-x>Skip</button></div></form>`;
  document.body.appendChild(el);const f=el.querySelector("form"),close=()=>{el.remove();removeEventListener("keydown",key)},key=e=>{if(e.key==="Escape")close()};addEventListener("keydown",key);
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-x]"))close()});
  f.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();const note=f.elements.note.value.trim(),next=f.elements.next.value.trim(),did=!!(f.elements.did&&f.elements.did.checked);close();
    /* looked up again: a sync may have replaced them while the sheet was open */
    change(()=>{const s=find("skills",id),t=find("time",x.id),q=st&&s&&(s.steps||[]).find(y=>y.id===st.id);if(t)t.note=note;if(s)s.next=next;if(did&&q)q.done=today()},did?"Step done":"Saved")})}

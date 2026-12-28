/* ---------- full-screen study (focus) ---------- */
let focusOn=false;
const elapsed=()=>S.timer?(S.timer.acc||0)+Date.now()-S.timer.start:S.paused?S.paused.acc:0;
const focusClock=ms=>{const t=Math.max(0,Math.floor(ms/1e3)),h=Math.floor(t/3600),m=Math.floor(t/60)%60,x=t%60;return (h?h+":"+pad(m):m)+":"+pad(x)};
function focusInfo(){const t=S.timer||S.paused||(S.brk&&{...S.brk,cat:"Study"});if(!t)return null;const sub=t.cat==="Study"?subjOf(S,t.subjectId):null;return {t,name:sub?sub.name:(skillOf(S,t)||{}).name||t.cat,color:sub&&/^#[0-9a-f]{6}$/i.test(sub.color)?sub.color:"#8fb0ff"}}
function openFocus(){const f=focusInfo();if(!f)return;try{bdAmbStop()}catch(e){}closeFocus(true);focusOn=true;
  const el=document.createElement("div");el.className="focus";el.id="focus";el.setAttribute("role","dialog");el.setAttribute("aria-label","Study session");
  el.innerHTML=`<canvas id="focusCv" aria-hidden="true"></canvas><div class="ftop"><span>duo · focus</span><button class="fx" data-act="focusExit" aria-label="Leave full screen (timer keeps going)">✕</button></div>
  <div class="fbot"><div class="fsub">${esc(f.name)}</div><div id="focusGoal"></div><div id="focusDuo" class="fduow"></div><div class="fpd" id="focusPd"></div><div class="ftime" id="focusTime">${focusClock(elapsed())}</div><div class="fnote" id="focusNote"></div>
  <div class="fdots" id="focusDots"></div><div class="fctl" id="focusCtl"></div><div class="fsndw">${fsBar()}</div></div>`;
  document.body.appendChild(el);document.body.style.overflow="hidden";
  startBloom(el.querySelector("#focusCv"),{cy:.5,size:.17,stem:.55,pal:{core:"#fff1f6",mid:"#cdb6ff",tip:f.color},open:()=>S.brk?1:.18+.82*Math.min(1,elapsed()/focusMs(S.timer||S.paused)),rise:()=>S.brk?1:elapsed()/focusMs(S.timer||S.paused)});
  focusTick();{const p=fsPref();if(p.k!=="off"&&(!FSN||FSN.k!==p.k))fsPlay(p.k,p.v)}}
function closeFocus(quiet){if(!quiet)try{fsStop()}catch(e){}const el=document.getElementById("focus");if(el){cancelAnimationFrame(bloomRAF);el.remove();setTimeout(()=>{try{bdCheck()}catch(e){}},0)}document.body.style.overflow="";if(!quiet)focusOn=false}
function focusTick(){const el=document.getElementById("focus");if(!el)return;impPop();const q=s=>el.querySelector(s),b=S.brk,t=S.timer||S.paused,m=methodOf(b?b.method:t&&t.method),fm=m.focus*6e4,ms=elapsed(),timed=m.brk>0;
  const ctl=b?(Date.now()-b.start>=b.dur?`<button class="go" data-act="nextRound">Start round ${b.round+1}</button><button data-act="focusStop">I'm done</button>`:`<button data-act="nextRound">Skip break</button><button data-act="focusStop">I'm done</button>`):`<button data-act="focusPause">${S.paused?"Resume":"Pause"}</button><button data-act="focusStop">Stop</button>`;
  const key=(b?"b"+(Date.now()-b.start>=b.dur):"f")+!!S.paused;if(el.dataset.k!==key){q("#focusCtl").innerHTML=ctl;el.dataset.k=key}
  el.classList.toggle("paused",!!S.paused);el.classList.toggle("onbreak",!!b);
  {const ss=S.sess||{},td=ss.todo&&find("todos",ss.todo),g=ss.mg,gh=(td?`<div class="fwork">📎 ${esc(td.text)}</div>`:"")+(g&&g.text?`<span class="fgoal">🎯 ${g.done?"<s>":""}${esc(g.text)}${g.done?"</s> ✓":""}${g.done?"":`<button class="go" data-act="mgDone">Done ✓</button>`}</span>`:"");const fg=q("#focusGoal");if(fg&&fg.dataset.h!==gh){fg.innerHTML=gh;fg.dataset.h=gh}}
  try{tgFocus(el)}catch(e){}{const pd=q("#focusPd");if(pd){const l=b?"":pdLine();if(pd.textContent!==l)pd.textContent=l}}
  const round=b?b.round:(t&&t.round)||1,cyc=m.every||0;
  q("#focusDots").innerHTML=timed?(cyc?[...Array(cyc)].map((_,i)=>{const r=((round-1)%cyc)+1;return `<i class="${i+1<r||(b&&i+1===r)?"on":i+1===r?"now":""}"></i>`}).join(""):"")+`<span>${esc(m.n)} · round ${round}</span>`:"";
  if(b){const left=b.dur-(Date.now()-b.start);q("#focusTime").textContent=left>0?focusClock(left):"+"+focusClock(-left);q("#focusNote").textContent=left>0?"Break. Get up, drink water, look at something far away.":"Break's over. Ready when you are."}
  else if(timed){q("#focusTime").textContent=focusClock(Math.max(0,fm-ms));q("#focusNote").textContent=S.paused?"Paused":`Krishna is fully out at ${m.focus}:00, then a ${m.every&&round%m.every===0?m.long:m.brk} minute break`}
  else{q("#focusTime").textContent=focusClock(ms);q("#focusNote").textContent=S.paused?"Paused":ms<fm?"The lotus opens fully at 45 minutes":"Fully open. Nice work."}}
/* Micro goal ideas: the app proposes a small, concrete first step from the assignment (and subject) the session is for.
   First idea is the default; the person can swap to another idea or type their own. */
function mgIdeas(t,subjectId){
  const e=t&&evOf(S,t.ev),sid=subjectId||(t&&todoSubj(t))||"",sn=((subjOf(S,sid)||{}).name||"").toLowerCase();
  const raw=String((e&&e.title)||(t&&t.text)||"").replace(/\s+/g," ").trim(),all=(raw+" "+((t&&t.text)||"")+" "+sn).toLowerCase(),nm=raw.length>34?raw.slice(0,34).replace(/\s+\S*$/,"")+"…":raw,on=nm?" · "+nm:"";
  const has=r=>r.test(all),I=[];
  const nums=raw.match(/(?:pages?|pp\.?|problems?|questions?|#|qs?)\s*(\d+)\s*[-–to]+\s*(\d+)/i);
  if(nums){const a=+nums[1],b=+nums[2];if(b>a&&b-a<400){const span=b-a+1,step=/page|pp/i.test(nums[0])?Math.min(span,10):Math.min(span,5);I.push((/page|pp/i.test(nums[0])?"Read pages ":"Finish #")+a+(/page|pp/i.test(nums[0])?" to ":"–")+(a+step-1)+on)}}
  if(e&&e.type==="test"||has(/\b(test|quiz|exam|midterm|final|unit review)\b/))I.push("Make 10 flashcards"+on,"Do 10 practice questions"+on,"Rewrite one page of notes from memory");
  if(has(/\b(essay|paper|draft|write|writing|paragraph|thesis|dbq|leq|saq|argument|response|reflection|letter|story|poem)\b/))I.push("Write the intro paragraph"+on,"Outline 3 main points"+on,"Write 200 words"+on);
  if(has(/\b(discussion|post|forum|reply)\b/))I.push("Write the first draft of the post"+on);
  if(has(/\b(lab)\b/))I.push("Fill in the data table"+on,"Write the procedure section"+on);
  if(has(/\b(project|presentation|slides?|poster|video)\b/))I.push("Make 3 slides"+on,"Finish one section"+on);
  if(has(/\b(vocab|vocabulary|words|spanish|french|latin|chinese|german|language)\b/))I.push("Learn 10 new words"+on);
  if(has(/\b(problems?|worksheet|homework|hw|practice|set|exercises?|math|algebra|geometry|calc|calculus|stats|statistics|physics|chem|chemistry|equations?|mcq|frq)\b/))I.push("Finish 3 problems"+on,"Finish 5 problems"+on,"Check answers to the first 5");
  if(has(/\b(read|reading|chapter|ch\.\s*\d|novel|book|article|pages?|annotat)/))I.push("Read 10 pages"+on,"Annotate one section"+on);
  if(has(/\b(notes|cornell|outline|study guide)\b/))I.push("Finish one page of notes"+on);
  I.push(nm?"Finish the first part of "+nm:"Finish one small piece without stopping","Work 20 minutes straight, no phone");
  return [...new Set(I.map(x=>x.slice(0,120)))].slice(0,5)}
/* Starting a study session: pick which assignment to-do it's for (that's what scores), and set a micro goal if you've turned those on. */
function studyStart(subjectId,todoId){
  if(peek)return;document.getElementById("startSheet")?.remove();
  const linked=S.todos.filter(t=>!t.done&&evOf(S,t.ev)),forS=t=>subjectId&&todoSubj(t)===subjectId;
  const L=(subjectId?linked.filter(t=>forS(t)||t.id===todoId):linked).slice(0,10),pre=todoId&&linked.some(t=>t.id===todoId)?todoId:subjectId&&L[0]&&forS(L[0])?L[0].id:"";
  const go=(tid,mg)=>{const t=tid&&find("todos",tid);const sid=subjectId||(t&&(t.subjectId||(evOf(S,t.ev)||{}).subjectId))||"";startTimer("Study",sid);S.sess={todo:t?t.id:"",ev:t?t.ev:"",mg:mg?{text:mg.slice(0,120),at:Date.now()}:null};save();render();openFocus();if(mg)toast("Chat's locked till you finish: "+mg.slice(0,60))};
  if(!S.mgOn&&(todoId||!L.length)){go(pre,"");return}
  const sn=subjOf(S,subjectId),el=document.createElement("div");el.className="sheet";el.id="startSheet";
  el.innerHTML=`<form autocomplete="off"><h2>Start ${esc(sn?sn.name:"studying")}</h2>${L.length?`<p class="mute" style="margin:0 0 6px">What's this session for? Time on an assignment counts for points.</p>${L.map(t=>{const e=evOf(S,t.ev);return `<label class="opt"><input type="radio" name="w" value="${esc(t.id)}"${t.id===pre?" checked":""}><span><b>${esc(t.text)}</b><br><span class="mute" style="font-size:13px">📎 ${esc(evLabel(e))}</span></span></label>`}).join("")}<label class="opt"><input type="radio" name="w" value=""${pre?"":" checked"}><span><b>Just studying</b><br><span class="mute" style="font-size:13px">Still logged, but doesn't count for points</span></span></label>`:`<p class="mute" style="margin:0 0 6px">${sn&&linked.length?`No ${esc(sn.name)} to-dos are linked to an assignment yet. In To-do, give one this subject and pick its assignment so study time on it counts for points.`:"Tip: in To-do, link a to-do to an assignment and study time on it counts for points."}</p>`}
  ${S.mgOn?`<div style="margin-top:12px"><b>Micro goal</b> <span class="mute">· picked for you from the assignment</span><input name="mg" maxlength="120" style="width:100%;margin-top:6px" aria-label="Micro goal"><div class="mgchips" id="mgChips"></div></div><p class="mute" style="font-size:13px;margin:6px 0 0">Chat stays locked till you tick it off, ${MG_CAP_TXT}. Tap another idea, edit it, or clear it for no lock.</p>`:""}
  <div class="row" style="justify-content:flex-end;margin-top:14px"><button type="button" data-x>Cancel</button><button class="go">Start</button></div></form>`;
  document.body.appendChild(el);const f=el.querySelector("form"),close=()=>{el.remove();removeEventListener("keydown",esc1)},esc1=e=>{if(e.key==="Escape")close()};addEventListener("keydown",esc1);
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-x]"))close()});
  f.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();const w=(f.querySelector('input[name="w"]:checked')||{}).value||"",mg=f.mg?f.mg.value.trim():"";close();go(w,mg)});
  if(f.mg){let typed=false,ideas=[];const fill=()=>{const w=(f.querySelector('input[name="w"]:checked')||{}).value||"";ideas=mgIdeas(w&&find("todos",w),subjectId);if(!typed)f.mg.value=ideas[0]||"";paint()},
    paint=()=>{const c=el.querySelector("#mgChips");if(c)c.innerHTML=ideas.map((x,i)=>`<button type="button" class="mgchip${x===f.mg.value?" on":""}" data-i="${i}" title="${esc(x)}">${esc(x.split(" · ")[0])}</button>`).join("")};
    f.mg.addEventListener("input",()=>{typed=true;paint()});f.addEventListener("change",e=>{if(e.target.name==="w")fill()});
    el.querySelector("#mgChips").addEventListener("click",e=>{const b=e.target.closest(".mgchip");if(!b)return;f.mg.value=ideas[+b.dataset.i]||"";typed=false;paint()});fill()}
  setTimeout(()=>{const i=f.querySelector("button.go");if(i)i.focus()},30)}
function pauseTimer(){if(!S.timer)return;const t=S.timer,acc=(t.acc||0)+Date.now()-t.start;stopTimer(true,false,true);S.paused={cat:t.cat,subjectId:t.subjectId,acc,method:t.method,round:t.round};save();render();focusTick()}
function resumeTimer(){if(!S.paused)return;const p=S.paused;S.paused=null;startTimer(p.cat,p.subjectId,{method:p.method,round:p.round});S.timer.acc=p.acc;save();focusTick()}
function endSession(){const b=S.brk,total=elapsed(),sid=(S.timer||S.paused||b||{}).subjectId,cat=b?"Study":(S.timer||S.paused||{}).cat;if(S.timer)stopTimer(true);S.paused=null;S.brk=null;S.sess=null;if(b&&!total){if(cat==="Study")setTimeout(()=>askNote(sid),400);save();closeFocus();render();toast("Nice session. "+b.round+" round"+(b.round===1?"":"s")+" done");return}if(cat==="Study")setTimeout(()=>askNote(sid),400);save();closeFocus();render();toast("Session "+fmtDur(total))}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("focus"))closeFocus()});

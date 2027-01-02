/* ---------- AI spotter: after the set ----------
   Done shows how it went. Logging adds a normal set to S.sets (so progress, records and PDFs all see it) with one extra field,
   ai:{ok: clean reps, s: seconds under tension}. The rep count can be fixed first: the tracker can miss one. */
const spLastW=name=>{const L=S.sets.filter(s=>s.ex.toLowerCase()===name.toLowerCase());return L.length?+L[L.length-1].w:null};
function spDone(){const X=SP;if(!X||X.err)return;const R=X.C.reps;if(!R.length&&!X.sets)return spClose();if(!R.length)return spClose();
  X.sheet=true;X.el.classList.add("sp-end");X.count=R.length;const ok=R.filter(r=>!r.slips.length).length,ms=R.reduce((a,r)=>a+r.ms,0),mx=Math.max(...R.map(r=>r.ms));
  const n={};R.forEach(r=>[...new Set(r.slips)].forEach(i=>n[i]=(n[i]||0)+1));const top=Object.entries(n).sort((a,b)=>b[1]-a[1]);
  const w=X.w??spLastW(X.name)??(["Push-ups","Pull-ups","Lunges"].includes(X.name)?0:"");
  document.getElementById("spSheet").innerHTML=`<form class="sp-card" id="spForm" autocomplete="off"><h2>${ok===R.length?"Clean set":ok+" of "+R.length+" reps were clean"}</h2>
   <div class="sp-bars" role="img" aria-label="How long each rep took">${R.map(r=>`<span class="${r.slips.length?"bad":""}"><i style="height:${Math.round(18+r.ms/mx*82)}%"></i><small>${(r.ms/1e3).toFixed(1)}</small></span>`).join("")}</div>
   <p class="mute">Seconds per rep. ${(ms/1e3).toFixed(0)} seconds of work in total.</p>
   ${top.length?`<ul class="sp-slips">${top.map(([i,c])=>`<li><b>${esc(spSay(X.mv,i))}</b><span class="num">${c} rep${c>1?"s":""}</span></li>`).join("")}</ul>`:""}
   <div class="sp-log"><label>Weight (${esc(S.unit)})<input name="w" type="number" inputmode="decimal" step="0.5" min="0" required value="${w}"></label>
    <div><span>Reps</span><div class="sp-step"><button type="button" data-act="spFix" data-id="-1" aria-label="One less">−</button><b class="num" id="spCount">${X.count}</b><button type="button" data-act="spFix" data-id="1" aria-label="One more">+</button></div></div></div>
   <div class="row"><button class="go grow">Log set, do another</button><button type="submit" value="end">Log and finish</button></div><button type="button" class="sp-skip" data-act="spSkip">Don't log this one</button></form>`;
  document.getElementById("spForm").addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();spLog(e.target.elements.w.value,e.submitter&&e.submitter.value==="end")})}
function spLog(w,end){const X=SP,R=X.C.reps;if(!X.sheet)return;const x={id:uid(),date:today(),ex:X.name,w:Math.max(0,+w||0),r:X.count,u:S.unit,ai:{ok:Math.min(X.count,R.filter(r=>!r.slips.length).length),s:Math.round(R.reduce((a,r)=>a+r.ms,0)/1e3)}};
  const pt=partOf(x);if(pt)x.part=pt;X.w=x.w;ui.gymEx=X.name;ui.gymExPick=false;change(()=>S.sets.push(x),"Set logged");
  if(end)return spClose();X.sets++;X.rest=Date.now();spAgain()}
function spAgain(){const X=SP;X.sheet=false;X.el.classList.remove("sp-end");X.C=spCounter(X.mv);X.trail=[];X.hotTill=0;X.sayTill=0;document.getElementById("spSheet").innerHTML="";document.getElementById("spN").textContent="0";document.getElementById("spReps").innerHTML=""}
function spFix(d){const X=SP;X.count=Math.max(1,Math.min(99,X.count+ +d));document.getElementById("spCount").textContent=X.count}

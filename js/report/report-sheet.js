/* ---------- PDF report: picking the dates and sections ----------
   Opened from Stats, Settings and the tabs that hold logs (each one starts with its own section ticked). */
const RP_GROUPS={all:Object.keys(RP_SEC).filter(k=>!RP_SEC[k].priv),food:["food","water"],gym:["gym"],sleep:["sleep"],study:["study"],time:["study","time","sleep"],todo:["todo","calendar"],calendar:["calendar","todo"],skills:["skills"],money:["money"],dharma:["dharma"],reflect:["reflect"]};
const rpRanges=()=>{const t=today();return [["Today",t,t],["Yesterday",addDays(t,-1),addDays(t,-1)],["Last 7 days",addDays(t,-6),t],["Last 30 days",addDays(t,-29),t],["This month",t.slice(0,8)+"01",t],["All time",rpFirst(),t]]};
let rpUrl="";
const rpDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&s>="2000-01-01";
function rpClose(){document.getElementById("rpSheet")?.remove();if(rpUrl){URL.revokeObjectURL(rpUrl);rpUrl=""}}
function rpOpen(kind){if(!me||!rlOpen||loading)return;rpClose();const on=new Set(RP_GROUPS[kind]||RP_GROUPS.all),R=rpRanges(),el=document.createElement("div");
  el.className="sheet";el.id="rpSheet";el.setAttribute("role","dialog");el.setAttribute("aria-label","Make a PDF report");
  el.innerHTML=`<form autocomplete="off"><div class="row"><h2 class="grow">PDF report</h2><button type="button" class="x" data-x aria-label="Close">✕</button></div>
   <p class="mute" style="margin:0 0 12px">Everything you logged, day by day, for the dates you pick.</p>
   <h3>Dates</h3><div class="fchips rprange">${R.map(([n],i)=>`<button type="button" data-r="${i}">${n}</button>`).join("")}</div>
   <div class="row"><label class="grow">From<br><input type="date" name="from" value="${R[2][1]}" max="${today()}" required></label><label class="grow">To<br><input type="date" name="to" value="${R[2][2]}" max="${today()}" required></label></div>
   <div class="row" style="margin-top:14px"><h3 class="grow" style="margin:0">What to include</h3><button type="button" class="linkb" data-all></button></div>
   <div class="rpsecs">${Object.entries(RP_SEC).map(([k,x])=>`<label><input type="checkbox" name="sec" value="${k}"${on.has(k)?" checked":""}><span>${x.n}${x.priv?" 🔒":""}</span></label>`).join("")}</div>
   <p class="mute rpwarn" hidden>Your private reflections will be readable by anyone who gets this file.</p>
   <label class="rpskip"><input type="checkbox" name="skip" checked><span>Leave out days with nothing logged</span></label>
   <p class="mute" id="rpInfo" role="status"></p><div id="rpOut"><button class="go">Make PDF</button></div></form>`;
  document.body.appendChild(el);const f=el.querySelector("form"),q=s=>f.querySelector(s),secs=[...f.querySelectorAll("[name=sec]")],usual=secs.filter(i=>!RP_SEC[i.value].priv);
  const read=()=>{let a=f.from.value,b=f.to.value;if(!rpDate(a)||!rpDate(b))return null;if(a>b)[a,b]=[b,a];const t=today();if(b>t)b=t;if(a>b)a=b;return {from:a,to:b,on:secs.filter(i=>i.checked).map(i=>i.value),skip:f.skip.checked,name:S.nick||authUser?.displayName||""}};
  const paint=()=>{const o=read();if(rpUrl){URL.revokeObjectURL(rpUrl);rpUrl=""}
    f.querySelectorAll("[data-r]").forEach((b,i)=>{const s=!!o&&o.from===R[i][1]&&o.to===R[i][2];b.classList.toggle("on",s);b.setAttribute("aria-pressed",s)});
    q("[data-all]").textContent=usual.every(i=>i.checked)?"Clear all":"Select all";q(".rpwarn").hidden=!f.querySelector('[value="reflect"]').checked;
    const n=o&&o.on.length?rpDays(o.from,o.to,o.on):null,k=n?n.filter(x=>x.s.length).length:0;
    q("#rpInfo").textContent=!o?"Pick both dates.":!o.on.length?"Tick at least one thing to include.":k?`${rpPl(n.length,"day")}, ${k===n.length?"all with logs":k+" with logs"}.`:"Nothing logged for this. Try other dates or sections.";
    q("#rpOut").innerHTML=`<button class="go"${k?"":" disabled"}>Make PDF</button>`};
  f.addEventListener("change",paint);
  f.addEventListener("click",e=>{const r=e.target.closest("[data-r]");if(r){f.from.value=R[+r.dataset.r][1];f.to.value=R[+r.dataset.r][2];paint();return}
    if(e.target.closest("[data-all]")){const v=!usual.every(i=>i.checked);usual.forEach(i=>i.checked=v);if(!v)secs.forEach(i=>i.checked=false);paint()}});
  f.addEventListener("submit",e=>{e.preventDefault();const o=read();if(!o||!o.on.length)return;const b=q("#rpOut button");if(!b||b.disabled)return;b.disabled=true;b.textContent="Making it…";
    setTimeout(()=>{try{rpDone(q("#rpOut"),rpBuild(o),o)}catch(x){paint();toast("Couldn't make the PDF. Try again.");console.warn("report",x)}},30)});
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-x]"))rpClose()});paint()}

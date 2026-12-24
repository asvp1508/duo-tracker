/* ---------- worry box ----------
   Private notes (private-notes.js) with k:"worry": {text,on:"YYYY-MM-DD" to check back,out:""|"no"|"ok"|"yes",outAt}.
   Once locked, the words stay hidden until the check-back day, then you say if it really happened. */
const WB_OUT={no:["🍃","It never happened"],ok:["💪","It happened, and I handled it"],yes:["🌧️","It was as bad as I feared"]};
const wbOpen=()=>pvAll("worry").filter(w=>!w.out).sort((a,b)=>a.on<b.on?-1:1);
const wbDue=()=>wbOpen().filter(w=>w.on<=today());
const wbDays=w=>Math.max(0,Math.round((parseD(today())-parseD(dayOf(w.at)))/864e5));
const wbAgo=w=>{const n=wbDays(w);return n?n+" day"+(n>1?"s":"")+" ago":"today"};
function wbForm(){const t=today(),d=pvDraft("worry"),on=d.on>t?d.on:addDays(t,7);
  return `<form data-form="worry" data-pv="worry" autocomplete="off" class="pvform"><textarea name="text" rows="3" maxlength="2000" placeholder="What's bugging you? Get it out of your head." aria-label="Your worry" required>${esc(d.text||"")}</textarea>
   ${pvDates([["Tomorrow",addDays(t,1)],["3 days",addDays(t,3)],["1 week",addDays(t,7)],["1 month",addDays(t,30)]],on)}
   <div class="row"><label class="row grow">Check back on <input type="date" name="on" min="${addDays(t,1)}" value="${on}" required></label><button class="go">Lock it away</button></div></form>`}
function wbAsk(w){return `<div class="wbask"><span class="mute">You wrote this ${wbAgo(w)}</span><p class="pvtxt">${esc(w.text)}</p><b>Did it actually happen?</b>
   <div class="wbouts">${Object.entries(WB_OUT).map(([k,[e,n]])=>`<button data-act="wbOut" data-id="${esc(w.id)}" data-o="${k}"><span aria-hidden="true">${e}</span>${n}</button>`).join("")}</div>
   <button class="linkb" data-act="wbLater" data-id="${esc(w.id)}">${w.on<=today()?"Too soon to tell, ask me in 3 days":"Not yet, lock it again"}</button></div>`}
function wbStat(done){const n=done.length,no=done.filter(w=>w.out==="no").length,ok=done.filter(w=>w.out==="ok").length;if(!n)return "";
  const line=no?`<b>${no} of ${n}</b> ${n>1?"worries":"worry"} never happened${ok?`, and you handled ${ok} more`:""}.`:ok?`You handled <b>${ok} of ${n}</b>.`:"";
  return line?`<div class="wbstat"><p>${line}</p><div class="wbbar" aria-hidden="true">${["no","ok","yes"].map(k=>{const c=done.filter(w=>w.out===k).length;return c?`<i class="${k}" style="flex:${c}"></i>`:""}).join("")}</div></div>`:""}
function wbCard(){const t=today(),open=wbOpen(),done=pvAll("worry").filter(w=>w.out).sort((a,b)=>b.outAt-a.outAt);
  const ask=open.filter(w=>w.on<=t||w.id===ui.wbOpen),shut=open.filter(w=>!ask.includes(w));
  return `<section class="card wide worrybox"><h2>Worry box</h2><p class="mute pvsub">Write it down and lock it away. You'll come back later and see if it actually happened.</p>
   ${ask.map(wbAsk).join("")}${wbStat(done)}${wbForm()}
   ${shut.length?`<h3>Locked away</h3><ul class="list">${shut.map(w=>`<li><span aria-hidden="true">🔒</span><span class="grow">Locked ${esc(niceDate(dayOf(w.at)))}<br><span class="mute">Check back ${esc(niceDate(w.on))}, ${esc(whenTxt(daysUntil(w.on)))}</span></span><button data-act="wbEarly" data-id="${esc(w.id)}">Open now</button></li>`).join("")}</ul>`:""}
   ${done.length?`<details data-keep="wbPast"${ui.colOpen.wbPast?" open":""}><summary>Past worries (${done.length})</summary><ul class="list">${done.map(w=>`<li><span aria-hidden="true">${WB_OUT[w.out][0]}</span><span class="grow pvwrap">${esc(w.text)}<br><span class="mute">${WB_OUT[w.out][1]} · ${esc(niceDate(dayOf(w.outAt)))}</span></span><button class="x" data-act="pvDel" data-id="${esc(w.id)}" aria-label="Delete worry">✕</button></li>`).join("")}</ul></details>`:""}
   <p class="mute pvmark">${esc(pvMsg())}</p></section>`}
function wbSave(f){const text=String(f.text||"").trim().slice(0,2000);if(!text)return toast("Write the worry first");if(!(f.on>today()))return toast("Pick a day after today");
  delete PV.draft.worry;pvPut({id:uid()+uid(),k:"worry",text,on:f.on,at:Date.now(),out:""});render();toast("Locked away. You can let it go until "+niceDate(f.on))}
function wbOut(id,b){const w=PV.e[id],o=b.dataset.o;if(!w||!WB_OUT[o])return;if(o!=="yes")burst(b,o==="no");ui.wbOpen="";pvPut({...w,out:o,outAt:Date.now()});render();
  toast(o==="no"?"One less thing to carry":o==="ok"?"You got through it":"I'm sorry. Talk to someone you trust about it, you don't have to carry it alone.")}
function wbLater(id){const w=PV.e[id];if(!w)return;ui.wbOpen="";if(w.on<=today())pvPut({...w,on:addDays(today(),3)});render();toast("Locked again")}

/* ---------- letters to future me ----------
   Private notes (private-notes.js) with k:"letter": {text,name,on:"YYYY-MM-DD" it opens,read:ms}. Sealed until that day.
   (A time capsule on the Duo tab is a letter to your duo. This one only you can open.) */
const flAll=()=>pvAll("letter").sort((a,b)=>a.on<b.on?-1:1);
const flReady=()=>flAll().filter(l=>!l.read&&l.on<=today());
const flFull=d=>parseD(d).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});
const FL_FIX=10*6e4;/* a letter can be taken back to edit for 10 minutes */
/* graduation: your own countdown if you made one, else mid June of senior year from the year set on the College tab */
function flGrad(){const t=today(),c=(S.cds||[]).find(x=>/graduat/i.test(x.title||"")&&x.date>t);if(c)return c.date;
  const y=+((S.college||{}).year||0);if(y<9||y>12)return "";const d=parseD(t),end=d.getFullYear()+(d.getMonth()>=6?1:0)+12-y,g=end+"-06-10";return g>t?g:""}
function flForm(){const t=today(),d=pvDraft("letter"),g=flGrad(),on=d.on>t?d.on:g||addDays(t,365);
  return `<form data-form="letter" data-pv="letter" autocomplete="off" class="pvform"><textarea name="text" rows="7" maxlength="10000" placeholder="Dear future me…" aria-label="Your letter" required>${esc(d.text||"")}</textarea>
   ${pvDates([...(g?[["🎓 Graduation",g,"Graduation day"]]:[]),["In 6 months",addDays(t,182)],["In a year",addDays(t,365)],["In 5 years",addDays(t,1826)]],on)}
   <div class="row"><label class="row">Opens on <input type="date" name="on" min="${addDays(t,1)}" value="${on}" required></label><input class="grow" name="name" maxlength="60" value="${esc(d.name??(g&&on===g?"Graduation day":""))}" placeholder="What for? (optional)" aria-label="What for"><button class="go">Seal it</button></div></form>`}
function flOne(l){const t=today(),ready=l.on<=t,nm=esc(l.name||"Letter to me"),fix=!ready&&Date.now()-l.at<FL_FIX;
  return `<div class="cap${ready?" ready":""}${l.read?" opened":""}"><span class="env" aria-hidden="true">${l.read?"📖":ready?"💌":"✉️"}</span><b class="pvwrap">${nm}</b>
   <span class="mute">${ready?`Written ${esc(flFull(dayOf(l.at)))}`:`Opens ${esc(flFull(l.on))}, ${esc(whenTxt(daysUntil(l.on)))}`}</span>
   ${l.read?`<details${ui.flShow===l.id?" open":""}><summary>Read it</summary><p class="captxt">${esc(l.text)}</p></details>`:ready?`<button class="go" data-act="flOpen" data-id="${esc(l.id)}">Open it</button>`:""}
   ${fix?`<button class="linkb" data-act="flFix" data-id="${esc(l.id)}">Take back and edit</button>`:""}
   <button class="x" data-act="pvDel" data-id="${esc(l.id)}" aria-label="Delete letter">✕</button></div>`}
function flCard(){const L=flAll(),d=pvDraft("letter"),show=ui.flNew||!!d.text;
  return `<section class="card wide futureletters"><div class="row"><h2 class="grow" style="margin:0">Letters to future me</h2>${show?"":`<button data-act="flNew">Write a letter</button>`}</div>
   <p class="mute pvsub">Sealed until the day you pick. Your duo can't see it, and you can't peek early either.</p>
   ${show?flForm():""}${L.length?`<div class="capgrid">${L.map(flOne).join("")}</div>`:""}
   <p class="mute pvmark">${esc(pvMsg())}</p></section>`}
function flSave(f){const text=String(f.text||"").trim().slice(0,10000);if(!text)return toast("Write the letter first");if(!(f.on>today()))return toast("Pick a day after today");
  delete PV.draft.letter;ui.flNew=false;pvPut({id:uid()+uid(),k:"letter",text,name:String(f.name||"").trim().slice(0,60),on:f.on,at:Date.now(),read:0});render();toast("Sealed until "+flFull(f.on))}
function flOpen(id,b){const l=PV.e[id];if(!l||l.on>today())return;burst(b,true);ui.flShow=id;pvPut({...l,read:Date.now()});render()}
function flFix(id){const l=PV.e[id];if(!l||Date.now()-l.at>=FL_FIX)return render();
  if(pvDraft("letter").text)return toast("Seal the letter you're writing first");
  PV.draft.letter={text:l.text,on:l.on,name:l.name};pvDel(id);render()}

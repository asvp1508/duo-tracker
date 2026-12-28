/* ---------- meal combos and repeat yesterday (2026-12-24) ----------
   S.combos = [{id,name,n,items:[{name,kcal,p,c,f}]}]: a few foods logged with one tap (n = times used, most used first).
   Each food is logged as its own entry, so totals, history and reports work the same. */
const cbList=()=>(S.combos||[]).slice().sort((a,b)=>(b.n||0)-(a.n||0));
const cbKcal=L=>L.reduce((a,f)=>a+(+f.kcal||0),0);
const cbItem=f=>({name:f.name,kcal:+f.kcal||0,p:+f.p||0,c:+f.c||0,f:+f.f||0,...(f.z?{z:1}:{})}); /* z: js/notify/must-log.js */
function cbLog(L,d,msg){change(()=>L.forEach(f=>S.food.push({id:uid(),date:d,...cbItem(f),at:Date.now()})),msg)}
/* what you ate the day before that isn't on this day yet */
function cbYest(d){const left=S.food.filter(f=>f.date===d).map(f=>foodKey(f.name));return S.food.filter(f=>f.date===addDays(d,-1)).filter(f=>{const i=left.indexOf(foodKey(f.name));if(i<0)return true;left.splice(i,1);return false})}
const cbBtn=(c,d)=>`<button data-act="cbUse" data-id="${esc(c.id)}" data-d="${d}" title="${esc(c.items.map(f=>f.name).join(", "))}">🍱 ${esc(c.name)} · ${cbKcal(c.items)}</button>`;
const cbRep=(Y,d)=>`<button data-act="cbRep" data-d="${d}">↻ Repeat ${d===today()?"yesterday":"the day before"} · ${Y.length} food${Y.length===1?"":"s"}, ${cbKcal(Y)} kcal</button>`;

/* Food tab, under the add form */
function cbSection(d){if(peek)return "";const L=cbList(),Y=cbYest(d),R=[...new Map(S.food.slice().reverse().map(f=>[foodKey(f.name),f])).values()].slice(0,12);
  if(!R.length)return "";
  return `<div class="cbsec"><div class="row"><span class="mute grow">Combos${ui.foodEdit&&L.length?": tap ✕ to delete one":", a whole meal in one tap"}</span>${R.length>1?`<button data-act="cbNew" aria-expanded="${!!ui.cbNew}">${ui.cbNew?"Cancel":"New combo"}</button>`:""}</div>
   <div class="row">${L.map(c=>ui.foodEdit?`<button data-act="cbDel" data-id="${esc(c.id)}" aria-label="Delete combo ${esc(c.name)}">${esc(c.name)} ✕</button>`:cbBtn(c,d)).join("")}${Y.length?cbRep(Y,d):""}</div>
   ${Y.length>1?`<details><summary>Repeat only some of it</summary><div class="row">${Y.map(f=>`<button data-act="reFood" data-id="${esc(f.id)}">${esc(f.name)} · ${+f.kcal}</button>`).join("")}</div></details>`:""}
   ${ui.cbNew?`<form data-form="combo" autocomplete="off" class="cbform"><input name="name" maxlength="40" required placeholder="Name it, like Usual breakfast" aria-label="Combo name"><p class="mute">Tick what's in it:</p>${R.map(f=>`<label><input type="checkbox" name="i_${esc(f.id)}"> <span class="grow">${esc(f.name)}</span> <span class="mute num">${+f.kcal} kcal · ${+f.p||0}g P</span></label>`).join("")}<button class="go">Save combo</button></form>`:""}</div>`}
/* Today: the same buttons without opening Food */
function cbToday(){if(peek)return "";const t=today(),L=cbList().slice(0,4),Y=cbYest(t);if(!L.length&&!Y.length)return "";
  return `<section class="card wide cbtoday"><div class="row"><h2 class="grow">Quick meals</h2><button class="linkb" data-tab="food">Open Food</button></div><div class="row">${L.map(c=>cbBtn(c,t)).join("")}${Y.length?cbRep(Y,t):""}</div></section>`}
function cbSave(f){const items=Object.keys(f).filter(k=>k.startsWith("i_")).map(k=>find("food",k.slice(2))).filter(Boolean).map(cbItem),name=String(f.name||"").trim().slice(0,40);
  if(!name||items.length<2)return toast("Give it a name and tick at least 2 foods");ui.cbNew=false;change(()=>{S.combos=[...(S.combos||[]),{id:uid(),name,n:0,items}].slice(-40)},name+" saved")}

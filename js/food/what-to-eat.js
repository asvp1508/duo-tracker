/* ---------- What can I eat? (Dec 25) ----------
   Food tab, today only: your usual foods and combos that fit what's left of today's calories and protein, one tap to log.
   Worked out from what you already logged, nothing extra is saved. The targets are something to reach, so it always has
   something to offer, also after you've reached them, and never says to eat less. */
const WCE_DAYS=90,WCE_TOP=5;
/* how much is left today; a protein target of 0 means none was set */
function wceLeft(){const t=today(),L=S.food.filter(f=>f.date===t),sum=k=>L.reduce((a,f)=>a+(+f[k]||0),0);
  return {k:Math.round((+S.foodGoal.kcal||0)-sum("kcal")),p:Math.round((+S.foodGoal.p||0)-sum("p")),room:Math.max(50,(+S.foodGoal.kcal||0)*.03)}}
/* your foods with their newest numbers, and u = how usual each is; the ones you have around this time of day count double */
function wceFoods(){const from=addDays(today(),-WCE_DAYS),hid=new Set(S.foodHide||[]),h=new Date().getHours(),M=new Map();
  S.food.forEach(f=>{const k=foodKey(f.name);if(!k||hid.has(k)||f.date<from||!(+f.kcal>0))return;
    const x=M.get(k)||{u:0},gap=f.at?Math.abs(new Date(f.at).getHours()-h):12;
    M.set(k,{id:f.id,name:f.name,kcal:+f.kcal,p:+f.p||0,u:x.u+(Math.min(gap,24-gap)<=2?2:1)})});
  const C=(S.combos||[]).map(c=>({id:c.id,combo:c,name:c.name,kcal:cbKcal(c.items),p:c.items.reduce((a,f)=>a+(+f.p||0),0),u:1+(+c.n||0)})).filter(c=>c.kcal>0);
  return [...C,...M.values()]}
/* best first: helps with the protein left, is something you really eat, and fills you up */
function wcePick(L){const F=wceFoods(),eaten=new Set(S.food.filter(f=>f.date===today()).map(f=>foodKey(f.name)));
  const open=L.k<=L.room,fit=open?F:F.filter(x=>x.kcal<=L.k+L.room);
  if(!fit.length)return {close:true,list:F.sort((a,b)=>a.kcal-b.kcal)};
  const top=k=>Math.max(1,...fit.map(x=>k==="u"?x.u:Math.min(x[k],Math.max(0,L[k])))),mp=top("p"),mu=top("u"),mk=top("kcal");
  const score=x=>(L.p>0?.5*Math.min(x.p,L.p)/mp:0)+.35*x.u/mu+(open?0:.15*Math.min(x.kcal,L.k)/L.k)-(!x.combo&&eaten.has(foodKey(x.name))?.15:0);
  return {close:false,list:fit.map(x=>[score(x),x]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}}
function wceSay(L,close){const k=L.k.toLocaleString();
  if(L.k<=L.room)return L.p>0?`You've reached your calorie target. For the last ${L.p}g of protein, these help most.`:"You've reached your targets for today. Still hungry? Here are your usuals.";
  if(close)return `You have ${k} kcal left. These are the closest of your usual foods.`;
  return L.p>0?`You have <b>${k} kcal</b> and <b>${L.p}g protein</b> left today. These fit.`:`You have <b>${k} kcal</b> left today${+S.foodGoal.p>0?", and your protein is done":""}. These fit.`}
function wceTag(x,L){const p=L.p>0&&x.p>=L.p,k=L.k>L.room&&Math.abs(x.kcal-L.k)<=L.room;
  return p&&k?"Reaches both targets":p?"Reaches your protein target":k?"Reaches your calorie target":""}
const wceRow=(x,L)=>{const t=wceTag(x,L);return `<li><span class="grow">${x.combo?"🍱 ":""}${esc(x.name)}<br><span class="mute">${Math.round(x.kcal)} kcal · ${Math.round(x.p)}g protein</span>${t?`<br><span class="wcetag">✓ ${t}</span>`:""}</span><button data-act="${x.combo?"cbUse":"reFood"}" data-id="${esc(x.id)}" data-d="${today()}" aria-label="Add ${esc(x.name)}">Add</button></li>`};
function wceCard(d){if(peek||d!==today())return "";const L=wceLeft(),{close,list}=wcePick(L),rows=A=>`<ul class="list">${A.map(x=>wceRow(x,L)).join("")}</ul>`,more=list.slice(WCE_TOP,WCE_TOP*3);
  return `<section class="card wcecard"><h2>What can I eat?</h2>${list.length?`<p>${wceSay(L,close)}</p>${rows(list.slice(0,WCE_TOP))}${more.length?`<details><summary>Show more</summary>${rows(more)}</details>`:""}`
    :`<p class="mute">Log a few foods and the ones that fit your day show up here.</p>`}</section>`}

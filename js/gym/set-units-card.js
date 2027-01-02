/* ---------- gym: the card that changes old sets to the unit you use now ---------- */
const UN_UNDO=14*864e5;
function unRow(x,name,w){const to=S.unit,on=!(ui.unOff||{})[x.id];
  return `<label class="unrow"><input type="checkbox" data-act="unPick" data-id="${esc(x.id)}"${on?" checked":""}><span class="grow">${name}</span><span class="num">${+w} ${unOther(to)} → <b>${unNew(x,x.src?"target":"w",to)} ${to}</b></span></label>`}
const unLeft=()=>unSets().filter(s=>!(ui.unOff||{})[s.id]).length;
const unGo=n=>n?`Change ${rcSets(n)} to ${S.unit}`:"Keep every number as it is";
function unCard(){if(peek)return "";const L=unSets(),to=S.unit,from=unOther(to);
  if(!L.length){const F=S.unitFix;return F&&F.n&&Date.now()-F.at<UN_UNDO?`<section class="card wide uncard"><div class="row"><span class="grow">Your old weights are in ${esc(F.to)} now.</span><button data-act="unUndo">Undo</button></div></section>`:""}
  const by={};L.forEach(s=>(by[s.date]=by[s.date]||[]).push(s));const G=unGoals();
  return `<section class="card wide uncard"><h2>Change your old weights to ${to}</h2><p>These were logged before you switched to ${to}, so their numbers may still be ${from}. Untick any you already typed in ${to}.</p>
   <div class="unlist">${Object.keys(by).sort().reverse().map(d=>`<h3>${niceDate(d)}</h3>${by[d].map(s=>unRow(s,`${esc(s.ex)} <span class="mute">× ${+s.r}</span>`,s.w)).join("")}`).join("")}${G.length?`<h3>Goals</h3>${G.map(g=>unRow(g,esc(g.title),g.target)).join("")}`:""}</div>
   <div class="row"><button class="go" id="unGo" data-act="unGo">${unGo(unLeft())}</button><button data-act="unNone">They're all ${to} already</button></div></section>`}

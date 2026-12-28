/* ---------- goals: your duo's goals ----------
   Next to yours, with a button that sends a nudge about that exact goal (or a well done). */
function golNudge(g,k){const t=g.title.slice(0,60);return k==="done"?`🎉 You did it: ${t}!`:k==="behind"||k==="late"?`🎯 You're behind on “${t}”. Do some today?`:`🎯 How's “${t}” going?`}
function golDuoCard(){if(peek)return "";
  return buddyIds().map(id=>{const X=buddies[id];if(!X)return "";const n=esc(firstName(id)),L=(X.goals||[]).filter(g=>!golOver(g)||g.doneOn&&-daysUntil(g.doneOn,X)<7);
    return `<section class="card wide gl-duo"><h2>${n}'s goals</h2>${L.length?L.map(g=>{const p=golPace(g,X);return `<div class="gl-drow"><div class="grow"><div class="row"><b class="grow">${esc(g.title)}</b><span class="gl-chip ${p.k}">${p.chip}</span></div><small>${esc(golOf(g))}</small>${golBar(g,p)}</div><button data-act="nudge" data-id="${esc(id)}" data-n="${esc(golNudge(g,p.k))}" aria-label="${p.k==="done"?"Say well done":"Nudge"}: ${esc(g.title)}">${p.k==="done"?"Well done":"Nudge"}</button></div>`}).join("")
      :`<div class="row"><p class="mute grow">${n} hasn't set a goal yet.</p><button data-act="nudge" data-id="${esc(id)}" data-n="🎯 Set a goal in Duo so we can keep each other on it">Ask for one</button></div>`}</section>`}).join("")}

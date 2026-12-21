/* ---------- bucket list ----------
   S.bucket = [{id,text,at,done,note}] is your list; S.bucketDid = {itemId: {at,note}} marks your duo's items done from
   your side. An item counts as done if either of you ticked it. */
function bucketAll(){const out=[];[me,...buddyIds()].forEach(o=>{const X=o===me?S:buddies[o];(X.bucket||[]).forEach(b=>out.push({...b,own:o}))});
  return out.map(b=>{const did=[b.done?{by:b.own,at:b.done,note:b.note}:null,...[me,...buddyIds()].map(o=>{const X=o===me?S:buddies[o],d=(X.bucketDid||{})[b.id];return d&&o!==b.own?{by:o,...d}:null})].filter(Boolean);return {...b,did}}).sort((a,b)=>(!!a.did.length-!!b.did.length)||b.at-a.at)}
function bucketCard(){if(peek||!buddyIds().length)return "";const L=bucketAll(),open=L.filter(b=>!b.did.length),dn=L.filter(b=>b.did.length);
  return `<section class="card wide bucket"><div class="row"><h2 class="grow" style="margin:0">Our bucket list</h2><span class="mute">${dn.length} of ${L.length} done</span></div>
   <form data-form="bucket" class="row" autocomplete="off" style="gap:8px;margin:10px 0"><input name="t" class="grow" maxlength="140" placeholder="Something to do together, e.g. sunrise hike" aria-label="New bucket list item"><button class="go">Add</button></form>
   <ul class="list">${open.map(b=>`<li><button class="bk" data-act="bucketDo" data-id="${esc(b.id)}" aria-label="Did it"></button><span class="grow">${esc(b.text)}<br><span class="mute" style="font-size:12px">added by ${esc(b.own===me?"you":firstName(b.own))}</span></span>${b.own===me?`<button class="x" data-act="bucketDel" data-id="${esc(b.id)}" aria-label="Delete">✕</button>`:""}</li>`).join("")}
   ${dn.map(b=>{const d=b.did[0];return `<li class="bdone"><span class="bk on" aria-hidden="true">✓</span><span class="grow"><s>${esc(b.text)}</s><br><span class="mute" style="font-size:12px">done ${esc(niceDate(dayOf(d.at)))}${d.note?` · “${esc(d.note)}”`:""}</span></span></li>`}).join("")}</ul>
   ${L.length?"":`<p class="mute" style="margin:0">Add the things you two want to do together. Tick one off and you both get the moment.</p>`}</section>`}

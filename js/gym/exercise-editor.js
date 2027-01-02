/* ---------- gym: changing the exercises under a body part ---------- */
/* the buttons to pick from, with Edit at the end */
function exPicker(p){const L=exList(p);
  return `<div class="gexs">${L.map(e=>`<button class="${ui.gymEx===e?"on":""}" data-act="gymPickEx" data-id="${esc(e)}">${esc(e)}</button>`).join("")}${peek?"":`<button class="gyed" data-act="gyEdit">✎ Edit exercises</button>`}</div>`}
function exRow(e,i,n){const id=esc(e);
  if(ui.gyRen===e){const k=exLogged(e);
    return `<li><form autocomplete="off" data-form="gyRen" class="gyren"><input type="hidden" name="old" value="${id}"><input autocomplete="off" name="label" maxlength="50" required value="${id}" aria-label="New name for ${id}">
      ${k?`<label class="gychk"><input type="checkbox" name="logs" checked> Rename the ${k} set${k===1?"":"s"} I logged too</label>`:""}<div class="row"><button class="go">Save</button><button type="button" data-act="gyRenX">Cancel</button></div></form></li>`}
  return `<li><button class="gyname" data-act="gyRen" data-id="${id}" aria-label="Rename ${id}">${id} <span aria-hidden="true">✎</span></button>
    <button class="gyb" data-act="gyUp" data-id="${id}" aria-label="Move ${id} up"${i?"":" disabled"}>↑</button><button class="gyb" data-act="gyDown" data-id="${id}" aria-label="Move ${id} down"${i<n-1?"":" disabled"}>↓</button><button class="gyb" data-act="gyDel" data-id="${id}" aria-label="Remove ${id}">✕</button></li>`}
function exEditor(p){const L=exList(p);
  return `<div class="gyedit"><div class="row"><h3 class="grow">${esc(p)} exercises</h3><button class="go" data-act="gyEdit">Done</button></div>
   ${L.length?`<ul>${L.map((e,i)=>exRow(e,i,L.length)).join("")}</ul>`:`<p class="mute">No exercises here. Add one below.</p>`}
   <form autocomplete="off" data-form="gyAdd" class="row"><input autocomplete="off" name="label" maxlength="50" required placeholder="Add an exercise" aria-label="New ${esc(p)} exercise" class="grow"><button>Add</button></form>
   <p class="mute">Removing one keeps the sets you already logged.</p>${exOwn(p)?`<button class="linkb" data-act="gyReset">Go back to Duo's ${esc(p.toLowerCase())} list</button>`:""}</div>`}

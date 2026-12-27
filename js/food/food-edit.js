/* ---------- fixing a food you already logged (Dec 27) ----------
   Food tab: Edit on a logged food turns its row into a small form (name, numbers, day). ui.foodFix = the id being edited.
   Only that one entry changes; it keeps its id and the time it was logged, so Undo and syncing work as usual. */
const FE_NUMS=[["kcal","kcal"],["p","Protein g"],["c","Carbs g"],["f","Fat g"]];
function feRow(f){if(!peek&&ui.foodFix===f.id)return feForm(f);
  return `<li><span class="grow">${esc(f.name)}<br><span class="mute">P ${tidy(f.p)} · C ${tidy(f.c)} · F ${tidy(f.f)}</span></span><b class="num">${+f.kcal} kcal</b>${peek?"":`<button class="feb" data-act="foodFix" data-id="${esc(f.id)}" aria-label="Edit ${esc(f.name)}">Edit</button>`}<button class="x" data-act="delFood" data-id="${esc(f.id)}" aria-label="Delete">✕</button></li>`}
function feForm(f){
  return `<li><form class="feform grow" data-form="foodFix" autocomplete="off"><input type="hidden" name="id" value="${esc(f.id)}">
   <input name="label" value="${esc(f.name)}" maxlength="80" required aria-label="Food name">
   <div class="fpnums">${FE_NUMS.map(([k,t])=>`<label>${t}<input type="number" inputmode="decimal" step="any" min="0" name="${k}" value="${tidy(f[k])}"${k==="kcal"?" required":""}></label>`).join("")}</div>
   <label class="feday">Day <input type="date" name="date" value="${esc(f.date)}" required></label>
   <div class="row"><button class="go grow">Save</button><button type="button" data-act="foodFixCancel">Cancel</button></div></form></li>`}
function feOpen(id){if(peek||!find("food",id))return;ui.foodFix=id;render();const el=document.querySelector('[data-form="foodFix"] [name="kcal"]');if(el){el.focus();el.select()}}
function feSave(f){ui.foodFix="";const x=find("food",f.id);if(!x)return render();
  const n={name:f.label.trim().replace(/\s+/g," ")||x.name,date:f.date||x.date};
  /* a number you didn't touch stays exactly as it was logged */
  FE_NUMS.forEach(([k])=>{const v=Math.max(0,tidy(f[k]));n[k]=v===tidy(x[k])?x[k]:v});
  if(Object.keys(n).every(k=>n[k]===x[k]))return render();
  const moved=n.date!==x.date;change(()=>Object.assign(find("food",f.id),n),moved?n.name+" moved to "+(n.date===today()?"today":niceDate(n.date)):n.name+" updated")}

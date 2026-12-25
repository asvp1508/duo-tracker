/* ---------- GPA card: the parts that open: past semesters, and how your school counts ---------- */
const gpOpen=(k,first)=>`data-keep="${k}"${(ui.colOpen[k]??first)?" open":""}`;
function gpBaseForm(){const b=gpR().base;
  return `<h3>From your transcript</h3><p class="mute">The quick way: type the GPA it shows and Duo builds on it. Then you only add classes that came after.</p>
   <form class="row" data-form="gpBase" autocomplete="off">
    <label>Weighted <input name="w" type="number" inputmode="decimal" step="any" min="0" max="8" required value="${esc(b?b.w:"")}" placeholder="4.10"></label>
    <label>Unweighted <input name="u" type="number" inputmode="decimal" step="any" min="0" max="4.4" required value="${esc(b?b.u:"")}" placeholder="3.80"></label>
    <label>Semester classes it covers <input name="n" type="number" inputmode="numeric" step="1" min="1" max="120" required value="${esc(b?b.n:"")}" placeholder="24"></label>
    <button class="go">Save</button>${b?`<button type="button" data-act="gpBaseDel">Remove</button>`:""}</form>
   <p class="mute gpsmall">6 classes a semester for 4 semesters is 24.</p>`}
function gpTermPart(t){const x=gpSum(t.L);
  return `<div class="gppast"><p><b>${esc(gpTerm(t))}</b>${x?` <span class="mute">${gpF(x.w)} weighted · ${gpF(x.u)} unweighted</span>`:""}</p><ul class="gplist">${t.L.map(c=>`<li class="gprow"><b class="gpname">${esc(c.name)}</b>
   <label class="gpg">Grade <input data-gp="pg" data-gid="${esc(c.id)}" value="${esc(c.p??c.g)}" maxlength="6" autocomplete="off" aria-label="${esc(c.name)} final grade">${c.p!=null?` <b>${c.g}</b>`:""}</label>
   ${gpSel("pl",c.id,GP_LV,c.lv,c.name+" level")}<button class="x" data-act="gpDel" data-id="${esc(c.id)}" aria-label="Delete ${esc(c.name)}">✕</button></li>`).join("")}</ul></div>`}
function gpAddForm(){const f=ui.gpAt||{y:gpNow().y,s:"1"},o=(L,v)=>L.map(([k,n])=>`<option value="${k}"${k===v?" selected":""}>${n}</option>`).join("");
  const names=[...new Set([...gpPast(),...((S.college||{}).plan||[])].map(x=>x.name))];
  return `<h3>Add a finished class</h3><form class="row" data-form="gpClass" autocomplete="off">
   <select name="y" aria-label="Year">${o(GP_YRS,f.y)}</select><select name="s" aria-label="Semester">${o(Object.entries(GP_SEM),f.s)}</select>
   <input name="name" placeholder="e.g. AP Biology" maxlength="80" required class="grow" list="gpNames" aria-label="Class"><datalist id="gpNames">${names.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
   <input name="g" placeholder="A- or 91" maxlength="6" required class="gpgi" aria-label="Final grade"><select name="lv" aria-label="Level"><option value="">Level from the name</option>${o(GP_LV.map(l=>[l,l]),"")}</select><button class="go">Add</button></form>`}
function gpPastPart(){const n=gpPast().length,b=gpR().base;
  return `<details class="gpmore" ${gpOpen("gpPast",!n&&!b)}><summary>Past semesters${n||b?` <span class="mute">${[b?"transcript":"",n?n+" class"+(n===1?"":"es"):""].filter(Boolean).join(" + ")}</span>`:""}</summary>${gpBaseForm()}${gpTerms().map(gpTermPart).join("")}${gpAddForm()}</details>`}
function gpRulesPart(){const L=Object.keys(GP_ADD),pm=gpR().pm!==false;
  return `<details class="gpmore" ${gpOpen("gpRules",false)}><summary>How your school counts <span class="mute">${L.slice(0,2).map(l=>`${l} +${gpAdd(l)}`).join(", ")}</span></summary>
   <p class="mute">Schools do this differently. Check your student handbook, or ask your counselor, and change these to match.</p>
   <div class="row gprules">${L.map(l=>`<label>${l} + <input data-gp="add" data-gid="${l}" type="number" inputmode="decimal" step="any" min="0" max="4" value="${gpAdd(l)}"></label>`).join("")}</div>
   <label class="gppm">Plus and minus ${gpSel("pm","",[["1","Count: A- is 3.7, B+ is 3.3"],["0","Don't count: A- is 4.0, B+ is 3.0"]],pm?"1":"0","Plus and minus")}</label></details>`}

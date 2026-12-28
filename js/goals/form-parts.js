/* ---------- goals: the pieces of the form ----------
   ui.gf is what's in the form, so it survives redraws. Which boxes show depends on how the goal is counted. */
const golLevel=f=>f.how==="set"||!!(GOL_SRC[f.how]||{}).level;
const golPick=(name,L,v)=>`<select name="${name}" data-gf>${L.map(([k,n])=>`<option value="${esc(k)}"${k===v?" selected":""}>${esc(n)}</option>`).join("")}</select>`;
const GOL_HOWS=[["add","I add it up myself (books, dollars, pages)"],["set","A number that changes (weight, a score, a time)"],["steps","Steps I tick off"]];
function golHow(f){const L=Object.entries(GOL_SRC).filter(([k,s])=>k===f.how||!s.has||s.has(S)).map(([k,s])=>[k,s.n]),o=([k,n])=>`<option value="${k}"${k===f.how?" selected":""}>${esc(n)}</option>`;
  return `<label>How is it counted?<select name="how" data-gf><optgroup label="You log it">${GOL_HOWS.map(o).join("")}</optgroup><optgroup label="Duo counts it for you">${L.map(o).join("")}</optgroup></select></label>`}
/* which subject, class, exercise… */
function golWhich(f){const s=GOL_SRC[f.how];if(!s||!s.opt)return "";const L=s.opt(S);if(!s.any&&!L.length)return `<p class="mute">Add your classes on the Grades tab first, then Duo can follow the grade.</p>`;
  return `<label>${({study:"Subject",grade:"Class",lift:"Exercise",move:"Kind",dist:"Kind"})[f.how]||"Which skill"}${golPick("sub",[["",s.any||"Pick one"],...L],f.sub)}</label>`}
const golBox=(n,l,v,more="")=>`<label>${l}<input name="${n}" value="${esc(v)}" autocomplete="off" ${more}></label>`;
const GOL_N=`type="number" inputmode="decimal" step="any"`;
function golNumbers(f){const s=GOL_SRC[f.how],u=s?golUnitOf(f.how,S):"";
  if(f.how==="steps")return f.id?`<p class="mute">Add and tick steps on the goal itself.</p>`:`<label>The steps, one on each line<textarea name="steps" rows="4" placeholder="Pick a topic&#10;Find 3 sources&#10;Write the first page">${esc(f.steps)}</textarea></label>`;
  return `<div class="gl-two">${f.how==="set"?golBox("from",f.id?"Started at":"Where are you now?",f.from,GOL_N+" required"):""}
   ${golBox("target",`${golLevel(f)?"Where do you want to be?":"How much?"}${s?` (${esc(u)})`:""}`,f.target,GOL_N+` min="0" required`)}
   ${s?"":golBox("unit","Of what?",f.unit,`placeholder="books, $, kg" maxlength="20" list="golUnits"`)}</div><datalist id="golUnits">${["books","pages","hours","minutes","$","kg","lb","%","times"].map(x=>`<option value="${x}">`).join("")}</datalist>`}
const GOL_WHENS=[["due","By a date"],["week","Every week"],["month","Every month"],["open","No date"]];
function golWhen(f){const L=GOL_WHENS.filter(w=>!golLevel(f)&&f.how!=="steps"||w[0]==="due"||w[0]==="open");
  return `<div class="gl-when" role="group" aria-label="By when?"><span>By when?</span><div class="fchips">${L.map(([k,n])=>`<button type="button" class="${f.when===k?"on":""}" data-act="golWhen" data-id="${k}" aria-pressed="${f.when===k}">${n}</button>`).join("")}</div></div>
   ${f.when==="due"?golBox("due","The date",f.due,`type="date" required${f.id?"":` min="${today()}"`}`):""}`}
/* what you had before Duo started counting */
function golSoFar(f){const s=GOL_SRC[f.how];if(f.when==="week"||f.when==="month"||golLevel(f)||f.how==="steps")return "";
  return s?golBox("start","Count from",f.start,`type="date" max="${today()}" required`):golBox("have",f.id?"Before you started logging":"Already done",f.have,GOL_N+` min="0" placeholder="0"`)}
/* the goal the form describes, as it would be saved */
function golFromForm(f){const s=GOL_SRC[f.how],g={title:String(f.title||"").trim(),cur:0,target:+f.target||0,unit:s?golUnitOf(f.how,S):String(f.unit||"").trim(),due:f.when==="due"?f.due||"":"",start:f.start||today()};
  if(s){g.src=f.how;if(f.sub)g.sub=f.sub}
  if(f.when==="week"||f.when==="month")g.every=f.when;
  if(f.how==="set"){g.mode="set";if(f.from!=="")g.from=+f.from}
  if(f.how==="steps"){g.kind="steps";g.unit="steps";g.steps=golStepsFrom(f.steps).map(text=>({id:uid(),text,done:false,on:""}))}
  if(f.why&&f.why.trim())g.why=f.why.trim().slice(0,200);return g}

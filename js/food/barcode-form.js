/* ---------- barcode scanner: the button and the filled-in form (Dec 24) ----------
   Nothing is logged until you tap Add. It becomes one normal food entry (cbLog in combos.js), so Undo works too. */
let bcMissed=""; /* a barcode the database didn't have, while you read its label from a picture */
const bcShow=()=>{if(tab==="food")render()};
/* the numbers for the amount picked */
function bcAt(x){const {p,by}=x,n=Math.max(0,+x.n||0),b=by==="serv"?p.s:p.h||p.s,k=by==="serv"?n:p.h?n/100:n/p.g;return Object.fromEntries(BC_N.map(i=>[i,b[i]===null?"":Math.round(b[i]*k)]))}
const bcAddTxt=k=>`Add · ${Math.round(+k||0)} kcal`;
/* protein, carbs and fat should roughly make up the calories; when they don't, someone probably typed the label in wrong */
function bcOdd(p){const b=p.s||p.h;if(b.p===null||b.c===null||b.f===null)return false;const m=b.p*4+b.c*4+b.f*9;return Math.abs(m-b.kcal)>Math.max(40,b.kcal*.35)}
function bcSection(){if(peek||ui.fp)return "";const x=ui.bc,go=(t,c)=>`<button type="button" class="${c||""}" data-act="bcScan">${t}</button>`,no=`<button type="button" data-act="bcCancel">Cancel</button>`;
  if(!x)return `<div class="fpbox">${go("Scan a barcode","go fpgo")}<p class="mute">Point your camera at any packaged food and the label fills in.</p></div>`;
  if(x.st==="busy")return `<div class="fpbox"><div class="fphead" role="status"><b class="grow">Looking up ${x.code}…</b>${no}</div></div>`;
  if(x.st==="err")return `<div class="fpbox"><p role="alert">${esc(x.err)}</p><div class="row"><button type="button" class="go" data-act="bcRetry">Try again</button>${no}</div></div>`;
  if(x.st==="miss")return `<div class="fpbox"><p role="status"><b>No nutrition info for this one yet.</b><br><span class="mute">Take a picture of the nutrition label instead. This device will remember it for your next scan.</span></p><div class="row"><button type="button" class="go" data-act="bcLabel">Use a label picture</button>${go("Scan another")}${no}</div></div>`;
  const p=x.p,v=bcAt(x),grams=p.h||p.g,num=(k,t)=>`<label>${t}<input type="number" inputmode="numeric" step="any" min="0" name="${k}" value="${v[k]}"${k==="kcal"?" required":""}></label>`;
  return `<form class="fpbox" data-form="barcode" autocomplete="off"><div class="row"><input class="grow" name="name" value="${esc(p.name)}" maxlength="80" required aria-label="Food name"></div>
   <div class="row bcamt"><label>How much<input type="number" inputmode="decimal" step="any" min="0" name="n" value="${x.n}" required></label>
   ${p.s&&grams?`<select name="by" aria-label="Measured in"><option value="serv"${x.by==="serv"?" selected":""}>servings</option><option value="g"${x.by==="g"?" selected":""}>${p.u==="ml"?"ml":"grams"}</option></select>`:`<span>${p.s?"servings":p.u==="ml"?"ml":"grams"}</span>`}</div>
   ${p.serv&&p.s?`<p class="mute">1 serving is ${esc(p.serv)}.</p>`:""}
   ${bcOdd(p)?`<p class="fpoff">These numbers don't quite add up. Check them against the label.</p>`:""}
   <div class="fpnums">${num("kcal","kcal")}${num("p","Protein g")}${num("c","Carbs g")}${num("f","Fat g")}</div>
   <p class="mute">${ui.foodDay===today()?"Goes on today.":"Goes on "+niceDate(ui.foodDay)+"."} ${p.mine?"From your label picture.":`Label info from <a href="https://world.openfoodfacts.org/product/${x.code}" target="_blank" rel="noopener noreferrer">Open Food Facts</a>.`}</p><div class="row"><button class="go grow" id="bcAdd">${bcAddTxt(v.kcal)}</button>${no}</div></form>`}
/* a new amount refills the numbers; an edited calorie count only changes the button */
function bcInput(f,el){const x=ui.bc,E=f.elements;if(!x||x.st!=="ok")return;
  if(el.name==="by"){const p=x.p;x.by=el.value;x.n=p.g?(x.by==="g"?Math.round((+x.n||0)*p.g):Math.round((+x.n||0)/p.g*100)/100):x.by==="g"?100:1;E.n.value=x.n}
  else if(el.name==="n")x.n=el.value;
  if(el.name==="by"||el.name==="n"){const v=bcAt(x);BC_N.forEach(k=>{E[k].value=v[k]})}
  document.getElementById("bcAdd").textContent=bcAddTxt(E.kcal.value)}
function bcSave(f){const x=ui.bc;if(!x||x.st!=="ok")return;if(!(+f.n>0))return toast("How much did you have?");
  const n=+f.n,amt=x.by==="g"?` (${n} ${x.p.u})`:n===1?"":` (${n} servings)`,name=(String(f.name||"").trim().replace(/\s+/g," ")||x.p.name)+amt,k=foodKey(name);
  ui.bc=null;if(S.foodHide)S.foodHide=S.foodHide.filter(h=>h!==k);
  cbLog([{name,...Object.fromEntries(BC_N.map(i=>[i,Math.max(0,Math.round(+f[i]||0))]))}],ui.foodDay,"Added "+Math.round(+f.kcal||0)+" kcal")}

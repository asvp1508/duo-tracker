/* ---------- calories from a screenshot: the button and the filled-in form (Dec 24) ----------
   ui.fp = {st:"busy"|"ok"|"err"|"nokey", u: thumbnail, rows:[{id,name,kcal,p,c,f}], photo, total, err}. Lives only until you add or
   cancel. Nothing is logged until you tap Add; each food becomes a normal entry (cbLog in combos.js), so Undo works too. */
const fpSum=L=>L.reduce((a,r)=>a+(+r.kcal||0),0);
const fpAddTxt=(n,k)=>`Add ${n} food${n===1?"":"s"} · ${k} kcal`;
function fpSection(){if(peek||ui.bc)return "";const x=ui.fp,btn=(t,c)=>`<button type="button" class="${c||""}" data-act="fpPick">${t}</button>`;
  if(!x)return `<div class="fpbox">${btn("📷 Fill in from a screenshot","fpgo")}<p class="mute">Screenshot Google's calorie answer and pick it here${matchMedia("(pointer:fine)").matches?", or paste it with Ctrl+V":""}. A photo of the food works too. Google's AI reads it with your Coach key.</p></div>`;
  const th=x.u?`<img src="${x.u}" alt="Your picture">`:"",no=`<button type="button" data-act="fpCancel">Cancel</button>`;
  if(x.st==="busy")return `<div class="fpbox"><div class="fphead" role="status">${th}<b class="grow">Reading your picture…</b>${no}</div></div>`;
  if(x.st==="nokey")return `<div class="fpbox"><p>Reading pictures uses the same free Google key as Krishna. Connect it once in the Krishna tab, then come back here.</p><div class="row"><button type="button" class="go" data-tab="coach">Open Krishna</button>${no}</div></div>`;
  if(x.st==="err")return `<div class="fpbox"><div class="fphead" role="alert">${th}<span class="grow">${esc(x.err)}</span></div><div class="row">${x.pics?`<button type="button" class="go" data-act="fpRetry">Try again</button>`:""}${btn("Pick another")}${no}</div></div>`;
  const s=fpSum(x.rows),off=x.total!==""&&Math.abs(x.total-s)>Math.max(20,x.total*.05);
  const num=(r,k,t)=>`<label>${t}<input type="number" inputmode="decimal" step="any" min="0" name="${k}_${r.id}" value="${r[k]}"${k==="kcal"?" required":""}></label>`;
  return `<form class="fpbox" data-form="foodShot" autocomplete="off"><div class="fphead">${th}<span class="grow"><b>${x.photo?"Estimated from your photo":"Read from your screenshot"}</b><br><span class="mute">Check it, fix anything, then add.</span></span></div>
   ${off?`<p class="fpoff">The picture says ${x.total} kcal in total, but these add up to ${s}.</p>`:""}
   ${x.rows.map(r=>`<div class="fprow"><div class="row"><input class="grow" name="name_${r.id}" value="${esc(r.name)}" maxlength="80" required aria-label="Food name">${x.rows.length>1?`<button type="button" class="x" data-act="fpDrop" data-id="${r.id}" aria-label="Remove ${esc(r.name)}">✕</button>`:""}</div><div class="fpnums">${num(r,"kcal","kcal")}${num(r,"p","Protein g")}${num(r,"c","Carbs g")}${num(r,"f","Fat g")}</div></div>`).join("")}
   <p class="mute">${ui.foodDay===today()?"Goes on today.":"Goes on "+niceDate(ui.foodDay)+"."}</p><div class="row"><button class="go grow" id="fpAdd">${fpAddTxt(x.rows.length,s)}</button>${no}</div></form>`}
const fpShow=()=>{if(tab==="food")render()};
function fpClear(){if(ui.fp&&ui.fp.u)URL.revokeObjectURL(ui.fp.u);ui.fp=null}
async function fpGo(x){const who=me,here=()=>ui.fp===x&&me===who;x.st="busy";fpShow();
  try{if(!await fpKey()){if(here()){x.st="nokey";fpShow()}return}
    const r=await fpRead(x.pics);if(!here())return;Object.assign(x,r,{st:"ok",pics:null})}
  catch(e){if(!here())return;x.st="err";x.err=typeof e==="string"?e:"Something went wrong. Try again."}
  fpShow();if(tab!=="food")toast(x.st==="ok"?"Your food is ready to add in the Food tab":"Couldn't read your food picture")}
async function fpPick(files){files=[...files].slice(0,FP_FILES);if(!files.length)return;fpClear();const x=ui.fp={st:"busy"};fpShow();
  try{const pics=[];for(const f of files)pics.push(await picShrink(f,FP_SIDE,FP_MAX));if(ui.fp!==x)return;x.pics=pics;x.u=URL.createObjectURL(dataBlob(pics[0].d))}
  catch(e){if(ui.fp===x){x.st="err";x.err="Couldn't open that picture. Try a screenshot or a JPG.";fpShow()}return}
  fpGo(x)}
function fpSave(f){const x=ui.fp;if(!x||x.st!=="ok")return;
  const L=x.rows.map(r=>({name:String(f["name_"+r.id]||"").trim().replace(/\s+/g," ")||r.name,...Object.fromEntries(["kcal","p","c","f"].map(k=>[k,Math.max(0,Math.round(+f[k+"_"+r.id]||0))]))}));
  const ks=L.map(r=>foodKey(r.name));fpClear();if(S.foodHide)S.foodHide=S.foodHide.filter(k=>!ks.includes(k));
  cbLog(L,ui.foodDay,"Added "+fpSum(L)+" kcal")}

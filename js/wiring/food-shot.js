/* ---------- wiring: calories from a screenshot (Dec 24) ---------- */
/* The file box sits outside the page content, so a redraw while the photo picker is open can't lose the pick. */
const fpFile=document.createElement("input");
Object.assign(fpFile,{type:"file",accept:"image/*",multiple:true,hidden:true,id:"fpFile"});document.body.appendChild(fpFile);
fpFile.addEventListener("change",()=>{const L=[...fpFile.files];fpFile.value="";fpPick(L)});
document.addEventListener("paste",e=>{if(tab!=="food"||peek||!rlOpen)return;const L=[...(e.clipboardData&&e.clipboardData.files||[])].filter(f=>/^image\//.test(f.type));if(L.length){e.preventDefault();fpPick(L)}});
/* the Add button's total follows your edits */
document.addEventListener("input",e=>{const f=e.target.closest&&e.target.closest('[data-form="foodShot"]'),b=document.getElementById("fpAdd");if(!f||!b)return;
  const K=[...f.querySelectorAll('[name^="kcal_"]')];b.textContent=fpAddTxt(K.length,Math.round(K.reduce((a,i)=>a+(+i.value||0),0)))});
Object.assign(ACT,{
  fpPick:()=>fpFile.click(),
  fpCancel:()=>{fpClear();render()},
  fpRetry:()=>{if(ui.fp&&ui.fp.pics)fpGo(ui.fp)},
  fpDrop:id=>{const x=ui.fp;if(!x||!x.rows)return;x.rows=x.rows.filter(r=>r.id!==id);x.total="";render()},
});
FORMS.foodShot=f=>fpSave(f);
/* a picture picked on one account never shows on another */
{const _r=render;let who="";render=function(){if(me!==who){who=me;fpClear()}_r.apply(this,arguments)}}

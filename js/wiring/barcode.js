/* ---------- wiring: barcode scanner (Dec 24) ---------- */
Object.assign(ACT,{
  bcScan:()=>bcOpen(),
  bcCancel:()=>{ui.bc=null;render()},
  bcRetry:()=>{if(ui.bc)bcLook(ui.bc.code)},
  bcLabel:()=>{if(ui.bc){bcMissed=ui.bc.code;fpFile.click()}},
});
FORMS.barcode=f=>bcSave(f);
for(const ev of ["input","change"])document.addEventListener(ev,e=>{const t=e.target,f=t.closest&&t.closest('[data-form="barcode"]');if(f&&(ev==="change")===(t.tagName==="SELECT"))bcInput(f,t)});
/* a picture was picked, so the label form takes over from the "not found" box */
{const _p=fpPick;fpPick=async function(files){if([...files].length)ui.bc=null;return _p.apply(this,arguments)}}
/* a label read from a picture is remembered under its barcode, with the numbers you added */
{const _s=fpSave;fpSave=function(f){const x=ui.fp,r=bcMissed&&x&&x.st==="ok"&&x.rows.length===1&&x.rows[0];
  if(r){const v=k=>bcNum(f[k+"_"+r.id]);bcRemember(bcMissed,{name:String(f["name_"+r.id]||r.name).trim().slice(0,70),serv:"",g:0,u:"g",s:{kcal:v("kcal")||0,p:v("p"),c:v("c"),f:v("f")},h:null,mine:1})}
  bcMissed="";return _s.apply(this,arguments)}}
{const _c=ACT.fpCancel;ACT.fpCancel=function(){bcMissed="";return _c.apply(this,arguments)}}
/* the camera goes off when you leave the app, the tab or the account; a scan never shows on another account */
document.addEventListener("visibilitychange",()=>{if(document.hidden)bcClose()});
{const _r=render;let who="";render=function(){if(me!==who){who=me;ui.bc=null;bcMissed="";bcClose()}if(tab!=="food"||peek||!rlOpen)bcClose();_r.apply(this,arguments)}}

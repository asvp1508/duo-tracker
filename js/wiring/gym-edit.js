/* ---------- wiring: editing the exercises under each body part (Jan 2) ---------- */
/* move one place up (-1) or down (1), keeping the keyboard on the same button */
function exMove(e,by,act){const p=ui.gymPart,L=exList(p),i=L.indexOf(e),j=i+by;if(i<0||j<0||j>=L.length)return;
  [L[i],L[j]]=[L[j],L[i]];change(()=>exSave(p,L));
  const b=document.querySelector(`[data-act="${act}"][data-id="${CSS.escape(e)}"]`);if(b)b.focus({preventScroll:true})}
/* a name that can't be used says why */
const exBad=(p,n,but)=>!PARTS[p]||!n||(exList(p).some(e=>exSame(e,n)&&!(but&&exSame(e,but)))?(toast(n+" is already in "+p),true):false);
Object.assign(ACT,{
  gyEdit:()=>{ui.gyEdit=!ui.gyEdit;ui.gyRen="";render()},
  gyRen:e=>{ui.gyRen=e;render();const i=document.querySelector('[data-form="gyRen"] [name="label"]');if(i){i.focus();i.select()}},
  gyRenX:()=>{ui.gyRen="";render()},
  gyUp:e=>exMove(e,-1,"gyUp"),
  gyDown:e=>exMove(e,1,"gyDown"),
  gyDel:e=>{const p=ui.gymPart;change(()=>exSave(p,exList(p).filter(x=>!exSame(x,e))),e+" removed from "+p)},
  gyReset:()=>{const p=ui.gymPart;ui.gyRen="";change(()=>{const G={...S.gymList};delete G[p];S.gymList=G},"Duo's "+p.toLowerCase()+" list is back")},
});
Object.assign(FORMS,{
  gyAdd:f=>{const p=ui.gymPart,n=exClean(f.label);if(exBad(p,n))return;if(exList(p).length>=EX_MAX)return toast("That's the most one body part can hold. Remove one first.");
    change(()=>exSave(p,exList(p).concat(n)),n+" added to "+p);const i=document.querySelector('[data-form="gyAdd"] [name="label"]');if(i)i.focus({preventScroll:true})},
  gyRen:f=>{const p=ui.gymPart,n=exClean(f.label);if(exBad(p,n,f.old))return;ui.gyRen="";if(n===f.old)return render();
    if(ui.gymEx===f.old)ui.gymEx=n;change(()=>exRename(p,f.old,n,!!f.logs),"Renamed to "+n)},
});

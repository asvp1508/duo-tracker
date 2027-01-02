/* ---------- wiring: editing logged sets, and kg to lb (Jan 2) ---------- */
{const _g=V.gym;V.gym=()=>unCard()+_g()}
Object.assign(ACT,{
  setEd:id=>{ui.setEd=id;render();const i=document.querySelector('[data-form="setEdit"] [name="w"]');if(i){i.focus();i.select()}},
  setEdX:()=>{ui.setEd="";render()},
  gyOlder:()=>{ui.gyDays=gyDays()+12;render()},
  /* no redraw, so the list stays where you scrolled it */
  unPick:(id,el)=>{ui.unOff={...(ui.unOff||{}),[id]:!el.checked};const b=document.getElementById("unGo");if(b)b.textContent=unGo(unLeft())},
  unGo:()=>{const n=unLeft(),off=ui.unOff||{};if(!unSets().length)return;ui.unOff={};change(()=>unConvert(off),n?rcSets(n)+" changed to "+S.unit:"Numbers kept as they were")},
  unNone:()=>{const off={};unSets().concat(unGoals()).forEach(x=>off[x.id]=true);ui.unOff={};change(()=>unConvert(off),"Numbers kept as they were")},
  unUndo:()=>{if(S.unitFix)change(()=>unUndo(),"Your old numbers are back")},
});
FORMS.setEdit=f=>{const s=find("sets",f.id);ui.setEd="";if(!s||!(+f.r>=1))return render();change(()=>setChange(find("sets",f.id),f),"Set updated")};

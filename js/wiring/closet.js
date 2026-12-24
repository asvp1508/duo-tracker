/* ---------- wiring: digital closet (Dec 24) ---------- */
{const step=d=>{ui.clN=(ui.clN||0)+d;ui.clFresh=true;render();ui.clFresh=false},top=()=>{ui.clN=0;ui.clFront=null};
Object.assign(ACT,{
  clAdd:()=>clFile.click(),clItem:id=>clItemSheet(id),
  clTab:s=>{ui.clTab=s;render()},clDay:d=>{ui.clDay=d;top();render()},
  clNext:()=>step(1),clBack:()=>step(-1),clThrow:d=>clThrow(+d),
  clPin:id=>{const x=clItem(id),P=ui.clPin||[];if(!x)return;const {ids}=clNow();
    ui.clPin=P.includes(id)?P.filter(i=>i!==id):[...P.filter(i=>{const y=clItem(i);return y&&clSlot(y)!==clSlot(x)}),id];top();
    /* the outfit you're looking at stays in front, so keeping a piece doesn't swap it away */
    ui.clFront=ids;render()},
  clWear:()=>{const {ids}=clNow();if(!ids)return;const d=clDate();clSet("w_"+d,{ids});ui.clPin=[];top();render();burst(document.querySelector(".cldeck"));toast(d===today()?"That's today sorted":"Picked for tomorrow")},
  clUnwear:()=>{const d=clDate(),ids=clWore(d);clSet("w_"+d,{del:1});top();ui.clFront=ids;render()},
  clSave:(_,b)=>{const {ids}=clNow();if(!ids)return;const k=clFitKey(ids),on=!(CL.e[k]&&!CL.e[k].del);clSet(k,on?{ids}:{del:1});if(on)burst(b);render()},
  clFront:id=>{const f=clAll("f_").find(x=>x.id===id);if(!f)return;const d=clDate();if(clWore(d).length)clSet("w_"+d,{del:1});ui.clN=0;ui.clFront=f.ids;render();document.querySelector(".clout")?.scrollIntoView({block:"start",behavior:reduce?"auto":"smooth"})},
  clAsk:()=>{const d=clDate(),w=clWore(d);clAsk(w.length?w:clNow().ids||[])},
  clClean:()=>{clItems().filter(x=>x.wash).forEach(x=>clEdit(x.id,{wash:0}));render();toast("Everything's back in the closet")},
})}
/* the passcode screen puts any closet sheet away; "Erase everything" clears the closet too */
{const was=rlGate;rlGate=()=>{const shut=was();if(shut)clSheetClose();return shut}}
{const was=chatWipe;chatWipe=()=>{clWipe();was()}}
setInterval(()=>{if(CL.u&&CL.u===me)clFlush()},6e4);
/* the morning brief: what you picked last night, or a nudge to pick (only once you have clothes in; reads nothing from your account) */
function clBrief(){clLoad();if(!clItems().length)return "";const ids=clWore(today());
  return ids.length?`<b>Wearing:</b> ${ids.map(i=>esc(clName(clItem(i)))).join(", ")}`:`<button class="linkb" data-tab="closet">Pick today's outfit</button>`}

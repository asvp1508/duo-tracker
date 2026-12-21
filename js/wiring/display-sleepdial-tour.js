/* ---------- wiring ---------- */
{const _se=V.settings;V.settings=()=>{const h=_se();return h.replace(/(<section class="card wide"><h2>Study focus<\/h2>)/,m=>dispCard()+m)+helpCard()}}
{const _sl=V.sleep;V.sleep=()=>{const h=_sl();setTimeout(sdInit,0);return h.replace(/(<div class="row"><label class="grow">Went to bed)/,'<div class="sdial" id="sdial"></div>$1')}}
Object.assign(ACT,{
  hcToggle:()=>{const p=dispPref();p.hc=!p.hc;lsSet(".disp",p);dispApply();render()},
  nightToggle:()=>{const p=nightPref();p.on=!p.on;lsSet(".night",p);render();toast(p.on?"Night theme on from 10 PM":"Night theme off")},
  tourGo:()=>{goTo("today");setTimeout(()=>tourStart(0),200)},newsGo:()=>newsSheet(),keysGo:()=>keysSheet(),
});

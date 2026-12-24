/* ---------- wiring: your monthly trailer (Dec 24) ---------- */
{const v=V.stats;V.stats=()=>trCard()+v()}
Object.assign(ACT,{
  trailer:k=>{const last=addDays(today().slice(0,8)+"01",-1).slice(0,7);if(k===last&&lsGet(".trSeen","")!==k){lsSet(".trSeen",k);render()}trOpen(k)},
  trSkip:k=>{lsSet(".trSeen",k);render()},
});
document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches("[data-trm]")&&e.target.value){const k=e.target.value;e.target.value="";trOpen(k)}});

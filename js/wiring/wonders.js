/* Hooks the wonders into the tabs: opening them, the evening row on Today, and stopping the theme's own background while one is open. */
Object.assign(ACT,{wonder:(k,b)=>k==="flute"?fluteOpen():k==="river"?riverOpen(!!(b&&b.dataset&&b.dataset.w)):galaxyOpen()});
{const _t=V.today;V.today=()=>{const h=_t(),r=lanternRow();return r?h.replace('<div class="q-grid">',()=>r+'<div class="q-grid">').replace(/^(?![\s\S]*lnrow)[\s\S]*$/,m=>m+r):h}}

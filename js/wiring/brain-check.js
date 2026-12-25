/* ---------- wiring: the 30-second brain check (Dec 24) ---------- */
{const _sl=V.sleep;V.sleep=()=>{const h=_sl(),i=h.indexOf('<section class="card wide"><h2>Recent nights');return i<0?h+brcCard():h.slice(0,i)+brcCard()+h.slice(i)}}
{const _lo=lowToday;lowToday=()=>brcToday()+_lo()}
Object.assign(ACT,{
  brcOpen:()=>brcOpen(),
  brcNo:()=>{lsSet(".brcNo",today());render()},
  brcDel:id=>change(()=>{S.brain=brcList(S).filter(r=>r.at!==+id)},"Check deleted"),
});
/* the round closes if the app locks or the account changes */
{const _r=render;render=function(){if(brcG&&(!rlOpen||me!==brcG.who))brcClose();return _r.apply(this,arguments)}}
/* the coach can use it next to your sleep */
{const _cc=coContext;coContext=function(lite){const C=_cc(lite),L=brcList(S).slice(-14);if(L.length)C.brainCheck={what:"30-second reaction test on the Sleep tab, median ms, lower is sharper; compare same device only",last:L.map(r=>({day:r.d,ms:r.ms,zonedOut:r.sl,device:brcDev(r.k)}))};return C}}

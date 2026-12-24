/* ---------- wiring: one second a day (Dec 24) ---------- */
{const was=rfLoad;rfLoad=()=>{was();mvClose();ui.secYear="";secLoad()}}
{const was=rfListen;rfListen=()=>{const a=was(),b=secListen();return()=>{a();b()}}}
/* on Today, right under the greeting (Quest look) or on top */
{const v=V.today;V.today=()=>{const h=v(),c=secToday(),grid='<div class="q-grid">';return !c?h:h.includes(grid)?h.replace(grid,()=>c+grid):c+h}}
{const was=render;render=function(){was.apply(this,arguments);if(tab==="movie"&&!peek&&me&&rlOpen)secAlive();else secVid.pause()}}
/* the passcode screen puts the camera and the clips away */
{const was=rlGate;rlGate=()=>{const shut=was();if(shut)mvClose();return shut}}
/* never reload for an update in the middle of filming or saving */
{const was=liveSafe;liveSafe=()=>!MV.el&&was()}
Object.assign(ACT,{
  secFilm:()=>camOpen(),
  secPlay:k=>movieOpen(k),
  secYear:y=>{ui.secYear=y;render()},
  secDay:d=>secHas(d)?secView(d):d===today()?camOpen():pkAsk(d),
  secNo:()=>{lsSet(".secNo",secDays().length?today():"never");render()},
});
setInterval(()=>secPush(),6e4);addEventListener("online",()=>setTimeout(secPush,3e3));

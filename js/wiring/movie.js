/* ---------- wiring: one second a day (Dec 24) ---------- */
{const was=rfLoad;rfLoad=()=>{was();mvClose();ui.scYear="";scLoad()}}
{const was=rfListen;rfListen=()=>{const a=was(),b=scListen();return()=>{a();b()}}}
/* on Today, right under the greeting (Quest look) or on top */
{const v=V.today;V.today=()=>{const h=v(),c=scToday(),grid='<div class="q-grid">';return !c?h:h.includes(grid)?h.replace(grid,()=>c+grid):c+h}}
{const was=render;render=function(){was.apply(this,arguments);if(tab==="movie"&&!peek&&me&&rlOpen)scAlive();else scVid.pause()}}
/* the passcode screen puts the camera and the clips away */
{const was=rlGate;rlGate=()=>{const shut=was();if(shut)mvClose();return shut}}
/* never reload for an update in the middle of filming or saving */
{const was=liveSafe;liveSafe=()=>!MV.el&&was()}
Object.assign(ACT,{
  scFilm:()=>camOpen(),
  scPlay:k=>movieOpen(k),
  scYear:y=>{ui.scYear=y;render()},
  scDay:d=>scHas(d)?scView(d):d===today()?camOpen():pkAsk(d),
  scNo:()=>{lsSet(".scNo",scDays().length?today():"never");render()},
});
setInterval(()=>scPush(),6e4);addEventListener("online",()=>setTimeout(scPush,3e3));

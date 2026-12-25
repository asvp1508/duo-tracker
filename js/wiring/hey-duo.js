/* ---------- wiring: "hey Duo" (Dec 25) ---------- */
document.addEventListener("change",e=>{if(e.target.classList&&e.target.classList.contains("hwbox"))hwSet(e.target.checked)});
document.addEventListener("visibilitychange",hwTick);
setInterval(hwTick,1000);
{const _r=render;render=function(){_r.apply(this,arguments);if(HW.rec&&!HW.hit&&!hwWant())hwStop()}}
/* let go of the mic before the other voice features ask for it */
{const _o=voOpen;voOpen=function(){if(!HW.hit)hwStop();return _o.apply(this,arguments)}}
{const _o=jvOpen;jvOpen=function(a){if(a!=="hey")hwStop();return _o.apply(this,arguments)}}

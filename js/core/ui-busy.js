/* While you scroll, tap or a tab slides in, the moving backgrounds and the Today dots draw less often, so most of the graphics chip
   goes to what you're doing. They must never stop completely: a held picture looks like the whole app froze. */
let busyTill=0;
const uiBusy=()=>performance.now()<busyTill;
{const hold=ms=>()=>{busyTill=Math.max(busyTill,performance.now()+ms)};
  addEventListener("scroll",hold(140),{passive:true,capture:true});addEventListener("wheel",hold(140),{passive:true,capture:true});
  addEventListener("pointerdown",hold(260),{passive:true,capture:true});addEventListener("click",hold(260),{passive:true,capture:true})}

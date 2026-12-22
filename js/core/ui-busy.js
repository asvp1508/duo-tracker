/* While you scroll, tap or a tab slides in, the moving backgrounds and the Today dots hold their frame, so the whole graphics chip
   goes to what you're doing. They carry on a moment later. */
let busyTill=0;
const uiBusy=()=>performance.now()<busyTill;
{const hold=ms=>()=>{busyTill=Math.max(busyTill,performance.now()+ms)};
  addEventListener("scroll",hold(140),{passive:true,capture:true});addEventListener("wheel",hold(140),{passive:true,capture:true});
  addEventListener("pointerdown",hold(260),{passive:true,capture:true});addEventListener("click",hold(260),{passive:true,capture:true})}

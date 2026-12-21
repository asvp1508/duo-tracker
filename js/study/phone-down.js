/* ---------- phone-down mode ----------
   While a study timer runs, every time the app goes to the background counts as leaving (on a phone that's switching
   apps or locking the screen with the app open; on a laptop, switching tabs). Leaves of 5s+ count. Each session keeps
   lv (times left) and aw (ms away); the focus screen shows the count and Stats adds them up. Per-device switch: .pdown. */
const pdOn=()=>lsGet(".pdown",true)!==false;
let pdHid=0;
document.addEventListener("visibilitychange",()=>{const t=S.timer;if(!t||t.cat!=="Study"||!pdOn()||!me)return;
  if(document.hidden){pdHid=Date.now();return}
  if(pdHid){const ms=Date.now()-pdHid;pdHid=0;if(ms<5e3||!S.timer)return;t.lv=(t.lv||0)+1;t.aw=(t.aw||0)+ms;save();setTimeout(()=>toast(`📵 You left for ${ms<6e4?Math.round(ms/1e3)+"s":fmtDur(ms)}. That's ${t.lv} time${t.lv>1?"s":""} this session.`),300)}});
function pdLine(){const t=S.timer;if(!t||t.cat!=="Study"||!pdOn())return "";return t.lv?`📵 Left ${t.lv} time${t.lv>1?"s":""} · ${(t.aw||0)<6e4?Math.round((t.aw||0)/1e3)+"s":fmtDur(t.aw)} away`:"📵 Phone down · no leaves yet"}

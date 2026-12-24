/* ---------- next set: the suggestion inside the Log set form ---------- */
const nsW=(w,r)=>w?`${w} ${esc(S.unit)} × ${r}`:`${r} reps`;
function nextSetBox(ex){if(peek)return "";const N=nextSet(S,ex);if(!N)return "";
  return `<div class="nsbox"><div class="grow"><small class="mute">${N.k>1?"Next set":"Try this"}</small><b>${nsW(N.w,N.r)}</b><p class="mute">${N.last?`Last time (${niceDate(N.last)}): ${N.top?N.top+" "+esc(S.unit)+" × ":""}${N.lastTxt}${N.top?"":" reps"}. `:""}${esc(N.why)}</p></div><button type="button" data-act="nsUse" data-w="${N.w}" data-r="${N.r}">Use it</button></div>`}

/* ---------- Your trailer: where you open it ----------
   Today shows last month's for the first five days of a new month, until you open it or put it away. Stats always has every month. */
const trBox=(b,t,btns)=>`<section class="card wide wrapban trban"><span class="wrapgift" aria-hidden="true">🎬</span><div class="grow"><b>${b}</b><br><span class="mute">${t}</span></div>${btns}</section>`;
function trBanner(){if(peek)return "";const t=today();if(+t.slice(8)>5)return "";const k=addDays(t.slice(0,8)+"01",-1).slice(0,7);
  if(k<STATS_FROM.slice(0,7)||lsGet(".trSeen","")===k||!trReady(k))return "";const n=esc(trWord(k));
  return trBox(`Your ${n} trailer is ready`,`Your ${n} in 30 seconds, with your numbers and best moments.`,`<button class="go" data-act="trailer" data-id="${k}">Watch</button><button class="linkb" data-act="trSkip" data-id="${k}">Later</button>`)}
function trCard(){if(peek)return "";const L=trMonths().filter(k=>trReady(k)),t=today().slice(0,7);
  if(!L.length)return trBox("Your trailer","Each month turns into a 30-second video. Log a few more days and this month's can play.","");
  const btn=(k,i)=>`<button${i?"":' class="go"'} data-act="trailer" data-id="${k}">${esc(trWord(k))}${k===t?" so far":""}</button>`,old=L.slice(2);
  return trBox("Your trailer","Your month as a 30-second video, with your numbers and best moments. Watch it or save it.",L.slice(0,2).map(btn).join("")+(old.length?`<select data-trm aria-label="Older months"><option value="">Older</option>${old.map(k=>`<option value="${k}">${esc(trWord(k,{year:"numeric"}))}</option>`).join("")}</select>`:""))}

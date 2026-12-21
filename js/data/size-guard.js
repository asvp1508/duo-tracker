/* ---------- data size guard ----------
   Firestore caps one document at 1 MB, and everything except food/sets/time/sleep lives in the "core" doc. Each save
   measures it. Past 800 KB the app tidies (finished to-dos older than a year, old done events, old nudges, old review
   counts) and if it's still big it says so in Settings → Storage, with what takes the room. */
const CORE_CAP=1048000,CORE_TIDY=800e3;
function coreSize(X){const c={...(X||S)};LOGS.forEach(k=>delete c[k]);return new Blob([JSON.stringify(c)]).size}
function coreTidy(){const t=today(),y1=addDays(t,-365),y2=addDays(t,-180);let n=0;const cut=(k,f)=>{if(!Array.isArray(S[k]))return;const b=S[k].length;S[k]=S[k].filter(x=>!f(x));n+=b-S[k].length};
  cut("todos",x=>x.done&&(x.doneOn||"")<y1);cut("events",x=>(x.date||"")<y1&&!x.gid);cut("nudges",x=>Date.now()-(x.at||0)>60*864e5);
  if(S.cardLog)S.cardLog=Object.fromEntries(Object.entries(S.cardLog).filter(([d])=>d>=y2));if(S.distr)S.distr=S.distr.filter(d=>Date.now()-d.at<180*864e5);return n}
function sizeCheck(){try{let b=coreSize();if(b>CORE_TIDY){const n=coreTidy();b=coreSize();if(n)toast(`Tidied ${n} old item${n>1?"s":""} so your data stays under the cloud limit`)}lsSet(".coreB",b);if(b>CORE_CAP*.92&&!sizeCheck.warned){sizeCheck.warned=1;toast("Your data is close to the cloud's size limit. See Settings → Storage")}}catch(e){}}
function sizeCard(){const b=coreSize(),p=Math.min(100,b/CORE_CAP*100),c={...S};LOGS.forEach(k=>delete c[k]);const parts=Object.entries(c).map(([k,v])=>[k,JSON.stringify(v||"").length]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  return `<section class="card"><h2>Storage</h2><p class="mute" style="margin-top:-6px">Your main cloud record can hold up to 1 MB. Logs (study, sleep, food, gym) are stored by month and don't count.</p><div class="bar"><i style="width:${Math.max(1,p)}%;background:${p>85?"var(--late)":p>65?"var(--warn)":"var(--ok)"}"></i></div><p style="margin:6px 0 0"><b>${(b/1024).toFixed(0)} KB</b> of 1,024 KB used (${p.toFixed(0)}%)</p><p class="mute" style="font-size:13px;margin:4px 0 0">Biggest: ${parts.map(([k,n])=>`${esc(k)} ${(n/1024).toFixed(0)} KB`).join(", ")}</p></section>`}

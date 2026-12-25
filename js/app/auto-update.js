/* Pick up new versions by itself: when you come back after 5+ min away (the passcode is asked again then anyway),
   ask the server whether there's a new version and reload if there is and nothing is mid-way (typing, saving, a call, focus).
   Old tabs left open for days kept old bugs alive. */
let verTag=null,verHid=0;
/* Every deploy stamps all files with its time, so the page's stamp alone says if anything changed: one small HEAD request, not one per file. */
const verNow=()=>fetch(location.pathname,{method:"HEAD",cache:"no-store"}).then(r=>r.ok?[r.headers.get("last-modified"),r.headers.get("etag")].filter(Boolean).join("|")||null:null,()=>null);
/* opened from the saved copy because the network was slow, and there's a newer one: count this page as old */
const verBehind=t=>Date.parse(t.split("|")[0])-Date.parse(document.lastModified)>2e3;
setTimeout(()=>verNow().then(t=>{verTag=t&&verBehind(t)?"old":t}),8e3);
document.addEventListener("visibilitychange",async()=>{if(document.hidden){verHid=Date.now();return}
  if(!verTag||!verHid||Date.now()-verHid<RL_AWAY)return;verHid=0;const t=await verNow();
  if(t&&t!==verTag&&!document.hidden&&liveSafe()&&!saving&&!vc)location.reload()});addEventListener("focus",()=>presWrite());

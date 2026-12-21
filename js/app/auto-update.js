/* Pick up new versions by itself: when you come back after 5+ min away (the passcode is asked again then anyway),
   ask the server whether the page or any of its files changed and reload if it did and nothing is mid-way (typing, saving, a call, focus).
   A HEAD request, so nothing is downloaded unless there's an update. Old tabs left open for days kept old bugs alive. */
let verTag=null,verHid=0;
/* The app is many files (js/load.js lists them), so the version is the page plus every script and stylesheet. */
const verOne=u=>fetch(u,{method:"HEAD",cache:"no-store"}).then(r=>r.ok?r.headers.get("etag")||r.headers.get("last-modified")||"":null,()=>null);
const verNow=()=>Promise.all([location.pathname,...DUO_FILES.map(f=>"js/"+f+".js"),...[...document.querySelectorAll('link[rel=stylesheet][href^="css/"]')].map(l=>l.getAttribute("href"))].map(verOne)).then(a=>a.includes(null)||!a.some(Boolean)?null:a.join("|"));
setTimeout(()=>verNow().then(t=>{verTag=t}),8e3);
document.addEventListener("visibilitychange",async()=>{if(document.hidden){verHid=Date.now();return}
  if(!verTag||!verHid||Date.now()-verHid<RL_AWAY)return;verHid=0;const t=await verNow();
  if(t&&t!==verTag&&!document.hidden&&liveSafe()&&!saving&&!vc)location.reload()});addEventListener("focus",()=>presWrite());

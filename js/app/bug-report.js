/* ---------- bug report ----------
   Errors, sync problems and failed saves are written to a small log on this device (.log, last 150 lines).
   Settings → Report a problem copies a report (no message text, no reflections) to paste to Claude or download. */
function logL(kind,msg){try{const L=lsGet(".log",[]);L.push([Date.now(),kind,String(msg).slice(0,300)]);lsSet(".log",L.slice(-150))}catch(e){}}
addEventListener("error",e=>logL("error",(e.message||"")+" @"+(e.lineno||"")+":"+(e.colno||"")));
addEventListener("unhandledrejection",e=>logL("promise",e.reason&&(e.reason.message||e.reason.code||e.reason)));
new MutationObserver(()=>{const t=document.getElementById("sync").textContent;if(syncKind(t)!=="ok")logL("sync",t)}).observe(document.getElementById("sync"),{childList:true,characterData:true,subtree:true});
function bugReport(){const L=lsGet(".log",[]),n=k=>Array.isArray(S[k])?S[k].length:0;
  return ["Duo Tracker problem report",new Date().toString(),"Page: "+location.host+location.pathname+" tab="+tab+" look="+(lookClean()?"clean":lookQuest()?"quest":"classic"),"Browser: "+navigator.userAgent,"Online: "+navigator.onLine+" · standalone: "+!!(matchMedia("(display-mode: standalone)").matches||navigator.standalone),
    "Sync: "+document.getElementById("sync").textContent+" · last cloud update "+(S.updated?new Date(S.updated).toISOString():"never")+" · core "+Math.round(coreSize()/1024)+" KB",
    "Data: subjects "+n("subjects")+", sessions "+n("time")+", todos "+n("todos")+", events "+n("events")+", sleep "+n("sleep")+", food "+n("food")+", cards "+n("cards")+", buddies "+buddyIds().length,
    "Timer: "+(S.timer?S.timer.cat+" running "+fmtDur(elapsed()):"none")+" · Canvas: "+(helperOk(S.canvasHelper)?"helper":S.canvasCal?"calendar":"off")+(canvasErr?" ERR "+canvasErr:"")+" · GCal: "+(S.gcalOn?(gTok&&gExp>Date.now()?"connected":"needs tap"):"off"),
    "","Recent log ("+L.length+"):",...L.slice(-60).map(([t,k,m])=>new Date(t).toISOString().slice(5,19)+" "+k+" "+m)].join("\n")}
function bugCard(){return `<section class="card"><h2>Report a problem</h2><p class="mute" style="margin-top:-6px">Something broken? This makes a short report of what the app saw on this device (errors, sync state, how much data). It doesn't include your messages or reflections.</p><div class="row" style="gap:8px"><button class="go" data-act="bugCopy">Copy report</button><button data-act="bugSave">Download</button></div></section>`}

/* ---------- Home Screen shortcuts ----------
   manifest.webmanifest lists shortcuts (long-press the app icon on Android): ?do=study | water | chat | search | voice.
   They're handled once the app has loaded. */
function doParam(){const u=new URL(location.href),d=u.searchParams.get("do");if(!d)return;u.searchParams.delete("do");history.replaceState(null,"",u.pathname+(u.search?u.search:"")+(location.hash||""));
  setTimeout(()=>{if(d==="water")ACT.water();else if(d==="study"){goTo("study");const r=recs().find(x=>x.score>0)||recs()[0];if(r&&!S.timer)studyStart(r.s.id)}else if(d==="chat"&&!chatOff())goTo("chat");else if(d==="voice")voOpen();else if(d==="talk")jvOpen(true);else if(d==="search")srchOpen();else if(d==="todo")KEYS.find(k=>k[0]==="n")[2]()},300)}
{const iv=setInterval(()=>{if(me&&!loading&&rlOpen){clearInterval(iv);try{doParam()}catch(e){}}},400);setTimeout(()=>clearInterval(iv),12e4)}

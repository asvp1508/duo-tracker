/* ---------- Google Calendar ---------- */
const GSCOPE="https://www.googleapis.com/auth/calendar.events";
let gTok=null,gExp=0,gBusy=false;
function gItems(){return S.events.filter(e=>e.src!=="canvas"&&!e.done&&daysUntil(e.date)>=0).map(e=>({x:e,kind:"ev"})).concat(S.todos.filter(t=>!t.done&&t.due&&daysUntil(t.due)>=0).map(t=>({x:t,kind:"todo"})))}
function gBody(x,kind){
  const tz=Intl.DateTimeFormat().resolvedOptions().timeZone,date=kind==="todo"?x.due:x.date,rem=kind==="todo"?1:+(x.remind??1),s=kind==="ev"?subj(x.subjectId):null;
  let start,end,over;
  if(kind==="ev"&&x.time){const [h,m]=x.time.split(":").map(Number),e=parseD(date);e.setHours(h+1,m);start={dateTime:date+"T"+x.time+":00",timeZone:tz};end={dateTime:dk(e)+"T"+pad(e.getHours())+":"+pad(e.getMinutes())+":00",timeZone:tz};over=[rem*1440,60]}
  else{start={date};end={date:addDays(date,1)};over=[Math.max(0,rem*1440-540)];if(rem>1)over.push(900)}
  over=[...new Set(over.map(v=>Math.min(40320,v)))].map(minutes=>({method:"popup",minutes}));
  const title=kind==="todo"?"To-do: "+x.text:(x.type==="test"?"Test: ":x.type==="assignment"?"Due: ":"")+x.title;
  return {summary:title,description:"Added by Duo Tracker"+(s?" · "+s.name:""),start,end,reminders:{useDefault:false,overrides:over}};
}
const gPending=()=>gItems().filter(({x,kind})=>!x.gid||x.gsig!==JSON.stringify(gBody(x,kind))).length+S.gcalDel.length;
async function gConnect(){
  const pv=new firebase.auth.GoogleAuthProvider();pv.addScope(GSCOPE);if(authUser?.email)pv.setCustomParameters({login_hint:authUser.email});
  const r=await firebase.auth().currentUser.reauthenticateWithPopup(pv);
  gTok=r.credential&&r.credential.accessToken;gExp=Date.now()+50*6e4;try{gTokSave()}catch(e){}
  if(!gTok)throw {msg:"Google didn't give calendar permission. Try again and tick the calendar box."};
}
async function gApi(method,path,body){
  const r=await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events"+path,{method,headers:{Authorization:"Bearer "+gTok,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined});
  if(r.status===401){gTok=null;try{lsSet(".gtok",null)}catch(e){}throw {msg:"Calendar sign-in expired. Hit Sync now again."}}
  if(r.status===404||r.status===410)return {gone:true};
  if(!r.ok){const t=await r.text();throw {msg:/accessNotConfigured|has not been used|disabled/i.test(t)?"The Google Calendar API isn't turned on for this Firebase project yet.":/insufficient/i.test(t)?"Calendar permission wasn't granted. Hit Sync now and tick the calendar box.":"Google Calendar error "+r.status}}
  return method==="DELETE"?{}:r.json();
}
async function gSync(interactive){
  if(gBusy)return;gBusy=true;const err=m=>{const el=document.getElementById("gErr");if(el)el.textContent=m;if(interactive)toast(m)};
  try{
    if(!gTok||Date.now()>gExp){if(!interactive)return;await gConnect()}
    if(!S.gcalOn){S.gcalOn=true}
    let add=0,upd=0;
    for(const gid of S.gcalDel.slice()){await gApi("DELETE","/"+encodeURIComponent(gid));S.gcalDel=S.gcalDel.filter(g=>g!==gid)}
    for(const {x,kind} of gItems()){
      const body=gBody(x,kind),sig=JSON.stringify(body);
      if(x.gid&&x.gsig===sig)continue;
      let res=x.gid?await gApi("PATCH","/"+encodeURIComponent(x.gid),body):{gone:true};
      if(res.gone){res=await gApi("POST","",body);add++}else upd++;
      x.gid=res.id;x.gsig=sig;save();
    }
    save();render();if(interactive||add||upd)toast(add||upd?`Google Calendar: ${add} added, ${upd} updated`:"Google Calendar is up to date");
  }catch(e){err(e&&e.msg?e.msg:e&&e.code==="auth/popup-blocked"?"Your browser blocked the Google popup. Allow popups for this site and try again.":e&&e.code==="auth/user-mismatch"?"Pick the same Google account you signed in with.":"Couldn't reach Google Calendar"+(e&&e.code?" ("+e.code+")":""));save();render()}
  finally{gBusy=false}
}
function canvasAuto(minGap){if(helperOk(S.canvasHelper)&&authUser&&!loading&&!document.hidden&&Date.now()-(S.canvasLast||0)>minGap)canvasImport(false)}
setInterval(()=>{try{ckTick()}catch(e){}canvasAuto(5*6e4);gradesAuto(tab==="grades"?5*6e4:30*6e4)},30e3);document.addEventListener("visibilitychange",()=>{canvasAuto(60e3);gradesAuto(tab==="grades"?60e3:10*6e4)});
function gradesAuto(minGap){if(helperOk(S.canvasHelper)&&S.gradesLast&&authUser&&!loading&&!peek&&!document.hidden&&Date.now()-(S.gradesLast||0)>minGap)gradesSync(false)}
function gAuto(){if(S.canvasCal&&gTok&&Date.now()<gExp&&Date.now()-(S.canvasLast||0)>30*6e4)canvasImport(false);if(S.gcalOn&&gTok&&Date.now()<gExp&&gPending())gSync(false)}
function gCard(){const n=gPending();return `<section class="card wide"><h2>Google Calendar</h2>${S.gcalOn?`<p>Tests, due dates and to-dos with a due date go into your Google Calendar with phone reminders, using the "Remind me" setting on each one. ${n?`<b>${n} waiting to sync.</b>`:"Everything's synced."}</p><div class="row"><button class="go" data-act="gsync">Sync now</button><button data-act="goff">Stop syncing</button></div><p class="mute">New dates sync on their own for about an hour after you hit Sync now. After that, hit it again.</p>`:`<p>Send your tests, due dates and to-dos to your Google Calendar so your phone actually reminds you.</p><button class="red" data-act="gsync">Connect Google Calendar</button>`}<p class="mute" id="gErr" style="color:var(--red)"></p></section>`}

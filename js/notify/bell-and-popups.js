/* ---------- Notifications: new + moved Canvas items ----------
   e.newAt is set when a sync finds an item it has never seen (not on the first-ever sync). e.movedAt when Canvas changes a due date.
   e.ack = you've looked at it (tapped it, edited, ticked it, or "Mark all seen"). S.notifSeen = last time the bell was opened (clears the badge). */
const NEW_DAYS=5;
const evFresh=e=>e.src==="canvas"&&!e.ack&&!e.done&&Math.max(e.newAt||0,e.movedAt||0)>Date.now()-NEW_DAYS*864e5;
const freshList=()=>S.events.filter(evFresh).sort((a,b)=>Math.max(b.newAt||0,b.movedAt||0)-Math.max(a.newAt||0,a.movedAt||0));
const unseenN=()=>freshList().filter(e=>Math.max(e.newAt||0,e.movedAt||0)>(S.notifSeen||0)).length;
const newPill=e=>peek||!evFresh(e)?"":`<button class="newp${e.newAt&&e.newAt>=(e.movedAt||0)?"":" moved"}" data-act="ackEv" data-id="${esc(e.id)}" title="Mark as seen">${e.newAt&&e.newAt>=(e.movedAt||0)?"New":"Moved"}</button>`;
const agoTxt=ms=>{const m=Math.round((Date.now()-ms)/6e4);return m<1?"just now":m<60?m+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" d ago"};
function bellPaint(){const b=document.getElementById("bell");if(!b)return;b.hidden=!me;if(!me)return;const n=unseenN(),bn=document.getElementById("bellN");bn.textContent=n?String(n):"";b.classList.toggle("on",!!n);b.setAttribute("aria-label",n?n+" new notifications":"Notifications")}
function notifPanel(){const el=document.getElementById("notif");if(!el)return;if(!ui.notifOpen||!me){el.innerHTML="";return}
  const L=freshList(),osOn=osNotifyOn();
  el.innerHTML=`<div class="nscrim" data-act="notifClose"></div><aside class="npanel" role="dialog" aria-label="Notifications"><div class="row nhead"><h2 class="grow">What's new</h2>${L.length?`<button data-act="ackAll">Mark all seen</button>`:""}<button class="x" data-act="notifClose" aria-label="Close">✕</button></div>
  ${L.length?`<ul class="nlist">${L.map((e,i)=>{const s=subj(e.subjectId),mv=!(e.newAt&&e.newAt>=(e.movedAt||0)),n=daysUntil(e.date);return `<li style="--i:${i}"><button class="nitem" data-act="openEv" data-id="${esc(e.id)}"><i class="ndot${mv?" moved":""}"${s?` style="background:${esc(s.color)}"`:""}></i><span class="grow"><b>${esc(e.title)}</b><small>${esc(e.course||(s?s.name:""))}</small><small class="${n<=1?"soon":""}">${mv?`Moved from ${niceDate(e.movedFrom)} to <b>${niceDate(e.date)}</b>`:`Due ${niceDate(e.date)}${e.time?" "+esc(clock12(e.time)):""} · ${whenTxt(n)}`}</small></span><span class="nwhen">${mv?"Moved":"New"}<br>${agoTxt(Math.max(e.newAt||0,e.movedAt||0))}</span></button></li>`}).join("")}</ul>`
   :`<div class="nempty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg><p><b>You're all caught up.</b></p><p class="mute">New Canvas assignments and changed due dates show up here as soon as they sync${S.canvasLast?` (last checked ${agoTxt(S.canvasLast)})`:""}.</p></div>`}
  ${helperOk(S.canvasHelper)||S.canvasCal?"":`<p class="mute" style="padding:0 18px">Canvas isn't connected yet. <button class="linkb" data-act="notifGo" data-id="calendar">Connect it on the Calendar tab</button>.</p>`}
  <div class="nfoot"><label class="row" style="gap:10px;cursor:pointer"><input type="checkbox" data-act="osNotify"${osOn?" checked":""}${"Notification" in window?"":" disabled"}><span class="grow">Pop-up alerts on this device<br><span class="mute" style="font-size:12px">${"Notification" in window?(Notification.permission==="denied"?"Blocked in your browser settings for this site.":"Works while the app is open in a tab, even in the background."):"This browser can't show pop-ups."}</span></span></label></div></aside>`;
  const p=el.querySelector(".npanel");if(p&&!reduce)p.classList.add("in")}
const chatPop=()=>{try{return localStorage.getItem("duoTracker.osChat")!=="0"}catch(e){return true}};
const osNotifyOn=()=>{try{return "Notification" in window&&Notification.permission==="granted"&&localStorage.getItem("duoTracker.osNotify")==="1"}catch(e){return false}};
let swReg=null;try{if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").then(r=>swReg=r).catch(()=>{})}catch(e){}
function osNotify(title,body,tag){if(!osNotifyOn()||!document.hidden&&document.hasFocus())return;const o={body,tag:"duo-"+tag,icon:"icons/icon-192.png",badge:"icons/icon-192.png",renotify:true,vibrate:[80,40,80]};
  try{if(swReg&&swReg.showNotification)swReg.showNotification(title,o);else{const n=new Notification(title,o);n.onclick=()=>{focus();n.close()}}}catch(e){}}
/* Heads-up card on Today: due/overdue items, most urgent first, no repeats. */
const normT=x=>String(x||"").toLowerCase().replace(/[^a-z0-9]+/g,"");
function remindHTML(due,todoDue){
  const sname=(id,course)=>(id&&subj(id)?subj(id).name:"")||course||"";
  const items=[],seen=new Set();
  due.forEach(e=>{const sub=sname(e.subjectId,e.course),k=normT(e.title)+"|"+e.date+"|"+normT(sub);if(seen.has(k))return;seen.add(k);
    items.push({k:"e:"+e.id,nw:newPill(e),t:e.title,sub:[sub,e.type==="test"?"Test":e.type==="assignment"?"Assignment":"",e.time?"at "+e.time:""].filter(Boolean).join(" · "),n:daysUntil(e.date),tab:"calendar"})});
  const evT=S.events.filter(e=>!e.done).map(e=>({t:normT(e.title),d:e.date}));
  todoDue.forEach(x=>{const nt=normT(x.text);
    if(nt&&evT.some(e=>Math.abs(daysUntil(e.d)-daysUntil(x.due))<=1&&(e.t===nt||(nt.length>5&&(e.t.includes(nt)||nt.includes(e.t))))))return;
    items.push({k:"t:"+x.id,t:x.text,sub:["To-do",sname(x.subjectId)].filter(Boolean).join(" · "),n:daysUntil(x.due),tab:"todo"})});
  if(!items.length)return "";
  items.sort((a,b)=>a.n-b.n);
  const sig=items.map(i=>i.k).sort().join(","),hid=lsGet(".remHide",null);
  if(hid&&hid.d===today()&&hid.sig===sig)return "";
  const soft=gentle(),late=soft?0:items.filter(i=>i.n<0).length,nowN=items.filter(i=>i.n===0).length,cls=n=>soft?"":n<0?"late":n===0?"now":"";
  const when=n=>n<0?(soft?"Earlier":n===-1?"1 day late":(-n)+" days late"):n===0?"Today":n===1?"Tomorrow":"In "+n+" days";
  const SHOW=4,all=ui.remAll||items.length<=SHOW+1,list=all?items:items.slice(0,SHOW);
  const summ=[late?late+" overdue":"",nowN?nowN+" today":"",items.length-late-nowN?(items.length-late-nowN)+" coming up":""].filter(Boolean).join(" · ");
  return `<section class="card remind${late?" hot":""}"><div class="rh"><h2>${soft?"When you're ready":"Heads up"}</h2><span class="mute">${soft?"No rush today":summ}</span><button data-act="remHide" data-id="${esc(sig)}" title="Hide until something new comes up">Hide for today</button></div>
  <ul class="list">${list.map(i=>`<li><i class="rd ${cls(i.n)}"></i><a class="grow" href="#${i.tab}" data-tab="${i.tab}" style="color:inherit;text-decoration:none"><b>${esc(i.t)}</b>${i.nw||""}${i.sub?`<small>${esc(i.sub)}</small>`:""}</a><span class="when ${cls(i.n)}">${when(i.n)}</span></li>`).join("")}</ul>
  ${items.length>list.length?`<button class="more" data-act="remMore">Show ${items.length-list.length} more</button>`:all&&items.length>SHOW+1?`<button class="more" data-act="remMore">Show less</button>`:""}</section>`;
}

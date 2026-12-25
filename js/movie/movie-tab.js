/* ---------- one second a day: the Movie tab (the wall of days) and the row on Today ---------- */
IC.movie='<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7.5 5v14M16.5 5v14M3 9.7h4.5M3 14.3h4.5M16.5 9.7H21M16.5 14.3H21"/>';
const secYear=()=>ui.secYear||today().slice(0,4);
const secYears=()=>[...new Set([...secDays().map(d=>d.slice(0,4)),today().slice(0,4)])].sort();
/* from the first month with a clip to this month (or the year's last month with one), newest first */
function secMonths(y){const L=secDays(y),t=today(),out=[];const a=(L[0]||t).slice(0,7),b=y===t.slice(0,4)?t.slice(0,7):(L[L.length-1]||"").slice(0,7);
  for(let d=a+"-01";d.slice(0,7)<=b;d=addDays(d,32).slice(0,8)+"01")out.unshift(d.slice(0,7));return out}
function secTile(d){const t=today(),n=+d.slice(8),has=secHas(d),nm=esc(niceDate(d));if(d>t)return `<span class="sect off"><small>${n}</small></span>`;
  return `<button type="button" class="sect${has?" has":""}${d===t?" now":""}" data-act="secDay" data-id="${d}" aria-label="${nm}${has?", play this second":d===t?", film today's second":", add a second from your videos"}">${has?`<img src="${secThumb(d)}" alt="" decoding="async">`:""}<small>${n}</small></button>`}
function secMonth(m){const L=secDays(m),D=[];for(let d=m+"-01";d.startsWith(m);d=addDays(d,1))D.push(d);
  return `<section class="card wide secmonth"><div class="row"><h2 class="grow">${parseD(m+"-01").toLocaleDateString(undefined,{month:"long"})} <span class="mute">${L.length?secPl(L.length):"nothing yet"}</span></h2>${L.length?`<button type="button" data-act="secPlay" data-id="${m}">Play</button>`:""}</div><div class="secwall">${D.map(secTile).join("")}</div></section>`}
function secSafe(){const L=secDays(),up=Object.keys(SEC.m).filter(d=>!SEC.m[d].up),mb=secBytesOf(L)/1e6,full=/resource-exhausted/.test(SEC.err);
  if(full)return "Duo's free space for today is used up, so your newest clips are only on this device. It tries again by itself.";
  if(up.length)return SEC.busy||navigator.onLine===false?`Saving ${up.length} change${up.length>1?"s":""} to your account${navigator.onLine===false?" once you're online":""}…`:SEC.err?"Your newest clips are only on this device so far. Trying again soon.":"Saving to your account…";
  return `${mb<.1?"Under 0.1":mb.toFixed(1)} MB, saved in your account and on this device.`}
V.movie=()=>{const y=secYear(),L=secDays(y),t=today(),ys=secYears(),i=ys.indexOf(y),cur=y===t.slice(0,4),last=L[L.length-1];
  return `<section class="card wide sechero"><div class="secscreen${last?"":" none"}" id="secScreen"${last?` data-d="${last}"`:""}>${last?`<img src="${secThumb(last)}" alt="">`:icon("movie")}</div>
   <div class="sectext"><div class="row">${ys.length>1?`<button type="button" data-act="secYear" data-id="${ys[i-1]||""}" aria-label="Year before"${i>0?"":" disabled"}>‹</button>`:""}<h2 class="secyear">${y}</h2>${ys.length>1?`<button type="button" data-act="secYear" data-id="${ys[i+1]||""}" aria-label="Year after"${i<ys.length-1?"":" disabled"}>›</button>`:""}</div>
    <p>${L.length?`Your movie is <b>${secPl(L.length)}</b> long.`:"Film one second every day and watch your year as a movie."}</p>
    <div class="row">${cur&&!secHas(t)?`<button type="button" class="go" data-act="secFilm">Film today's second</button>`:""}${L.length?`<button type="button"${cur&&!secHas(t)?"":` class="go"`} data-act="secPlay" data-id="${y}">Play my movie</button>`:""}</div>
    ${L.length||SEC.err?`<p class="mute">${secSafe()}</p>`:""}<p class="mute">Missed a day? Tap it to add a second from a video on your phone. Your duo doesn't see any of this.</p></div></section>${secMonths(y).map(secMonth).join("")}`};
/* the newest second plays silently on the tab. One <video> is kept and moved back in after every redraw. */
const secVid=document.createElement("video");Object.assign(secVid,{muted:true,loop:true,playsInline:true});
async function secAlive(){const b=document.getElementById("secScreen"),d=b&&b.dataset.d;if(!d||reduce){secVid.pause();return}const k=d+SEC.m[d].t;
  if(secVid.dataset.k!==k){const buf=await secLocal(d);if(!buf||!b.isConnected)return;if(secVid.src)URL.revokeObjectURL(secVid.src);secVid.dataset.k=k;secVid.src=URL.createObjectURL(new Blob([buf],{type:SEC.m[d].mt}))}
  b.appendChild(secVid);secVid.play().catch(()=>{})}

/* Today: one row until today's second is filmed */
function secToday(){const t=today(),off=lsGet(".secNo","");if(peek||dgAsks("second")||secHas(t)||off===t||(off==="never"&&!secDays().length))return "";const n=secDays(t.slice(0,4)).length;
  return `<section class="card row sectoday">${icon("movie")}<span class="grow"><b>Film today's second</b><br><span class="mute">${n?`Your ${t.slice(0,4)} movie is ${secPl(n)} long.`:"One second a day turns into a movie of your year."}</span></span><button type="button" class="linkb" data-act="secNo">${n?"Not today":"No thanks"}</button><button type="button" class="go" data-act="secFilm">Film</button></section>`}

/* one day's clip */
async function secView(d){
  const el=mvOpen("view",niceDate(d),`<div class="mv-stage"><video playsinline></video><b class="mv-date">${esc(mvDate(d))}</b></div><div class="mv-bar"><p class="mv-msg" role="status"></p><div class="mv-ctl"><button type="button" data-mv="del">Delete</button><button type="button" data-mv="pick">Pick another</button>${d===today()?`<button type="button" data-mv="film">Film again</button>`:""}</div></div>`,{
    del:async()=>{if(!confirm("Delete your second from "+niceDate(d)+"? You can't undo this."))return;await secRemove(d);mvClose();render();toast("Deleted")},pick:()=>pkAsk(d),film:()=>camOpen()});
  if(!await secLocal(d))mvSay("Getting it from your account…");const buf=await secGet(d);if(MV.el!==el)return;if(!buf)return mvSay("Couldn't load this one. Check your connection and try again.");
  mvSay("");mvLoop(el.querySelector("video"),new Blob([buf],{type:SEC.m[d].mt}))}

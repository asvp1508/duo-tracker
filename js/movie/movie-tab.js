/* ---------- one second a day: the Movie tab (the wall of days) and the row on Today ---------- */
IC.movie='<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7.5 5v14M16.5 5v14M3 9.7h4.5M3 14.3h4.5M16.5 9.7H21M16.5 14.3H21"/>';
const scYear=()=>ui.scYear||today().slice(0,4);
const scYears=()=>[...new Set([...scDays().map(d=>d.slice(0,4)),today().slice(0,4)])].sort();
/* from the first month with a clip to this month (or the year's last month with one), newest first */
function scMonths(y){const L=scDays(y),t=today(),out=[];const a=(L[0]||t).slice(0,7),b=y===t.slice(0,4)?t.slice(0,7):(L[L.length-1]||"").slice(0,7);
  for(let d=a+"-01";d.slice(0,7)<=b;d=addDays(d,32).slice(0,8)+"01")out.unshift(d.slice(0,7));return out}
function scTile(d){const t=today(),n=+d.slice(8),has=scHas(d),nm=esc(niceDate(d));if(d>t)return `<span class="sct off"><small>${n}</small></span>`;
  return `<button type="button" class="sct${has?" has":""}${d===t?" now":""}" data-act="scDay" data-id="${d}" aria-label="${nm}${has?", play this second":d===t?", film today's second":", add a second from your videos"}">${has?`<img src="${scThumb(d)}" alt="" decoding="async">`:""}<small>${n}</small></button>`}
function scMonth(m){const L=scDays(m),D=[];for(let d=m+"-01";d.startsWith(m);d=addDays(d,1))D.push(d);
  return `<section class="card wide scmonth"><div class="row"><h2 class="grow">${parseD(m+"-01").toLocaleDateString(undefined,{month:"long"})} <span class="mute">${L.length?scPl(L.length):"nothing yet"}</span></h2>${L.length?`<button type="button" data-act="scPlay" data-id="${m}">Play</button>`:""}</div><div class="scwall">${D.map(scTile).join("")}</div></section>`}
function scSafe(){const L=scDays(),up=Object.keys(SC.m).filter(d=>!SC.m[d].up),mb=scBytesOf(L)/1e6,full=/resource-exhausted/.test(SC.err);
  if(full)return "Duo's free space for today is used up, so your newest clips are only on this device. It tries again by itself.";
  if(up.length)return SC.busy||navigator.onLine===false?`Saving ${up.length} change${up.length>1?"s":""} to your account${navigator.onLine===false?" once you're online":""}…`:SC.err?"Your newest clips are only on this device so far. Trying again soon.":"Saving to your account…";
  return `${mb<.1?"Under 0.1":mb.toFixed(1)} MB, saved in your account and on this device.`}
V.movie=()=>{const y=scYear(),L=scDays(y),t=today(),ys=scYears(),i=ys.indexOf(y),cur=y===t.slice(0,4),last=L[L.length-1];
  return `<section class="card wide schero"><div class="scscreen${last?"":" none"}" id="scScreen"${last?` data-d="${last}"`:""}>${last?`<img src="${scThumb(last)}" alt="">`:icon("movie")}</div>
   <div class="sctext"><div class="row">${ys.length>1?`<button type="button" data-act="scYear" data-id="${ys[i-1]||""}" aria-label="Year before"${i>0?"":" disabled"}>‹</button>`:""}<h2 class="scyear">${y}</h2>${ys.length>1?`<button type="button" data-act="scYear" data-id="${ys[i+1]||""}" aria-label="Year after"${i<ys.length-1?"":" disabled"}>›</button>`:""}</div>
    <p>${L.length?`Your movie is <b>${scPl(L.length)}</b> long.`:"Film one second every day and watch your year as a movie."}</p>
    <div class="row">${cur&&!scHas(t)?`<button type="button" class="go" data-act="scFilm">Film today's second</button>`:""}${L.length?`<button type="button"${cur&&!scHas(t)?"":` class="go"`} data-act="scPlay" data-id="${y}">Play my movie</button>`:""}</div>
    ${L.length||SC.err?`<p class="mute">${scSafe()}</p>`:""}<p class="mute">Missed a day? Tap it to add a second from a video on your phone. Your duo doesn't see any of this.</p></div></section>${scMonths(y).map(scMonth).join("")}`};
/* the newest second plays silently on the tab. One <video> is kept and moved back in after every redraw. */
const scVid=document.createElement("video");Object.assign(scVid,{muted:true,loop:true,playsInline:true});
async function scAlive(){const b=document.getElementById("scScreen"),d=b&&b.dataset.d;if(!d||reduce){scVid.pause();return}const k=d+SC.m[d].t;
  if(scVid.dataset.k!==k){const buf=await scLocal(d);if(!buf||!b.isConnected)return;if(scVid.src)URL.revokeObjectURL(scVid.src);scVid.dataset.k=k;scVid.src=URL.createObjectURL(new Blob([buf],{type:SC.m[d].mt}))}
  b.appendChild(scVid);scVid.play().catch(()=>{})}

/* Today: one row until today's second is filmed */
function scToday(){const t=today(),off=lsGet(".scNo","");if(peek||scHas(t)||off===t||(off==="never"&&!scDays().length))return "";const n=scDays(t.slice(0,4)).length;
  return `<section class="card row sctoday">${icon("movie")}<span class="grow"><b>Film today's second</b><br><span class="mute">${n?`Your ${t.slice(0,4)} movie is ${scPl(n)} long.`:"One second a day turns into a movie of your year."}</span></span><button type="button" class="linkb" data-act="scNo">${n?"Not today":"No thanks"}</button><button type="button" class="go" data-act="scFilm">Film</button></section>`}

/* one day's clip */
async function scView(d){
  const el=mvOpen("view",niceDate(d),`<div class="mv-stage"><video playsinline></video><b class="mv-date">${esc(mvDate(d))}</b></div><div class="mv-bar"><p class="mv-msg" role="status"></p><div class="mv-ctl"><button type="button" data-mv="del">Delete</button><button type="button" data-mv="pick">Pick another</button>${d===today()?`<button type="button" data-mv="film">Film again</button>`:""}</div></div>`,{
    del:async()=>{if(!confirm("Delete your second from "+niceDate(d)+"? You can't undo this."))return;await scRemove(d);mvClose();render();toast("Deleted")},pick:()=>pkAsk(d),film:()=>camOpen()});
  if(!await scLocal(d))mvSay("Getting it from your account…");const buf=await scGet(d);if(MV.el!==el)return;if(!buf)return mvSay("Couldn't load this one. Check your connection and try again.");
  mvSay("");mvLoop(el.querySelector("video"),new Blob([buf],{type:SC.m[d].mt}))}

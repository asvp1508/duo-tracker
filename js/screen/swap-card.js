/* ---------- screen time swap: the card on Goals and the question on Today (Dec 24) ---------- */
/* the day being logged: the one you tapped, else yesterday, else the latest day still missing */
let scSel="",scNewG="";/* scNewG: goal picked in the form but not saved yet, so a redraw keeps it */
const scDay=()=>{if(scCanLog(scSel))return scSel;const L=scOf(S).log,y=scYest();return L[y]?scDays().reverse().find(d=>!L[d])||y:y};
const scNum=(n,v,max,t)=>`<label>${t}<input type="number" inputmode="numeric" name="${n}" min="0" max="${max}" step="1" value="${v}" placeholder="0"></label>`;
const scTime=(m,maxH)=>`<div class="schm">${scNum("h",m===""?"":Math.floor(m/60),maxH,"Hours")}${scNum("m",m===""?"":m%60,59,"Minutes")}</div>`;
function scSetForm(s){const gs=S.goals,cur=scNewG==="new"?null:scGoal(scNewG)||scGoal(s.g),nw=scNewG==="new"||!gs.length;
  return `<form class="scset" data-form="scSet" autocomplete="off"><p><b>Most you want to scroll in a day</b></p>${scTime(s.limit||90,23)}
   <label>Saved time goes toward<select name="g">${gs.map(g=>`<option value="${esc(g.id)}"${cur===g?" selected":""}>${esc(g.title)}</option>`).join("")}<option value="new"${nw?" selected":""}>A new goal</option></select></label>
   <div class="scnew"><label>What would you do with the time?<input name="title" maxlength="80" placeholder="e.g. Learn guitar"></label><label>Hours to reach<input type="number" inputmode="decimal" name="hrs" min="1" step="any" value="20"></label></div>
   <button class="go">${s.limit?"Save":"Start swapping"}</button></form>`}
/* seven finished days: bar height = time scrolled, line = the limit; tap one to log or fix it */
function scWeek(s,sel){const D=scDays(),mx=Math.max(s.limit*1.5,...D.map(d=>s.log[d]?s.log[d].m:0),1);
  return `<div class="scweek" style="--lim:${s.limit/mx}">${D.map(d=>{const e=s.log[d],over=e&&e.m>e.l,t=niceDate(d)+": "+(e?scDur(e.m)+(over?", over":", under"):"not logged");
    return `<button type="button" data-act="scDay" data-id="${d}" class="${d===sel?"on":""}" aria-pressed="${d===sel}" aria-label="${esc(t)}" title="${esc(t)}"><span class="scbar">${e?`<i class="${over?"over":""}" style="height:${Math.max(3,e.m/mx*100)}%"></i>`:""}</span><span>${parseD(d).toLocaleDateString(undefined,{weekday:"short"})}</span><small>${e?scDur(e.m):"–"}</small></button>`}).join("")}</div>`}
function scShot(d){const x=SC_&&SC_.d===d?SC_:null,no=`<button type="button" data-act="scCancel">Cancel</button>`,pick=(t,c)=>`<button type="button" class="${c||""}" data-act="scPick">${t}</button>`;
  if(!x)return pick("📷 Fill in from a screenshot","scpick")+`<p class="mute">Works with iPhone Screen Time and Android Digital Wellbeing. The picture goes to Google's AI to be read with your Coach key. Duo doesn't save it.</p>`;
  if(x.st==="busy")return `<div class="row" role="status"><b class="grow">Reading your picture…</b>${no}</div>`;
  if(x.st==="nokey")return `<p>Reading pictures uses the same free Google key as your Coach. Connect it once in the Coach tab, or just type the time.</p><div class="row"><button type="button" data-tab="coach">Open Coach</button>${no}</div>`;
  if(x.st==="err")return `<p role="alert">${esc(x.err)}</p><div class="row">${x.pics?`<button type="button" data-act="scRetry">Try again</button>`:""}${pick("Pick another")}${no}</div>`;
  return `${x.range?`<p class="scwarn">This looks like a whole week or an average, not one day. Check the time before you save.</p>`:""}
   ${x.apps.length?`<p><b>Tick what counts as scrolling</b>${x.label?` <span class="mute">The picture says "${esc(x.label)}".</span>`:""}</p><div class="scapps">${x.apps.map((a,i)=>`<label><input type="checkbox" data-act="scApp" data-id="${i}"${a.on?" checked":""}><span class="grow">${esc(a.n)}</span><span class="num">${scDur(a.m)}</span></label>`).join("")}</div>`:`<p class="mute">Only the total was in the picture, so this is all your screen time.</p>`}<div class="row">${pick("Pick another")}${no}</div>`}
function scLogForm(s,d){const e=s.log[d],x=SC_&&SC_.d===d&&SC_.st==="ok"?SC_:null;
  return `<form class="sclog" data-form="scLog" autocomplete="off"><input type="hidden" name="d" value="${d}"><p><b>How long did you scroll on ${niceDate(d)}?</b></p>${scShot(d)}${scTime(x?scShotMin(x):e?e.m:"",24)}
   <div class="row"><button class="go grow">${e?"Update":"Save"}</button>${e?`<button type="button" data-act="scClear" data-id="${d}">Clear day</button>`:""}</div>
   <p class="mute">Find it in your phone's settings under Digital Wellbeing (Android) or Screen Time (iPhone). Today can be logged once it's over.</p></form>`}
function scCard(){const s=scOf(S);
  if(!s.limit)return peek?"":`<section class="card wide sccard"><h2>Screen time swap</h2><p class="mute">Set a scrolling limit. Every minute you stay under it goes toward a goal you pick.</p>${scSetForm(s)}</section>`;
  const D=scDays(),n=D.filter(d=>s.log[d]),ok=n.filter(d=>s.log[d].m<=s.log[d].l).length,g=scGoal(s.g),tot=g?scFor(S,g.id):0,sel=peek?"":scDay();
  return `<section class="card wide sccard"><h2>Screen time swap</h2>
   <p class="big">${scDur(scSum(S,D))}</p><p class="mute">saved in the last 7 days. ${n.length?`Under the ${scDur(s.limit)} limit on ${ok} of ${n.length} logged day${n.length===1?"":"s"}.`:`The limit is ${scDur(s.limit)} a day.`}</p>
   ${g?`<div class="scgoal"><div class="row"><b class="grow">${esc(g.title)}</b><span class="num">${+g.cur} / ${+g.target} ${esc(g.unit)}</span></div><div class="bar"><i style="width:${goalPct(g)}%"></i></div><p class="mute">${tot?scDur(tot)+(scUnit(g)?" of this came from scrolling less.":" freed up for this so far."):"Your first saved minutes will land here."}</p></div>`:peek?"":`<p class="scwarn">The goal you were saving for is gone. Pick another one below.</p>`}
   ${scWeek(s,sel)}${peek?"":scLogForm(s,sel)+`<details${g?"":" open"}><summary>Change limit or goal</summary>${scSetForm(s)}<button type="button" class="linkb" data-act="scOff">Turn off screen time swap</button></details>`}</section>`}
/* Today: asks about yesterday until you answer or skip; never on a gentle or break day */
function scToday(){const s=scOf(S),y=scYest();if(peek||!s.limit||s.log[y]||gentle()||lsGet(".scNo","")===y)return "";const g=scGoal(s.g);
  return `<section class="card wide sctoday"><form data-form="scLog" autocomplete="off"><input type="hidden" name="d" value="${y}"><p><b>How long did you scroll yesterday?</b><br><span class="mute">Anything under ${scDur(s.limit)} goes toward ${g?esc(g.title):"your goal"}.</span></p>${scTime("",24)}<div class="row"><button class="go">Save</button><button type="button" data-act="scOpen">Use a screenshot</button><button type="button" class="linkb" data-act="scSkip">Skip</button></div></form></section>`}

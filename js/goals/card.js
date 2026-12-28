/* ---------- goals: one goal ----------
   Closed: how far you are, whether that's on track, and the one thing you can do about it. Open: steps, history, edit, pin, delete. */
const golWhenTxt=g=>g.every?"Every "+g.every:g.due?"By "+niceDate(g.due):"";
function golBar(g,p){const w=goalPct(g);return `<div class="gl-bar ${p.k}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${w}" aria-label="${esc(g.title)}"><i style="width:${w}%"></i>${p.at>0&&p.at<100&&p.k!=="done"?`<s style="left:${p.at}%" title="Where you'd be today on an even pace"></s>`:""}</div>`}
/* the button or box that moves it forward */
function golDo(g,open){if(peek)return "";const s=golSrc(g);
  if(g.kind==="steps")return "";
  if(!s)return golOver(g)?"":golLogRow(g,open);
  if(golHit(g))return "";
  const name=(TABS.find(t=>t[0]===s.tab)||[])[1]||"",on=g.src==="study"&&!S.timer&&!S.paused&&S.subjects.length;
  return `<div class="row gl-do"><span class="mute grow">Counts by itself from ${esc(name)}</span>${on?`<button class="go" data-act="golStudy" data-id="${esc(g.id)}">Start studying</button>`:`<button data-tab="${s.tab}">Open ${esc(name)}</button>`}</div>`}
function golCard(g){const p=golPace(g,S),open=ui.golOpen===g.id,id=esc(g.id);
  return `<article class="card gl-card ${p.k}${open?" open":""}" data-goal="${id}">
   <button class="gl-top" data-act="golOpen" data-id="${id}" aria-expanded="${open}"><span class="grow"><b>${g.pin?"📌 ":""}${esc(g.title)}</b><small>${esc([golWhenTxt(g),golSrcName(g,S)].filter(Boolean).join(" · "))}</small></span><span class="gl-chip ${p.k}">${p.chip}</span>${icon("lygo")}</button>
   <div class="gl-nums"><span>${esc(golOf(g))}</span><b class="num">${goalPct(g)}%</b></div>${golBar(g,p)}
   <p class="gl-sayit">${esc(p.say)}</p>
   ${open&&g.why?`<p class="gl-why">“${esc(g.why)}”</p>`:""}
   ${open?"":golStepsHTML(g)}${golDo(g,open)}${open?golMore(g):""}</article>`}
function golMore(g){const id=esc(g.id);
  return `<div class="gl-more">${golStepsHTML(g,true)}${golHistory(g,S)}${golManual(g)?golLogList(g):""}
   ${peek?"":`<div class="row gl-acts"><button data-act="golEdit" data-id="${id}">Edit</button><button class="pinb${g.pin?" on":""}" data-act="goalPin" data-id="${id}" aria-pressed="${!!g.pin}">${g.pin?"Unpin":"Pin to every page"}</button><button data-act="delGoal" data-id="${id}">Delete</button></div>`}</div>`}
/* reached goals: a short row you can still open */
function golDoneRow(g){const open=ui.golOpen===g.id;return open?golCard(g):`<button class="gl-donerow" data-act="golOpen" data-id="${esc(g.id)}" aria-expanded="false"><i>✓</i><span class="grow"><b>${esc(g.title)}</b><small>${esc(golOf(g))}${g.doneOn?" · "+niceDate(g.doneOn):""}</small></span>${icon("lygo")}</button>`}

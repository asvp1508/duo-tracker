/* ---------- The year in one line: the card on Reflect and the one on Today ---------- */
const YL_ASK="What do you want to remember about this day?";
const ylPl=n=>n+" line"+(n===1?"":"s");
const ylLong=d=>parseD(d).toLocaleDateString(undefined,{weekday:"long",month:"long",day:"numeric"});
/* what's typed but not saved yet, so a redraw of Reflect never drops it */
const ylVal=d=>ui.ylDraft&&ui.ylDraft.d===d?ui.ylDraft.x:(YL.e[d]||{}).x||"";
const ylForm=(d,label)=>`<form class="ylform" data-form="yline" autocomplete="off"><input type="hidden" name="d" value="${d}">
  <textarea name="x" rows="2" maxlength="${YL_MAX}" data-yl="${d}" aria-label="${esc(label)}" placeholder="${YL_ASK}" enterkeyhint="done">${esc(ylVal(d))}</textarea><button class="go">${ylHas(d)?"Update":"Save"}</button></form>`;

/* Reflect */
function ylMonths(y){const L=ylLines(y);return `<div class="ylmonths" aria-hidden="true">${[...Array(12)].map((_,i)=>{const m=y+"-"+pad(i+1),n=L.filter(l=>l.d.startsWith(m)).length,of=new Date(y,i+1,0).getDate();
  return `<span><i><b style="height:${Math.round(n/of*100)}%"></b></i>${new Date(y,i,1).toLocaleDateString(undefined,{month:"narrow"})}</span>`}).join("")}</div>`}
function ylIntro(y,n){const t=today();
  if(ylDone(y))return `Your ${y} book is finished, with ${ylPl(n)} in it.`;
  if(t<y+"-01-01")return `One sentence a day. Your ${y} book starts January 1, and anything you write before then goes in the front as “Before it began”.`;
  return `One sentence a day. On December 31 they become your ${y} book.${n?` ${ylPl(n)} so far.`:""}`}
function ylCard(){
  const t=today(),d=ui.ylDay&&ui.ylDay<=t&&ui.ylDay>=YL_START?ui.ylDay:t,y=ylYear(t),n=ylLines(y).length,old=ylBooks().filter(b=>b!==y);
  return `<section class="card wide ylcard"><button type="button" class="yl-book" data-act="ybOpen" data-id="${y}" aria-label="Open your ${y} book">${ybCover(y)}</button>
   <div class="yl-main"><h2>The year in one line</h2><p class="mute yl-intro">${ylIntro(y,n)}</p>
   <div class="row yl-day"><b class="grow">${d===t?"Today":esc(niceDate(d))}</b><button data-act="ylStep" data-id="${addDays(d,-1)}" aria-label="Day before"${d<=YL_START?" disabled":""}>‹</button><input type="date" data-ylday value="${d}" min="${YL_START}" max="${t}" aria-label="Pick a day"><button data-act="ylStep" data-id="${addDays(d,1)}" aria-label="Day after"${d>=t?" disabled":""}>›</button></div>
   ${ylForm(d,"Your line for "+ylLong(d))}
   <div class="row"><span class="mute grow" id="ylMark" role="status">${ylMsg()}</span>${ylHas(d)?`<button class="x" data-act="ylDel" data-id="${d}" style="width:auto">Remove line</button>`:""}</div>
   ${t>=y+"-01-01"?ylMonths(y):""}
   <div class="row yl-go"><button data-act="ybOpen" data-id="${y}">Open the book</button>${old.map(b=>`<button data-act="ybOpen" data-id="${b}">Open ${b}</button>`).join("")}</div></div></section>`}

/* Today: once in the evening until tonight's line is in, and in the morning if last night's was missed.
   Before your first line it introduces itself at any hour; closing that one keeps it off Today for good. */
function ylAsk(){const t=today(),h=new Date().getHours(),any=Object.keys(YL.e).filter(ylHas).sort(),off=lsGet(".ylNo","");
  if(!any.length)return off?"":t;
  if(any[any.length-1]<addDays(t,-14))return "";
  const y=addDays(t,-1),d=h>=18||h<dayStartH()?t:h<12&&any[0]<y?y:"";
  return d&&!ylHas(d)&&off!==d?d:""}
function ylToday(){
  const t=today(),done=ylBooks().find(ylDone);
  if(done&&daysUntil(done+"-12-31")>-15&&lsGet(".ybSeen",0)<done)return `<section class="card wide ylnow ylfin"><span class="yl-book">${ybCover(done)}</span><div class="yl-main"><h2>Your ${done} book is finished</h2><p class="mute">${ylPl(ylLines(done).length)}, all in your words.</p><button class="go" data-act="ybOpen" data-id="${done}">Open it</button></div></section>`;
  const d=ylAsk();if(!d||(d===t&&!d.endsWith("-12-31")&&dgAsks("line")))return "";
  const first=!Object.keys(YL.e).some(ylHas),last=d.endsWith("-12-31")&&d.slice(0,4)>="2027",h=last?"The last line of "+d.slice(0,4):d===t?"Today in one line":"Yesterday in one line";
  return `<section class="card wide ylnow"><div class="row"><h2 class="grow">${h}</h2><button class="x" data-act="ylNo" data-id="${d}" aria-label="${first?"Hide this":"Skip this one"}">✕</button></div>
   ${first?`<p class="mute">Write one sentence a day and they become your ${ylYear(t)} book on December 31. Only you can see it.</p>`:last?`<p class="mute">Your book is finished once this one is in.</p>`:""}${ylForm(d,h)}</section>`}

V.reflect=()=>{
  const t=today();if(!rfDay||rfDay>t)rfDay=t;
  const x=rfHas(RF.e[rfDay])?RF.e[rfDay]:{},bud=buddyIds().map(firstName).filter(Boolean).join(" or ")||"your duo";
  const list=Object.values(RF.e).filter(rfHas).sort((a,b)=>a.date<b.date?1:-1);
  const wk=[...Array(14)].map((_,i)=>addDays(t,i-13)),n7=wk.slice(7).filter(d=>rfHas(RF.e[d])).length;
  const emo=e=>e&&e.mood&&MOODS[+e.mood-1]?MOODS[+e.mood-1][1]:"";
  const snip=e=>{const s=[e.went,e.change,e.text].map(v=>String(v||"").trim()).find(Boolean)||"";return s.length>90?s.slice(0,90)+"…":s};
  const ta=(f,q,ph,rows)=>`<label class="rq">${q}<textarea data-f="${f}" data-rf="${f}" rows="${rows}" maxlength="5000" placeholder="${ph}">${esc(x[f]||"")}</textarea></label>`;
  return `${rkCard()}${rfStrayCard()}<section class="card wide refl" data-item="refl"><div class="row"><h2 class="grow" style="margin:0">${rfDay===t?"Today":esc(niceDate(rfDay))}</h2><button data-act="rfDay" data-id="-1" aria-label="Day before">‹</button><input type="date" data-rf="day" value="${rfDay}" max="${t}" aria-label="Pick a day"><button data-act="rfDay" data-id="1" aria-label="Day after"${rfDay>=t?" disabled":""}>›</button></div>
  <p class="mute lock">🔒 Just for you. This never shows in Duo, and ${esc(bud)} can't open it. While you're on this page ${esc(bud)} only sees that you're reflecting, never what you write. Entries are encrypted on this device with your passcode before they're saved, so nobody else can read them, not even whoever runs the app's Firebase. A longer passcode with letters makes that stronger.</p>
  <span class="rq">How are you feeling?</span><div class="moods" role="group" aria-label="Mood">${MOODS.map(([v,e,l])=>`<button type="button" data-act="rfMood" data-id="${v}" aria-pressed="${x.mood===v}" class="${x.mood===v?"on":""}"><span aria-hidden="true">${e}</span>${l}</button>`).join("")}</div>
  ${ta("went","How did the day go?","What happened, what felt good, what didn't",3)}
  ${ta("change","One thing to do differently tomorrow","Keep it small",2)}
  ${ta("text","Anything else on your mind","Write freely",6)}
  <div class="row" style="margin-top:10px"><span class="mute grow" id="rfMark">${esc(rfMsg())}</span>${rfHas(x)?`<button class="x" data-act="rfDel" style="width:auto">Delete entry</button>`:""}</div></section>
  <section class="card"><h2>Last two weeks</h2><div class="mdots">${wk.map(d=>`<button data-act="rfOpen" data-id="${d}" class="${d===rfDay?"sel":""}" aria-label="${esc(niceDate(d))}">${emo(RF.e[d])||(rfHas(RF.e[d])?"✎":"<span class='mute'>·</span>")}<small>${parseD(d).toLocaleDateString(undefined,{weekday:"narrow"})}</small></button>`).join("")}</div><p class="mute">You reflected on ${n7} of the last 7 days.</p></section>
  <section class="card"><h2>Past entries</h2><ul class="list">${list.slice(0,ui.rfAll?1e4:10).map(e=>`<li><button class="rfrow" data-act="rfOpen" data-id="${e.date}"><b>${emo(e)?emo(e)+" ":""}${esc(niceDate(e.date))}</b><br><span class="mute">${esc(snip(e))||"Mood only"}</span></button></li>`).join("")||`<li class="mute">Nothing yet. Your entries show up here.</li>`}</ul>${list.length>10&&!ui.rfAll?`<button data-act="rfAll" style="margin-top:8px">Show all ${list.length}</button>`:""}</section>`;
};

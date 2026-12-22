function kqTraitCard(){const K=kqOf(S),t=today(),sn=kqSeason(),b=kqBud(),B=kqBK(),bn=b?esc(firstName(b)):"",lens=kqLens();
  if(ui.kqView!=null&&KQ_TR[ui.kqView]){const tr=KQ_TR[ui.kqView],fut=ui.kqView+1>sn.day;
    return `<section class="card wide kqtr browse"><div class="kqtrgrid">${kqTraitLeft(tr,ui.kqView+1,true)}<div class="kqsit"><div class="row" style="justify-content:space-between;align-items:baseline"><span class="kqk">${fut?`All 6 situations · ${esc(lens.who)}'s view opens on day ${ui.kqView+1}`:`All 6 situations · tap one to see ${esc(lens.who)}'s view`}</span><button class="ghost" data-act="kqViewX">Back to today</button></div>
     ${tr.sits.map((s,i)=>fut?`<p class="kqbr kqbrf">${esc(s[0])}</p>`:`<details class="kqbr"><summary>${esc(s[0])}</summary><ul>${s[1].map((o,j)=>`<li class="${j===kqLean(tr,i)?"lean":""}">${esc(o)}${j===kqLean(tr,i)?` <span class="kqtag kq-ok">${esc(lens.who)}'s lean</span>`:""}</li>`).join("")}</ul><p>${esc(kqView(tr,i))}</p></details>`).join("")}
     <p class="mute kqfine">${fut?"Options and views stay hidden until that day, so your first answer is honest.":"Looking back only. Situations score on their own day."}</p></div></div></section>`}
  const tr=kqTrOf(sn.day),q=K.tr[t],a=q&&q.t===tr.id?q.a||{}:{},seq=[...Array(6)].map((_,k)=>(kqSitStart(sn)+k)%6),done=seq.filter(i=>a[i]!=null);
  const cur=ui.kqSit&&ui.kqSit.d===t&&ui.kqSit.tr===tr.id?ui.kqSit.i:done.length?done[done.length-1]:seq[0],S0=tr.sits[cur],picked=a[cur],ans=picked!=null,lean=kqLean(tr,cur),ord=kqOrder(tr.id+cur+sn.num),pos=seq.indexOf(cur)+1,more=seq.some(i=>a[i]==null);
  const bq=B&&B.tr[t]&&B.tr[t].t===tr.id?(B.tr[t].a||{})[cur]:undefined;
  return `<section class="card wide kqtr"><div class="kqtrgrid">${kqTraitLeft(tr,sn.day)}
   <div class="kqsit"><div class="kqsithd"><span class="kqk">Situation ${pos} of 6</span><span class="mute">${Math.min(3,done.length)} of 3 scored today</span></div>
    <p class="kqsq">${esc(S0[0])}</p><span class="kql">${ans?"You said":"What would you honestly do?"}</span>
    <div class="kqopts" role="group" aria-label="Your answer">${ord.map(o=>`<button type="button" class="kqopt${picked===o?" on":""}${ans&&o===lean?" lean":""}" data-act="kqPick" data-id="${t}|${cur}|${o}"${ans?" disabled":""}>${esc(S0[1][o])}${ans&&o===lean?`<small>${esc(lens.who)}'s lean</small>`:""}${ans&&b&&bq===o?`<small class="bud">${bn}</small>`:""}</button>`).join("")}</div>
    ${ans?`<div class="kqview kqin"><span class="kqk">How ${esc(lens.who)} sees it</span><p>${esc(kqView(tr,cur))}</p>
      ${b?`<p class="mute kqbq">${bq!=null?`${bn} picked “${esc(S0[1][bq])}”. Worth talking about?`:`${bn} hasn't answered this one yet. Their pick shows up here once they do.`}</p>`:""}
      <div class="row">${more?`<button class="go" data-act="kqMoreSit">Another situation${done.length<3?" · +5":""}</button>`:`<span class="mute">That's all 6 for ${esc(tr.n.toLowerCase())}. Now go live it.</span>`}</div></div>`
    :`<p class="mute kqfine">Every answer scores the same, +5 (up to 3 a day). Pick what you'd really do, not the “right” one. That's the whole point.</p>`}</div></div></section>`}
/* the season as 18 traits: past days show who reported and who lived it; tap any to preview */
function kqPath(){const K=kqOf(S),t=today(),sn=kqSeason(),b=kqBud(),B=kqBK(),bn=b?esc(firstName(b)):"";
  const m=x=>x?x.t===1?"lv":"on":"";
  return `<section class="card wide kqpathc"><div class="row" style="justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px"><h2 style="margin:0">Season ${sn.num} · the 18 days</h2><span class="kqlg mute"><span><i class="lv"></i>lived it</span><span><i class="on"></i>reported</span>${b?`<span>top: you · bottom: ${bn}</span>`:""}</span></div>
  <div class="kqpath">${KQ_TR.map((tr,i)=>{const d=addDays(sn.start,i),x=K.n[d],o=B&&B.n[d],st=d===t?"now":d>t?"fut":"past";return `<button type="button" class="kqpd ${st}${ui.kqView===i?" sel":""}" data-act="kqViewTr" data-id="${i}" title="${esc(niceDate(d))}"><small>${i+1}</small><b>${esc(tr.n)}</b><span class="kqpm"><i class="${m(x)}"></i>${b?`<i class="${m(o)}"></i>`:""}</span></button>`}).join("")}</div></section>`}

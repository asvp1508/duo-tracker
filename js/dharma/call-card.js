/* the call-your-shot card: make today's call before noon or tomorrow's the evening before, then watch it settle against your logs */
function kqCallCard(mode){const K=kqOf(S),t=today(),h=new Date().getHours(),early=h>=dayStartH()&&h<12,tm=addDays(t,1),y=addDays(t,-1),c=K.call[t],cT=K.call[tm],yc=K.call[y];
  const formFor=d=>{const trd=kqTrOn(d,K),ks=kqCkFor(trd),cur=K.call[d],k=ui.kqCk&&ui.kqCk.d===d?ui.kqCk.k:cur?cur.k:ks[0],val=cur&&cur.k===k?esc(cur.v):"",usual=kqUsual(S,k,"");
    const inp=k==="study"?`<input name="v" type="number" min="5" max="900" step="5" required value="${val}" aria-label="Minutes of study" placeholder="min"><span class="mute">min</span>${S.subjects.length?`<select name="sub" aria-label="Subject"><option value="">any subject</option>${S.subjects.map(x=>`<option value="${esc(x.id)}"${cur&&cur.sub===x.id?" selected":""}>${esc(x.name)}</option>`).join("")}</select>`:""}`
      :k==="bed"?`<input name="v" type="time" required value="${val}" aria-label="In bed by">`
      :k==="todo"?`<input name="v" type="number" min="1" max="30" required value="${val}" aria-label="To-dos finished"><span class="mute">to-dos</span>`
      :k==="gym"?`<input type="hidden" name="v" value="1"><span class="mute">I'll log a workout ${d===t?"today":"tomorrow"}.</span>`
      :`<input name="v" type="text" maxlength="100" required value="${val}" placeholder="e.g. I won't snap at anyone at home" aria-label="Your word">`;
    return `<form class="kqcall2" data-form="kqCallF" autocomplete="off"><input type="hidden" name="d" value="${d}"><input type="hidden" name="k" value="${k}">
     <div><span class="kqk">${d===t?"Call your shot · today":"Call tomorrow's shot"} · ${esc(trd.n)}</span><p class="mute" style="margin:2px 0 0">Call what you'll really do, not what sounds good. Being right about yourself is what scores.</p></div>
     <div class="kqcks" role="radiogroup" aria-label="What you're calling">${ks.map(x=>`<button type="button" role="radio" aria-checked="${x===k}" class="${x===k?"on":""}" data-act="kqCk" data-id="${d}|${x}">${KQ_CK[x][0]}</button>`).join("")}</div>
     <div class="kqcallv">${inp}<button class="go">Call it</button>${cur?`<button type="button" class="ghost" data-act="kqCallX">Cancel</button>`:""}</div>
     <small class="mute">${esc(KQ_CK[k][1])}${k==="word"?`, so it's +5 whichever way you answer ${d===t?"tonight":"tomorrow night"}`:""}${usual?`. You're ${esc(usual)}`:""}.</small></form>`};
  const show=(d,lbl)=>{const cc=K.call[d],r=kqCallRes(S,d),R0=KQ_RES[r.st],canEdit=(d===t&&early)||d>t;
    const prog=r.st==="live"&&(cc.k==="study"||cc.k==="todo")?`<div class="kqbar2"><i style="width:${Math.min(100,Math.round(r.a/(+cc.v||1)*100))}%"></i></div><small class="mute">So far: ${r.a}${cc.k==="study"?" min":""} of ${esc(cc.v)}. Settles when the day ends.</small>`:"";
    const ask=r.st==="open"&&(d<t||h>=18);
    return `<div class="kqcall2"><span class="kqk">${lbl}</span><div class="row" style="gap:10px;align-items:baseline"><span class="kqshot grow">${esc(kqCallTxt(cc))}</span>${canEdit?`<button class="ghost" data-act="kqCallE" data-id="${d}">Change</button>`:""}</div>
     ${prog}${["hit","over","short","word","wait"].includes(r.st)?`<div class="kqres ${r.st}"><b class="pts">${r.st==="wait"?"…":"+"+r.pts}</b><span class="grow"><b>${R0[0]}</b>${r.a!=null?` · you logged ${cc.k==="gym"?r.a+" set"+(r.a===1?"":"s"):esc(String(r.a))+(cc.k==="study"?" min":"")}`:""}<br><span class="mute">${R0[1]}</span></span></div>`:""}
     ${r.st==="open"?ask?`<b>${R0[0]}</b><div class="row kqh"><button class="go" data-act="kqKept" data-id="${d}|1">Kept it · +5</button><button class="go" data-act="kqKept" data-id="${d}|0">Didn't · +5</button></div>`:`<small class="mute">The app can't see this one. Tonight you just say if you kept it. Either answer is +5.</small>`:""}
     ${r.st==="live"&&cc.k==="bed"?`<small class="mute">Settles tomorrow morning, once you log your sleep.</small>`:""}${r.st==="live"&&cc.k==="gym"?`<small class="mute">Settles the moment you log a set or workout.</small>`:""}</div>`};
  const parts=[],E=ui.kqCallE;
  if(E&&((E===t&&early)||E===tm))parts.push(formFor(E));
  else if(mode==="tab"){if(yc)parts.push(show(y,"Yesterday's call"));
    if(c)parts.push(show(t,"Today's call"));else if(early)parts.push(formFor(t));else parts.push(`<p class="mute" style="margin:0">No call today. Calls close at noon so they mean something. You can call tomorrow's now.</p>`);
    if(!early)parts.push(cT?show(tm,"Tomorrow's call"):formFor(tm))}
  else{if(yc){const r=kqCallRes(S,y);if(r.st==="open"||r.st==="wait"||h<12)parts.push(show(y,"Yesterday's call"))}
    if(!c&&early)parts.push(formFor(t));else if(c&&kqCallRes(S,t).st==="open"&&h>=18)parts.push(show(t,"Today's call"));
    if(!early&&!cT&&(h>=20||h<dayStartH()))parts.push(formFor(tm))}
  if(!parts.length)return "";
  return `<section class="card wide kqcallc${mode==="today"?" kqtodaycall":""}">${parts.join('<hr style="border:0;border-top:1px solid var(--line);margin:12px 0">')}</section>`}

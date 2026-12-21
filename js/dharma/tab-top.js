/* Dharma tab: everything the cards below share, worked out once per render */
function kqCtx(){const K=kqOf(S),t=today(),w=kqWeekOf(t),dw=kqDow(t),W=kqW(K,w),b=kqBud(),BX=b?buddies[b]:null,B=BX?kqOf(BX):null,bn=b?esc(firstName(b)):"",sn=kqSeason(),ph=kqPhase(sn.day),H=kqHorses(),WK=kqIsWk(t),WI=kqWI(K,w);
  const pts=kqPts(K,w,B),lastPts=kqPts(K,addDays(w,-7),B,kqDiff(w,t)+1),streak=kqStreak(K),rule=kqRule(K,w,B),rn=kqReinsOf(K,w),reins=rn.t,nxt=addDays(w,7);
  const pz=K.pause,pzLeft=pz?Math.max(0,KQ_PAUSE-(Date.now()-pz.start)):0,bet=K.bet[t];
  const lastW=addDays(w,-7),showDeb=dw===0||dw===6||((dw===1||dw===2)&&kqStarted(K)&&!(kqW(K,lastW).deb||{}).f&&(kqW(K,lastW).area||Object.keys(K.n).some(d=>kqWeekOf(d)===lastW))),dbw=dw===0||dw===6?w:lastW;
  const calls=kqOpenCalls(),wild=KQ_H.map(([k,l])=>({k,l,...H[k]})).filter(h=>h.st==="wild");
  return {K,t,w,dw,W,b,BX,B,bn,sn,ph,H,WK,WI,pts,lastPts,streak,rule,rn,reins,nxt,pz,pzLeft,bet,lastW,showDeb,dbw,calls,wild}}
/* Dharma tab: The hero card: trait or season, score, chariot, steps */
function kqDhHero(c){const{K,t,w,dw,W,b,BX,B,bn,sn,ph,H,WK,WI,pts,lastPts,streak,rule,rn,reins,nxt,pz,pzLeft,bet,lastW,showDeb,dbw,calls,wild}=c;
  const hero=`<section class="card wide kqhero"><div class="kqtop"><div class="grow"><span class="kqk">Chariot · ${WK?`${esc(WI.tr.n)} · day ${kqWD(t)} of 7 · ${esc(kqStage(kqWD(t))[1].toLowerCase())}`:sn.on?`Season ${sn.num} · day ${sn.day} of 18 · ${esc(kqTrOf(sn.day).n)}`:"Season 1 starts with your first situation or battlefield"}</span>
   <h2>${b?`You and ${bn} are each other's Charioteer.`:"Your own Charioteer, for now."}</h2><p class="mute" style="margin:4px 0 0;max-width:60ch">${WK?"One trait a week. Notice it, do it on purpose, take it where it's hard, then look back on Sunday and pick the next. ":`18 days, 18 traits of a good person, one a day. ${sn.on?esc(ph[2])+" ":""}`}Five horses pull your chariot. Hold your reins and they run calm. Slip, own it, and yours goes wild until you hold again${b?` or ${bn} steadies it`:""}.</p></div>
   <div class="kqscore"><b class="big">${pts}</b><span>this week</span><small class="${lastPts&&pts>=lastPts?"up":""}">${lastPts?(pts>=lastPts?"+"+(pts-lastPts):"-"+(lastPts-pts))+` on last week by ${dw===0?"Sunday":kqShort(t)}`:"Last week: none yet"}</small>${WK?`<small>🎯 ${kqCallStreak(K)} day${kqCallStreak(K)===1?"":"s"} of calls in a row</small>`:`<small>🔥 ${streak} night${streak===1?"":"s"}${kqMult(streak)>1?` · ×${kqMult(streak)} reins`:""}</small>`}</div></div>
   ${kqChariot()}
   ${wild.length?`<div class="kqwild">${wild.map(h=>h.slip&&h.slip.id!==me&&b?`<div class="row"><span class="grow"><b>${esc(h.l)} is running wild.</b> ${bn} slipped and owned it. Steady the horse for them?</span><button class="go" data-act="kqSteady" data-id="${esc(h.slip.d)}">Steady it · +5</button></div>`:`<div class="row"><span class="grow"><b>${esc(h.l)} is running wild.</b> Hold it tonight and it calms down${b?`, or ${bn} can steady it`:""}. No points lost.</span></div>`).join("")}</div>`:""}
   ${kqSteps(K,w,B)}</section>`;
  return hero}
/* Dharma tab: Tonight: open calls and the nightly report */
function kqDhNight(c){const{K,t,w,dw,W,b,BX,B,bn,sn,ph,H,WK,WI,pts,lastPts,streak,rule,rn,reins,nxt,pz,pzLeft,bet,lastW,showDeb,dbw,calls,wild}=c;
  const night=!kqStarted(K)&&!calls.length?"":`<section class="card wide kqnight">${calls.map(kqCallHTML).join("")}${kqBox(ui.kq&&ui.kq.d&&ui.kq.d<=t&&ui.kq.d>=addDays(t,-1)?ui.kq.d:t,"tab")}${!K.n[addDays(t,-1)]&&!(ui.kq&&ui.kq.d===addDays(t,-1))&&kqStarted(K)?`<button class="ghost kqmiss" data-act="kqEdit" data-id="${addDays(t,-1)}">Missed last night? Report it</button>`:""}</section>`;
  return night}

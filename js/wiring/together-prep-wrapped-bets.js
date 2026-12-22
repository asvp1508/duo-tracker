/* ---------- wiring ---------- */

{const _duo=V.duo;V.duo=()=>{const h=_duo();return peek?h:h.replace(/(<section class="card wide"><h2>Send )/,(m)=>betsCard()+m)}}
{const _cal=V.calendar;V.calendar=()=>planCard("calendar")+_cal()}
{const _st=V.stats;V.stats=()=>`<section class="card wide wrapban"><span class="wrapgift" aria-hidden="true">🎁</span><div class="grow"><b>Week Wrapped</b><br><span class="mute">Your week as a story you can tap through and save as an image.</span></div><button class="go" data-act="wrapOpen" data-id="wk">This week</button><button data-act="wrapOpen" data-id="lwk">Last week</button></section>`+_st()}
Object.assign(ACT,{
  tgInvite:id=>{S.tg={at:Date.now(),to:id};save();render();toast("Asked "+firstName(id)+" to study together");try{ACT.nudge(id,{dataset:{n:"🤝 Study together? Join me in the app"}})}catch(e){}},
  tgJoin:(sid,b)=>{const bid=b.dataset.b;lsSet(".tgSeen."+bid,Date.now());if(S.timer&&S.timer.cat==="Study"){render();return}studyStart(sid||"")},
  tgNo:(x,b)=>{lsSet(".tgSeen."+b.dataset.b,Date.now());render()},
  planH:(id,b)=>{const e=find("events",id);if(!e)return;const v=Math.max(0,Math.min(40,planH(e)+(+b.dataset.d||0)));change(()=>{e.planH=v},v?"Goal: "+v+"h for "+e.title:"Plan off for "+e.title)},
  wrapOpen:k=>wrapOpen(k||"lwk"),wrapClose:()=>wrapClose(),wrapSave:()=>wrapSave(),wrapSkip:()=>{lsSet(".wrapSeen",win(S,"lwk").a);render()},
  betNew:()=>{ui.betNew=!ui.betNew;render()},
  betYes:id=>change(()=>{S.betAns={...(S.betAns||{}),[id]:1}},"You're in. May the best one win"),
  betNo:id=>change(()=>{S.betAns={...(S.betAns||{}),[id]:-1}}),
  betDel:id=>change(()=>{S.bets=(S.bets||[]).filter(b=>b.id!==id)},"Bet called off"),
  betSeen:(id,b)=>{lsSet(".betSeen."+id,Date.now());burst(b,true);setTimeout(render,500)},
});
Object.assign(FORMS,{
  bet:f=>{const t=today(),to=buddies[f.to]?f.to:buddyIds()[0];if(!to)return;const b=f.len==="1"?t:f.len==="7"?addDays(t,6):addDays(wkOf(t),6);
    ui.betNew=false;change(()=>{S.bets=[...(S.bets||[]),{id:uid(),to,m:BETM[f.m]?f.m:"study",stake:String(f.stake||"").trim().slice(0,60),a:t,b,at:Date.now()}].slice(-30)},"Bet sent to "+firstName(to))},
});

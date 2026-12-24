/* ---------- race a ghost of your past self: the card on Stats ---------- */
const grMonth=d=>parseD(d).toLocaleDateString(undefined,{month:"long"});
const grWho=L=>L.kind==="month"?grMonth(L.ga)+" you":"last week's you";
const grDays=n=>n+" day"+(n===1?"":"s");
const grFmt={study:v=>fmtDur(v),gym:v=>grDays(v),sleep:v=>v?v.toFixed(1)+"h":"–"};
/* how far ahead or behind, and what would change it */
function grGap(l){
  if(l.k==="sleep"){if(l.out)return l.mine?"The ghost logged no sleep by now":"Log a night to join this lane";
    return l.up?`${Math.abs(Math.min(l.mine,l.fin)-Math.min(l.ghost,l.fin)).toFixed(1)}h a night ${l.up>0?"ahead":"behind"}`:l.mine>=l.fin&&l.ghost>=l.fin?"Level, both at your target":"Level"}
  if(!l.up)return "Level";const by=Math.abs(l.mine-l.ghost),v=l.k==="study"?fmtDur(by):grDays(by);
  if(l.up<0)return `${v} behind`;return `${v} ahead${l.fin&&l.mine>l.fin?", past its finish":""}`}
function grHead(R,who){const on=R.filter(l=>!l.out),up=on.filter(l=>l.up>0).length,dn=on.filter(l=>l.up<0).length;
  return up===on.length?`You're beating ${who}`:dn===on.length?`${who[0].toUpperCase()+who.slice(1)} is winning`:up>dn?`You're ahead of ${who}`:dn>up?`You're chasing ${who}`:`Neck and neck with ${who}`}
/* the closest lane you're losing, as one thing to do */
function grNext(R){const s=R[0],g=R[1];
  if(g.up<0&&g.ghost-g.mine===1)return "One gym day puts you level.";
  if(s.up<0)return `Study ${fmtDur(s.ghost-s.mine+6e4)} more to pass the ghost.`;
  if(g.up<0)return `${grDays(g.ghost-g.mine)} at the gym puts you level.`;
  return R[2].up<0&&!R[2].out?"An earlier night closes the sleep gap.":""}
function grCard(){const L=grLap(S);
  if(!L)return `<section class="card wide grace"><h2>Race your past self</h2><p class="mute">Once you have a full week of logs (Sunday to Saturday), a ghost of that week races you here.</p></section>`;
  const R=grLanes(S,L),who=grWho(L),wk=L.kind==="week",next=grNext(R),late=wk?"":L.ga.slice(8)==="01"?"":` ${grMonth(L.ga)} you started logging on ${shortD(L.ga)}, so that's the ghost's day 1.`;
  return `<section class="card wide grace"><div class="grtop"><h2>${esc(grHead(R,who))}</h2><p class="mute">${wk?`Day ${L.n+1} of 7. Same day and time last week.`:`Day ${L.n+1} of ${L.len}. ${L.over?"The ghost has finished its race.":"Same day and time in its race."}`}${esc(late)}</p></div>
   <canvas id="grCv" aria-hidden="true"></canvas>
   <table class="grtbl"><thead><tr><th><span class="sr">Lane</span></th><th><i class="grme"></i>You</th><th><i class="grgh"></i>Ghost</th><th></th></tr></thead><tbody>${R.map(l=>`<tr><th scope="row">${l.n}</th><td class="num">${grFmt[l.k](l.mine)}</td><td class="num">${grFmt[l.k](l.ghost)}</td><td class="grgap ${l.out?"":l.up>0?"up":l.up<0?"dn":""}">${esc(grGap(l))}</td></tr>`).join("")}</tbody></table>
   ${next?`<p class="grnext">${esc(next)}</p>`:""}<p class="mute grfoot">Finish line: everything the ghost studied and trained in its whole ${wk?"week":"month"}, and your ${+S.sleepGoal||8}h sleep target.${wk?` Your first full month race starts ${esc(shortD(grMonthRace()))}.`:""}</p></section>`}
/* the 1st when a month race can start: next month if this month has a week of logs in it, otherwise the one after */
function grMonthRace(){const f=grFirst(S),m=today().slice(0,8)+"01",x=parseD(m);x.setMonth(x.getMonth()+1);const n1st=dk(x);
  if(grSpan(f>m?f:m,n1st)>=GR_MIN)return n1st;x.setMonth(x.getMonth()+1);return dk(x)}

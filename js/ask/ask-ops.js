/* Ask Duo: the maths. askOpOf reads what kind of answer is wanted; each ASK_OP works it out from the topic T, period P
   and limit lim, and gives {big: the answer, sub: how it adds up, rows:[[label, value]], bars:[[day, number]]}. */
function askOpOf(Q){const T=re=>askTake(Q,re),low=/\b(?:(?<!at )least|worst|shortest|lowest|fewest|earliest)\b/,high=/\b(?:(?<!at )most(?! recent)|best|longest|highest|max(?:imum)?|biggest|latest)\b/;let m;
  if(T(/\bhow long (?:has it been )?since\b|\bhow long ago\b|\bhow long has it been\b|\bhow many days (?:has it been )?since\b/)){T(/\blast\b/);T(/\bsince\b/);return {k:"last",since:true}}
  if(T(/\b(?:when|what) (?:was|is|were) (?:my |the )?(?:last|most recent)(?: (?:time|night|day|morning))?\b|\b(?:the )?last time\b|\bmost recent(?:ly)?\b|\bwhen (?:did|have) i last\b/)||(/\bwhen did i\b/.test(Q.s)&&T(/\blast(?= $)/)))return {k:"last"};
  if(T(/\bstreak\b|\bin a row\b/))return {k:"streak",best:!!T(high)};
  if(T(/\bhow often\b|\bhow many (?:times|days) (?:a|per|each) week\b/))return {k:"often"};
  if((m=T(/\b(?:what|which) (?:day of the week|weekday|days?(?= do ))/))){return {k:"weekday",low:!!T(low),x:T(high)}}
  if((m=Q.s.match(/\b(?:what|which) (subject|class|exercise|workout|food|category)\b/))&&(low.test(Q.s)||high.test(Q.s))){T(/\b(?:what|which) (?:subject|class|exercise|workout|food|category)\b/);return {k:"group",of:m[1],low:!!T(low),x:T(high)}}
  if(/\bwhat (?:did|do|have) i\b.*\bmost\b/.test(Q.s)&&!/\bwhat (?:did|do) i (?:do|sleep)\b/.test(Q.s)){T(high);return {k:"group"}}
  const than=/\bcompared? (?:to|with)\b|\bthan(?! \$?\d)/.test(Q.s);
  if(T(/\bcompared? (?:to|with)\b|\bvs\b|\bversus\b/)||(/\b(?:more|less|better|worse|later|earlier)\b(?! than \$?\d)/.test(Q.s)&&(/\bthan(?! \$?\d)/.test(Q.s)||/^ (?:am|did|have|do) i\b/.test(Q.s))&&!/\b(?:at|no|or) (?:more|less)\b/.test(Q.s))){T(/\b(?:more|less|better|worse|later|earlier)\b/);T(/\bthan\b/);return {k:"compare",than}}
  const L=T(low),H=!L&&T(high);if(L||H){const u=T(/(?<!\b(?:this|last|past|previous) )\b(?:week|month)\b(?! ago)/);return {k:"best",low:!!L,u:u?u[0]:"",w:(L||H)[0]}}
  if(m=T(/\b(?:on average|average|avg|usual|usually|typical|typically|normally)\b/)||T(/\b(?:per|a|each) (?:day|night|week)\b/)){const w=/week/.test(m[0])||T(/\b(?:per|a|each) week\b/);T(/\b(?:per|a|each) (?:day|night)\b/);return {k:"avg",week:!!w}}
  if(T(/\bhow many (?:days|nights|times|mornings)\b/))return {k:"count"};
  return {k:"value",when:/\bwhen (?:did|have) i\b/.test(Q.s)}}
const askDays=(T,P,lim)=>Object.keys(T.by).filter(d=>T.by[d]>0&&d<=today()&&askIn(P,d)&&(!lim||lim.ok(T.by[d]))).sort();
const askTot=(T,ds)=>ds.reduce((a,d)=>a+T.by[d],0),askNight=T=>T.tab==="sleep"?"night":"day",askNone={big:"Nothing logged",sub:"There's nothing in your logs for that.",none:true};
const askSpan=(T,P)=>{const all=askDays(T,null),a=P&&P.a>(all[0]||"")?P.a:all[0]||today(),b=P&&P.b<today()?P.b:today();return Math.max(1,winDays({a,b}).filter(d=>askIn(P,d)).length)};
const askBars=(T,P)=>P&&!P.dow&&!P.day&&!T.days&&!T.clock?winDays({a:P.a,b:P.b>today()?today():P.b}).slice(-31).map(d=>[d,T.by[d]||0]):null;
const askList=(T,ds)=>ds.map(d=>[askDate(d),T.days?whenTxt(daysUntil(d)):T.fmt(T.by[d])]);
const ASK_OP={
  last(T,P,lim,op){const ds=askDays(T,P,lim).reverse(),d=ds[0];
    if(!d){const near=lim&&T.lvl&&!T.clock&&!lim.under?askDays(T,P).sort((a,b)=>T.by[b]-T.by[a])[0]:null;return near?{big:"Not in your logs",sub:"The closest was "+T.fmt(T.by[near])+" on "+askDate(near)+"."}:askNone}
    const ago=-daysUntil(d),n=ds.length-1;return {big:op.since?(ago?askPl(ago,"day"):"Today"):askDate(d)+(ago>1?" ("+ago+" days ago)":ago?" (yesterday)":" (today)"),
      sub:(op.since?askDate(d)+". ":"")+(T.days?"":T.fmt(T.by[d])+". ")+(n?askPl(n,"other "+askNight(T))+" before that.":"That's the only one."),rows:n?askList(T,ds.slice(1,5)):null}},
  count(T,P,lim){const all=askDays(T,P),ds=lim?all.filter(d=>lim.ok(T.by[d])):all;if(!all.length)return askNone;
    return {big:askPl(ds.length,askNight(T)),sub:lim?"Out of "+askPl(all.length,askNight(T))+" logged"+(all.length>3?" ("+Math.round(100*ds.length/all.length)+"%)":"")+".":"Out of "+askPl(P&&!P.dow?winDays({a:P.a,b:P.b>today()?today():P.b}).length:askSpan(T,P),"day")+".",rows:ds.length?askList(T,ds.slice(-5).reverse()):null}},
  often(T,P,lim){const n=askDays(T,P,lim).length,s=askSpan(T,P);if(!n)return askNone;return {big:(n/Math.max(1,s/7)).toFixed(1).replace(".0","")+" days a week",sub:askPl(n,"day")+" out of "+askPl(s,"day")+"."}},
  avg(T,P,lim,op){const ds=askDays(T,P,lim);if(!ds.length)return askNone;const t=askTot(T,ds),s=askSpan(T,P);
    if(T.days)return ASK_OP.often(T,P,lim);
    if(T.lvl)return {big:T.fmt(t/ds.length),sub:"Average over "+askPl(ds.length,askNight(T))+" logged.",bars:askBars(T,P)};
    return {big:T.fmt(t/s*(op.week?7:1))+(op.week?" a week":" a day"),sub:"Counting all "+askPl(s,"day")+". On the "+askPl(ds.length,"day")+" you logged it, "+T.fmt(t/ds.length)+" a day.",bars:askBars(T,P)}},
  value(T,P,lim,op,Q){const yn=/^ (?:did|have|was|do) i\b/.test(Q.full),ds=askDays(T,P);
    if(op.when&&!(T.clock&&P&&P.day))return ASK_OP.last(T,P,lim,op);
    if(P&&P.day){const v=T.by[P.a];if(!(v>0))return {...askNone,big:yn?"Not that you logged":askNone.big};
      const y=yn?(lim?(lim.ok(v)?"Yes, ":"No, "):"Yes"+(T.days?"":", ")):"";return {big:y+(T.days?(yn?"":"Yes"):T.fmt(v)),sub:T.goal?"Your goal is "+T.fmt(T.goal)+".":"",rows:T.rows?askRows(T,P):null}}
    if(lim||T.days)return ASK_OP.count(T,P,lim);if(!ds.length)return askNone;if(T.lvl)return ASK_OP.avg(T,P,lim,op);
    const t=askTot(T,ds),w=P?null:win(S,7);return {big:T.fmt(t),sub:(ds.length<2?"All on "+askDate(ds[0])+".":"Over "+askPl(ds.length,"day")+", about "+T.fmt(t/ds.length)+" each time.")+(w?" Last 7 days: "+T.fmt(askTot(T,askDays(T,w)))+".":""),rows:T.rows?askRows(T,P):null,bars:askBars(T,P)}}};
const askRows=(T,P)=>{const R=T.rows(d=>d<=today()&&askIn(P,d));return R.length>1||(P&&P.day)?R.slice(0,6).map(r=>r.length===1?[r[0],""]:[r[0],r[2]||T.fmt(r[1])]):null};

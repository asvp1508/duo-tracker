/* ---------- goals: how it's been going (inside an open goal) ----------
   Repeating goals: the last 8 weeks or months, green when you made it. Goals that add up: how much you did each week.
   Numbers that change (weight, a max): a line of what you had. */
function golBars(g,X){const wk=g.every?g:{every:"week"},b=golBegan(g),L=[];
  for(let i=7;i>=0;i--){const w=golPer(wk,X,i);if(i&&b&&w.b<b&&!golLog(g).some(l=>l.d<=w.b))continue;const v=golIn(g,X,w)||0;L.push({w,v,hit:!!g.every&&v>=+g.target,now:!i})}
  while(L.length>1&&!L[0].v)L.shift();return L}
/* how many in a row were reached, up to now (this one only counts once it's reached) */
function golRun(L){let n=0;for(let i=L.length-1;i>=0;i--){if(L[i].hit)n++;else if(!L[i].now)break}return n}
function golHistory(g,X){
  if(g.mode==="set"||g.src==="lift")return golLine(g,X);
  if((golSrc(g)||{}).level)return "";
  const L=golBars(g,X);if(L.length<2)return "";
  const top=Math.max(g.every?+g.target:0,...L.map(b=>b.v))||1,per=g.every||"week",run=golRun(L),old=L.filter(b=>!b.now),u=g.kind==="steps"?"steps":g.unit;
  const name=b=>b.now?"This "+per:per==="month"?parseD(b.w.a).toLocaleDateString(undefined,{month:"short"}):shortD(b.w.a);
  return `<h3>${per==="month"?"Month by month":"Week by week"}</h3>${g.every?`<p class="mute">${old.length?`Made it ${old.filter(b=>b.hit).length} of the last ${old.length}.`:""}${run>1?` 🔥 ${run} ${per}s in a row.`:""}</p>`:""}
   <ul class="gl-bars">${L.map(b=>`<li class="${b.hit?"hit":""}${b.now?" now":""}"><b>${esc(golAmt(b.v,/^(hours?|h|hrs?)$/i.test(u||"")?u:""))}</b><i><u style="height:${Math.round(b.v/top*100)}%"></u></i><small>${name(b)}</small></li>`).join("")}</ul>`}
function golLine(g,X){let P;
  if(g.src==="lift"){const d={};X.sets.filter(s=>s.ex===g.sub).forEach(s=>{d[s.date]=Math.max(d[s.date]||0,+s.w||0)});P=Object.entries(d).sort().map(([d,n])=>({d,n}))}
  else P=golLog(g).slice().sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0).map(l=>({d:l.d,n:+l.n}));
  P=P.slice(-30);if(P.length<2)return "";
  const V=P.map(p=>p.n).concat(+g.target),lo=Math.min(...V),hi=Math.max(...V),span=(hi-lo)||1,y=n=>(6+(hi-n)/span*88).toFixed(1),x=i=>(i/(P.length-1)*300).toFixed(1);
  return `<h3>${g.src==="lift"?"Your best set each day":"How it's moved"}</h3><svg class="gl-line" viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="From ${esc(golAmt(P[0].n,g.unit))} to ${esc(golAmt(P.at(-1).n,g.unit))}, going for ${esc(golAmt(g.target,g.unit))}"><line x1="0" x2="300" y1="${y(+g.target)}" y2="${y(+g.target)}"/><polyline points="${P.map((p,i)=>x(i)+","+y(p.n)).join(" ")}"/></svg>
   <div class="row mute gl-ends"><span class="grow">${shortD(P[0].d)}: ${esc(golAmt(P[0].n,g.unit))}</span><span>${shortD(P.at(-1).d)}: ${esc(golAmt(P.at(-1).n,g.unit))}</span></div><p class="mute">The dashed line is your goal, ${esc(golAmt(g.target,g.unit))}.</p>`}

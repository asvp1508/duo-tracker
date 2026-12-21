/* ---------- Stats: progress across everything ----------
   Each metric gives a value per day (null = nothing logged). 7 days and 4 weeks show days; 12 weeks shows weekly daily-averages.
   Single-series columns in the theme accent, one baseline, hover for the exact number, "Show numbers" for a table. */
function dayMs(X,d,filter){const a=dayBegin(d,X),b=dayBegin(addDays(d,1),X);return X.time.concat(X.timer?[X.timer]:[]).filter(e=>!filter||filter(e)).reduce((t,e)=>t+Math.max(0,Math.min(b,e.end||Date.now())-Math.max(a,e.start)),0)}
const n1=v=>String(+v.toFixed(1));
const STATS=[
 {k:"study",n:"Study",fmt:v=>fmtDur(v*6e4),unit:"",tip:v=>fmtDur(v*6e4),v:(X,d)=>dayMs(X,d,e=>e.cat==="Study")/6e4,goal:X=>X.studyGoal||0,sum:"a day on average",ic:"study",tab:"study"},
 {k:"sleep",n:"Sleep",fmt:v=>v.toFixed(1)+"h",unit:"",tip:v=>v.toFixed(1)+" hours",v:(X,d)=>{const e=X.sleep.find(x=>x.date===d);return e?sleepHrs(e):null},sparse:1,goal:X=>X.sleepGoal||8,sum:"a night",ic:"sleep",tab:"sleep"},
 {k:"food",n:"Calories",fmt:v=>Math.round(v).toLocaleString(),unit:"kcal",tip:v=>Math.round(v).toLocaleString()+" kcal",v:(X,d)=>{const k=kcalOn(X,d);return k>0?k:null},sparse:1,goal:X=>X.foodGoal&&X.foodGoal.kcal||0,sum:"on days you logged",ic:"food",tab:"food",band:.1},
 {k:"water",n:"Water",fmt:n1,unit:"glasses",tip:v=>n1(v)+" glasses",v:(X,d)=>X.water[d]||0,goal:X=>X.waterGoal||0,sum:"a day",ic:"drop",tab:"food"},
 {k:"gym",n:"Gym",fmt:n1,unit:"sets",tip:v=>n1(v)+" sets",v:(X,d)=>X.sets.filter(x=>x.date===d).length,sum:"a day",ic:"gym",tab:"gym"},
 {k:"todo",n:"To-dos done",fmt:n1,unit:"done",tip:v=>n1(v)+" done",v:(X,d)=>X.todos.filter(t=>t.done&&t.doneOn===d).length,sum:"a day",ic:"todo",tab:"todo"},
 {k:"skills",n:"Skill check-ins",fmt:n1,unit:"",tip:v=>n1(v)+" check-ins",v:(X,d)=>X.skills.filter(sk=>sk.days[d]).length,sum:"a day",ic:"skills",tab:"skills"},
 {k:"time",n:"Time tracked",fmt:v=>v.toFixed(1)+"h",unit:"",tip:v=>v.toFixed(1)+" hours",v:(X,d)=>dayMs(X,d)/36e5,sum:"a day",ic:"time",tab:"time"}];
const ST_RANGES=[[7,"7 days"],[28,"4 weeks"],[84,"12 weeks"]];
function stSeries(m,X,days,end){const out=[];for(let i=days-1;i>=0;i--){const d=addDays(end,-i);out.push({d,v:m.v(X,d)})}return out}
const stMean=(arr,sparse)=>{const xs=sparse?arr.filter(x=>x.v!=null):arr;return xs.length?xs.reduce((a,x)=>a+(x.v||0),0)/xs.length:null};
/* 12 weeks: one bar per Sunday-to-Saturday week (the first can be partial), so the last bar really is this week */
function stBuckets(ser,days,sparse){if(days<=28)return ser.map(x=>({from:x.d,v:x.v}));const g={};ser.forEach(x=>(g[wkOf(x.d)]=g[wkOf(x.d)]||[]).push(x));return Object.keys(g).sort().map(k=>{const w=g[k];return {from:w[0].d,to:w[w.length-1].d,v:stMean(w,sparse)}})}
const shortD=d=>parseD(d).toLocaleDateString(undefined,{month:"short",day:"numeric"});
function stChart(m,bs,goal){
  const W=320,H=128,T=14,B=20,L=2,R=2,ih=H-T-B,n=bs.length,slot=(W-L-R)/n,bw=Math.min(24,Math.max(2,slot-2)),max=Math.max(goal||0,...bs.map(b=>b.v||0))*1.08||1;
  const y=v=>T+ih-(v/max)*ih,t=today();let bars="",hits="";
  bs.forEach((b,i)=>{const x=L+i*slot+(slot-bw)/2,cur=b.to?b.from<=t&&t<=b.to:b.from===t;
    const tip=`${b.to?shortD(b.from)+" – "+shortD(b.to):niceDate(b.from)}: ${b.v==null||b.v===0&&m.sparse?"nothing logged":m.tip(b.v)+(b.to?" a day":"")}`;
    if(b.v>0){const h=Math.max(2,(b.v/max)*ih),r=Math.min(4,bw/2,h),x2=x+bw,yt=T+ih-h,yb=T+ih,f=v=>v.toFixed(1);
      bars+=`<path class="stbar${cur?" cur":""}" style="--i:${i}" d="M${f(x)} ${yb}V${f(yt+r)}Q${f(x)} ${f(yt)} ${f(x+r)} ${f(yt)}H${f(x2-r)}Q${f(x2)} ${f(yt)} ${f(x2)} ${f(yt+r)}V${yb}Z"/>`}
    else bars+=`<rect class="stnil" x="${x.toFixed(1)}" y="${T+ih-1.5}" width="${bw.toFixed(1)}" height="1.5" rx=".75"/>`;
    hits+=`<rect class="sthit" x="${(L+i*slot).toFixed(1)}" y="0" width="${slot.toFixed(1)}" height="${H}" data-tip="${esc(tip)}"/>`});
  const gl=goal?`<line class="stgoal" x1="${L}" x2="${W-R}" y1="${y(goal).toFixed(1)}" y2="${y(goal).toFixed(1)}"/><text class="stax" x="${L}" y="${(y(goal)-4).toFixed(1)}">goal ${esc(m.fmt(goal))}</text>`:"";
  const f=bs[0],l=bs[n-1];
  return `<svg class="stchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.n)} per ${f.to?"week":"day"}, ${esc(shortD(f.from))} to ${esc(shortD(l.to||l.from))}"><line class="stbase" x1="${L}" x2="${W-R}" y1="${T+ih}" y2="${T+ih}"/>${gl}${bars}<text class="stax" x="${L}" y="${H-5}">${esc(shortD(f.from))}</text><text class="stax" x="${W-R}" y="${H-5}" text-anchor="end">${l.to?"this week":l.from===today()?"today":esc(shortD(l.from))}</text>${hits}</svg>`}
/* Stats never reach back before the app's first real day: a range is cut at STATS_FROM, and "vs the days before"
   only shows when that earlier stretch is fully on or after it (so empty pre-app days never count as zeroes). */
const STATS_FROM="2026-12-07";
function statsView(){const X=S,rng=ui.stRange||28,end=today(),t=end,span=Math.round((parseD(end)-parseD(STATS_FROM))/864e5)+1,days=Math.max(1,Math.min(rng,span)),cut=days<rng,hasPrev=addDays(end,-2*days+1)>=STATS_FROM;
  const head=`<div class="row"><h2 class="grow" style="margin:0;white-space:nowrap">Your progress</h2><div class="seg" role="group" aria-label="Range">${ST_RANGES.map(([d,l])=>`<button data-act="stRange" data-id="${d}" class="${d===rng?"on":""}" aria-pressed="${d===rng}">${l}</button>`).join("")}</div></div>`;
  const areas=d=>STATS.filter(m=>m.v(X,d)>0).length;
  const grid=[];for(let i=days-1;i>=0;i--){const d=addDays(end,-i);grid.push({d,a:areas(d)})}
  const showed=grid.filter(g=>g.a>0).length;let prevShowed=0;if(hasPrev)for(let i=2*days-1;i>=days;i--)if(areas(addDays(end,-i))>0)prevShowed++;
  const lvl=a=>a===0?0:a<=2?1:a<=4?2:a<=6?3:4,lead=days<=28?parseD(grid[0].d).getDay():0;
  const heat=`<div><div class="stheat${days>28?" wide":""}" role="img" aria-label="${showed} of ${days} days had something logged">${days<=28?["S","M","T","W","T","F","S"].map(x=>`<span class="sthd">${x}</span>`).join("")+"<i></i>".repeat(lead):""}${grid.map((g,i)=>`<b class="l${lvl(g.a)}${g.d===t?" now":""}" style="--i:${i}" data-tip="${esc(niceDate(g.d))}: ${g.a?g.a+" of "+STATS.length+" areas logged":"nothing logged"}"></b>`).join("")}</div>
   <div class="stkey mute"><span>Fewer areas</span>${[0,1,2,3,4].map(l=>`<b class="l${l}"></b>`).join("")}<span>More</span></div></div>`;
  const dShow=hasPrev?showed-prevShowed:0;
  const hero=`<section class="card wide">${head}<div class="sthero"><div><div class="big">${showed}<span class="stof"> of ${days} days</span></div><p class="mute" style="margin:4px 0 0">you logged something${cut?" since "+esc(shortD(STATS_FROM))+", when you started":""}${!hasPrev?"":dShow?` · ${dShow>0?"▲":"▼"} ${Math.abs(dShow)} vs the ${days} days before`:` · same as the ${days} days before`}</p></div>${heat}</div></section>`;
  const cards=STATS.map((m,ci)=>{const ser=stSeries(m,X,days,end),prev=hasPrev?stSeries(m,X,days,addDays(end,-days)):[],avg=stMean(ser,m.sparse),pavg=hasPrev?stMean(prev,m.sparse):null,logged=ser.filter(x=>x.v>0).length,goal=m.goal?m.goal(X):0,bs=stBuckets(ser,days,m.sparse);
    const hit=goal?ser.filter(x=>x.v>0&&(m.band?Math.abs(x.v-goal)<=goal*m.band:x.v>=goal)).length:0;
    const delta=avg!=null&&pavg?avg-pavg:null,big=avg!=null?m.fmt(avg):"";
    const tbl=`<details class="sttbl"><summary>Show numbers</summary><table><thead><tr><th>${bs[0].to?"Week of":"Day"}</th><th class="num">${esc(m.n)}${bs[0].to?" (a day)":""}</th></tr></thead><tbody>${bs.slice().reverse().map(b=>`<tr><td>${esc(niceDate(b.from))}</td><td class="num">${b.v>0?esc(m.tip(b.v)):"–"}</td></tr>`).join("")}</tbody></table></details>`;
    const sub=[delta!=null&&Math.abs(delta)>=(m.k==="food"?10:.05)?`${delta>0?"▲":"▼"} ${esc(m.fmt(Math.abs(delta)))} vs the ${days} days before`:"",m.sparse?`logged ${logged} of ${days} days`:"",goal?(m.band?`on target ${hit} of ${days} days`:`hit goal ${hit} of ${days} days`):""].filter(Boolean).join(" · ");
    return `<section class="card stcard" style="--i:${ci}"><div class="row sttop"><span class="sti">${icon(m.ic)}</span><h2 class="grow">${esc(m.n)}</h2><a class="stgo" href="#${m.tab}" data-tab="${m.tab}">Open</a></div>
     ${!logged?`<p class="mute stempty">Nothing logged in the last ${days} days yet.</p>`:`<div class="stnum"><span class="big">${esc(big)}</span><span class="mute">${m.unit?esc(m.unit)+" ":""}${esc(m.sum)}</span></div><p class="mute stsub">${sub}</p>`}
     ${stChart(m,bs,goal)}${logged?tbl:""}</section>`}).join("");
  const sk=X.skills.length?`<section class="card"><h2>Skill streaks</h2><ul class="list">${X.skills.map(k=>{const st=streak(k,X),b=best(k),n=Object.keys(k.days).filter(d=>inLast(d,days,X)).length;return `<li><span class="grow"><b>${esc(k.name)}</b><br><span class="mute">${n} of ${days} days</span></span><span class="num"><b>🔥 ${st}</b><br><span class="mute" style="font-size:12px">best ${b}</span></span></li>`}).join("")}</ul></section>`:"";
  const gl=X.goals.length?`<section class="card"><h2>Goals</h2><ul class="list">${X.goals.map(g=>{const p=Math.max(0,Math.min(100,g.target?g.cur/g.target*100:0));return `<li style="display:block"><div class="row"><b class="grow">${esc(g.title)}</b><span class="num">${esc(g.cur)} / ${esc(g.target)} ${esc(g.unit||"")}</span></div><div class="stmeter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.toFixed(0)}" aria-label="${esc(g.title)}"><i style="width:${p.toFixed(1)}%"></i></div><span class="mute" style="font-size:12px">${p.toFixed(0)}%${g.due?" · due "+esc(niceDate(g.due)):""}</span></li>`}).join("")}</ul></section>`:"";
  const tc={},from=dayBegin(addDays(end,-days+1),X);X.time.filter(e=>e.start>=from).forEach(e=>{tc[e.cat]=(tc[e.cat]||0)+entryMs(e)});const tl=Object.entries(tc).sort((a,b)=>b[1]-a[1]),tmax=tl.length?tl[0][1]:1;
  const tb=tl.length?`<section class="card"><h2>Where your tracked time went</h2><ul class="sthb">${tl.map(([c,ms],i)=>`<li data-tip="${esc(c)}: ${esc(fmtDur(ms))}"><span>${esc(c)}</span><i style="--w:${(ms/tmax*100).toFixed(1)}%;--i:${i}"></i><b class="num">${esc(fmtDur(ms))}</b></li>`).join("")}</ul></section>`:"";
  return hero+cards+tb+sk+gl;
}

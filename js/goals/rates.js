/* ---------- goals: amounts in words ---------- */
/* 1.5 hours = "1h 30m", 500 $ = "$500", 3 days = "3 days", 1 books = "1 book" */
const GOL_ONE={days:"day",nights:"night",books:"book",steps:"step",minutes:"minute","check-ins":"check-in","to-dos":"to-do",pages:"page",hours:"hour",miles:"mile",chapters:"chapter",times:"time",videos:"video",songs:"song"};
function golAmt(n,unit,plain){const u=String(unit||"").trim(),v=golNum(n);
  if(/^(hours?|hrs?|h)$/i.test(u)&&!plain){const m=Math.round(n*60);return m<60?m+" min":m%60?Math.floor(m/60)+"h "+pad(m%60)+"m":m/60+(m===60?" hour":" hours")}
  const t=Math.abs(v)>=100?Math.round(v).toLocaleString():String(Math.abs(v)>=10?tidy(v):v);
  if(/^[$€£₹]$/.test(u))return u+t;if(u==="%")return t+"%";if(!u)return t;
  return t+" "+(v===1&&GOL_ONE[u.toLowerCase()]||u)}
/* "5 of 12 books", "1h 30m of 10 hours", "76 kg, going for 72 kg" */
function golOf(g){const lvl=g.mode==="set"||(golSrc(g)||{}).level;if(lvl)return `${golAmt(g.cur,g.unit)}, going for ${golAmt(g.target,g.unit)}`;
  const u=g.kind==="steps"?"steps":g.unit,hrs=/^(hours?|hrs?|h)$/i.test(u||"");
  return (hrs||/^[$€£₹%]$/.test(u||"")?golAmt(g.cur,u):golAmt(g.cur))+" of "+golAmt(g.target,u)}
const golWhole=u=>!/^(hours?|hrs?|h|[$€£₹%]|km|mi|miles?|kg|lbs?|lb|minutes?|min|pages?)$/i.test(String(u||"").trim());
/* what it takes to do `left` in `days`: a day when it's close, a week when there's time, "1 book every 9 days" for slow ones,
   "" when "2 to go, 5 days left" already says it */
function golRate(left,days,unit){const day=left/days,wk=day*7,u=unit==="steps"?"steps":unit;
  if(golWhole(u)&&wk<1){const n=Math.floor(1/day),one=golAmt(1,u);return one+" every "+n+" days"}
  if(days>=14&&(!golWhole(u)||day<2))return golAmt(golWhole(u)?Math.ceil(wk*2-.01)/2:wk,u)+" a week";
  if(day<1&&golWhole(u))return "";
  return golAmt(golWhole(u)?Math.ceil(day-.01):day,u)+" a day"}
const golPl=(n,w)=>n+" "+w+(n===1?"":"s");

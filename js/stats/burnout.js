/* ---------- burnout meter ----------
   Looks at the last 7 days: short or late nights, study load against your own usual (previous 4 weeks), days without
   a break, and skipped meals. 0-100. Shows on Today when it's 55+ (Stretched) and always in Stats. */
function burnout(X){X=X||S;const t=today(X),w={a:addDays(t,-6),b:t},days=winDays(w);let sc=0;const why=[];
  const nights=X.sleep.filter(e=>inWin(e.date,w));let short=0,late=0;nights.forEach(e=>{let h=0;try{h=sleepHrs(e)}catch(err){}if(h&&h<6)short++;const b=/^(\d+):(\d+)$/.exec(e.bed||"");if(b&&+b[1]>=1&&+b[1]<6)late++});
  if(short){sc+=Math.min(30,short*8);why.push(`${short} night${short>1?"s":""} under 6h`)}if(late){sc+=Math.min(20,late*5);why.push(`${late} bedtime${late>1?"s":""} after 1 AM`)}
  const wk=timeIn(X,w,e=>e.cat==="Study")/36e5,base=timeIn(X,{a:addDays(t,-34),b:addDays(t,-7)},e=>e.cat==="Study")/36e5/4;
  if(base>=2&&wk>base*1.4){sc+=Math.min(25,Math.round((wk/base-1)*30));why.push(`studying ${Math.round((wk/base-1)*100)}% more than usual`)}
  const rest=days.filter(d=>timeIn(X,{a:d,b:d},e=>e.cat==="Study")<20*6e4).length;if(wk>6&&rest===0){sc+=15;why.push("no light day all week")}
  const meals=days.filter(d=>(X.food||[]).some(f=>f.date===d)).length;if((X.food||[]).length>10&&meals<4){sc+=8;why.push("meals not logged most days")}
  const hevy=days.filter(d=>timeIn(X,{a:d,b:d},e=>e.cat==="Study")>5*36e5).length;if(hevy>=2){sc+=Math.min(15,hevy*5);why.push(`${hevy} day${hevy>1?"s":""} over 5h of study`)}
  sc=Math.min(100,sc);const lv=sc<25?["Fresh","var(--ok)","You're in a good place. Keep the rhythm."]:sc<55?["Steady","var(--blue)","Working hard, still fine. Protect your sleep."]:sc<75?["Stretched","var(--warn)","Plan a lighter day soon: an early night or a real break."]:["Burning out","var(--late)","Your body's asking for rest. Make tomorrow light, sleep early, and do something fun."];
  return {sc,lv,why}}
function burnHTML(B,big){return `<div class="burn"><div class="bm"><i style="left:${B.sc}%"></i></div><div class="row" style="gap:10px;margin-top:6px"><b style="color:${B.lv[1]}">${B.lv[0]}</b><span class="mute num">${B.sc}/100</span></div><p style="margin:6px 0 0">${B.lv[2]}</p>${B.why.length?`<p class="mute" style="margin:4px 0 0;font-size:13px">Why: ${esc(B.why.join(", "))}.</p>`:""}</div>`}
function burnToday(){if(peek)return "";const B=burnout();if(B.sc<55||lsGet(".burnOk","")===today())return "";return `<section class="card wide burncard"><div class="row"><h2 class="grow" style="margin:0">🔥 Burnout check</h2><button class="linkb" data-act="burnOk">Okay</button></div>${burnHTML(B)}</section>`}
const burnCard=()=>`<section class="card"><h2>Burnout meter</h2><p class="mute" style="margin-top:-6px">Last 7 days: sleep, late nights, study load vs your usual, rest days.</p>${burnHTML(burnout())}</section>`;

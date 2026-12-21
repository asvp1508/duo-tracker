/* ---------- monthly seasons ----------
   Each month has a season with its own theme. Log something on 15 days that month and its theme is yours to keep.
   S.seasons = {"YYYY-MM": true} once earned (checked when you open the app). Theme ids are "s-<month number>". */
const SEASONS=[["Frost","#08131f","#9be7ff","#c4b5fd"],["Rose","#1c0c14","#ff7aa2","#ffc2d4"],["Bloom","#0e1a10","#f9a8d4","#86efac"],["Rain","#0b1420","#7dd3fc","#a5b4fc"],["Mango","#1a1206","#fbbf24","#fb923c"],["Solstice","#140f02","#fde047","#f97316"],
  ["Monsoon","#06151a","#2dd4bf","#60a5fa"],["Peacock gold","#04121a","#e8b545","#22d3ee"],["Harvest","#1a1008","#f59e0b","#a3e635"],["Diya","#160b06","#ffb347","#ff7849"],["Lotus","#120a1e","#f0abfc","#a78bfa"],["Starlight","#050814","#facc15","#93c5fd"]];
const SEASON_NEED=15;
const seasonKey=m=>"s-"+m;
const seasonTheme=k=>{const i=(+String(k).slice(2)||1)-1,z=SEASONS[i]||SEASONS[0];return {...customTheme({bg:z[1],acc:z[2],acc2:z[3]}),name:z[0]}};
function activeDays(X,ym){const d=new Set();(X.time||[]).forEach(e=>{const k=dayOf(e.start,X);if(k.startsWith(ym))d.add(k)});(X.sleep||[]).concat(X.food||[],X.sets||[]).forEach(e=>{if(String(e.date||"").startsWith(ym))d.add(e.date)});
  (X.skills||[]).forEach(s=>Object.keys(s.days||{}).forEach(k=>{if(k.startsWith(ym))d.add(k)}));Object.entries(X.water||{}).forEach(([k,n])=>{if(n>0&&k.startsWith(ym))d.add(k)});return d.size}
const seasonOwned=k=>Object.keys(S.seasons||{}).some(ym=>seasonKey(+ym.slice(5))===k);
function seasonCheck(){if(!me||loading)return;const t=today(),ym=t.slice(0,7),prev=addDays(ym+"-01",-1).slice(0,7);let got=null;
  for(const m of [ym,prev])if(!(S.seasons||{})[m]&&activeDays(S,m)>=SEASON_NEED){S.seasons={...(S.seasons||{}),[m]:true};got=m}
  if(got){save();setTimeout(()=>toast("🎉 Season unlocked: the "+SEASONS[+got.slice(5)-1][0]+" theme is yours. Settings → Seasons"),600)}}
function seasonCard(){const t=today(),ym=t.slice(0,7),m=+ym.slice(5),z=SEASONS[m-1],n=activeDays(S,ym),dim=new Date(+ym.slice(0,4),m,0).getDate(),left=dim-+t.slice(8)+1,own=Object.keys(S.seasons||{});
  const T=seasonTheme(seasonKey(m));
  return `<section class="card wide season"><div class="row"><h2 class="grow" style="margin:0">Seasons</h2><span class="mute">${own.length} earned</span></div>
   <div class="seanow" style="--sa:${T.red};--sb:${T.blue};--sbg:${T.bg}"><div class="grow"><span class="q-k">THIS MONTH · ${esc(z[0].toUpperCase())} SEASON</span><h3>${Math.min(n,SEASON_NEED)} / ${SEASON_NEED} days</h3><div class="q-bar"><i style="width:${Math.min(100,n/SEASON_NEED*100)}%"></i></div>
    <span class="mute">${(S.seasons||{})[ym]?"Earned! The theme is yours.":n+left<SEASON_NEED?"Not enough days left this month, next season starts on the 1st.":`Log anything on ${SEASON_NEED-n} more day${SEASON_NEED-n>1?"s":""} to keep the ${esc(z[0])} theme.`}</span></div></div>
   <div class="tiles">${own.sort().map(ym2=>{const k=seasonKey(+ym2.slice(5));return themeTile(k,seasonTheme(k),!ui.themeDraft&&S.theme===k,"Earned "+parseD(ym2+"-01").toLocaleDateString(undefined,{month:"short",year:"numeric"}))}).join("")}</div></section>`}

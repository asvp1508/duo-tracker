/* Auto "catch up" banner (2026-12-10): on every tab while sleep nights or water days are missing.
   Computed from your own data only, so it clears the moment you log. No dismiss on purpose. */
const APP_START="2026-12-06";
/* Your first day in the app: earliest day you logged anything, never before the app existed.
   Catch up skips that first day itself (nobody logs a full day on day one). */
function firstDay(){const ds=[...S.sleep.map(e=>e.date),...Object.keys(S.water||{}).filter(k=>S.water[k]>0),...S.food.map(f=>f.date),...S.sets.map(x=>x.date),...S.time.map(e=>e.start&&dk(new Date(e.start)))].filter(d=>/^\d{4}-\d\d-\d\d$/.test(d||"")).sort();
  return ds.length&&ds[0]>APP_START?ds[0]:APP_START}
function catchUp(){
  const ct=calToday(),h=new Date().getHours(),t=today(),f0=firstDay();
  const nights=[...Array(7)].map((_,i)=>addDays(ct,-i)).filter((d,i)=>d>f0&&(i>0||h>=10)&&!(i===0&&S.abed)&&!brOn(S,d)&&!S.sleep.some(e=>e.date===d)).reverse();
  const water=[...Array(4)].map((_,i)=>addDays(t,-i)).filter((d,i)=>d>f0&&(i>0||h>=16)&&!brOn(S,d)&&!(S.water[d]>0)).reverse();
  return {nights,water}}
const cuD=d=>parseD(d).toLocaleDateString(undefined,{weekday:"short",month:"numeric",day:"numeric"});
/* How loud Catch up is (2026-12-10, Arjun: "not right away in the morning, towards the night it shud hit").
   Before noon: nothing. Noon-6 PM: a quiet card on Today, Sleep and Food only. 6-9 PM: warn-coloured, every tab.
   9 PM until the day rolls over (3 AM): the full late-coloured banner, every tab. */
function cuLevel(){const n=nowMin();return n<12*60?"":n<18*60?"soft":n<21*60?"warn":"late"}
function cuShown(){if(!me||loading||peek||gentle())return {nights:[],water:[],lv:""};const lv=cuLevel(),c=catchUp();
  if(!lv||(lv==="soft"&&!["today","sleep","food"].includes(tab))||(!c.nights.length&&!c.water.length))return {nights:[],water:[],lv:""};return {...c,lv}}
function catchUpBanner(){const {nights,water,lv}=cuShown();if(!lv)return "";
  const parts=[];if(nights.length)parts.push(`${nights.length} night${nights.length>1?"s":""} of sleep`);if(water.length)parts.push(`water for ${water.length} day${water.length>1?"s":""}`);
  const lst=a=>a.length>4?a.slice(0,4).map(cuD).join(", ")+" +"+(a.length-4):a.map(cuD).join(", ");
  const head=lv==="soft"?`Catch up when you get a sec: ${parts.join(" and ")}`:lv==="warn"?`Catch up tonight: ${parts.join(" and ")} still missing`:`⚠️ Catch up: you're missing ${parts.join(" and ")}`,
   tail=lv==="soft"?"Takes a minute.":lv==="warn"?"Log it before bed.":"This stays here until it's logged.";
  return `<section class="nbig ${lv==="late"?"late":lv}"${lv==="late"?' role="alert"':' role="status"'}><div class="nhead">${head}</div><div class="nsub">${nights.length?`Sleep: ${esc(lst(nights))}. `:""}${water.length?`Water: ${esc(lst(water))}.`:""} ${tail}</div><div class="nbtns">${nights.length?`<button data-act="cuSleep" data-id="${nights[0]}">Log sleep (${esc(cuD(nights[0]))})</button>`:""}${water.length?`<button data-act="cuWater" data-id="${water[0]}">Log water (${esc(cuD(water[0]))})</button>`:""}</div></section>`}

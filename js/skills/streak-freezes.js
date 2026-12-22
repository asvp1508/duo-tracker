/* ---------- streak freezes ----------
   You earn one freeze each level (hold at most 3). Missed yesterday on a skill that had a streak? Today offers to use one.
   S.frozen = {date: [skillIds]} bridges that day: the streak keeps going but the day doesn't count as a check-in. */
const FRZ_MAX=3;
const frzUsed=()=>Object.values(S.frozen||{}).reduce((a,v)=>a+(Array.isArray(v)?v.length:0),0);
const frzHave=()=>Math.max(0,Math.min(FRZ_MAX,lvOf(xpTotal(S)).n-1-frzUsed()));
function frzAt(X,sk,d){const f=(X.frozen||{})[d];return Array.isArray(f)&&f.includes(sk.id)}
function frzOffer(){if(peek)return [];const t=today(),y=addDays(t,-1),y2=addDays(t,-2);if(lsGet(".frzNo",""+0)===t)return [];
  if(brOn(S,y))return [];return S.skills.filter(s=>!s.days[y]&&!frzAt(S,s,y)&&(s.days[y2]||frzAt(S,s,y2)||brOn(S,y2))).map(s=>({s,n:streak(s,S,y2)})).filter(x=>x.n>=2)}
function frzCard(){const L=frzOffer();if(!L.length)return "";const have=frzHave();
  return `<section class="card wide frzcard"><span class="frz" aria-hidden="true">🧊</span><div class="grow"><b>You missed yesterday</b><br><span class="mute">${L.map(x=>`${esc(x.s.name)} (${x.n}-day streak)`).join(", ")}. ${have?`You have ${have} streak freeze${have>1?"s":""}. Use ${L.length>1?"them":"one"} and the streak${L.length>1?"s":""} keep${L.length>1?"":"s"} going.`:"No freezes left. You earn one every level."}</span></div>${have?`<button class="go" data-act="frzUse">Use ${Math.min(have,L.length)} freeze${Math.min(have,L.length)>1?"s":""}</button>`:""}<button class="linkb" data-act="frzNo">Let ${L.length>1?"them":"it"} go</button></section>`}

/* ---------- log every day: the bar on every tab and the full-screen reminder (Dec 28) ----------
   The bar (#mlBar) sits above every tab, chat too, and stays on screen while you scroll until everything is in.
   The full-screen list opens with the app and comes back every 20 minutes (10 after 9 PM) until then. It waits while you're
   in the middle of typing, on a call, in a study timer or on any other full screen, so nothing gets lost or cut off. */
const mlBar=document.createElement("section");mlBar.id="mlBar";mlBar.setAttribute("aria-label","Still to log");mlBar.hidden=true;
document.getElementById("goalPins").before(mlBar);
let mlList=[],mlN=0,mlTold=0;
const ML_ICON={sleep:"sleep",food:"food",nums:"food",water:"drop",reflect:"reflect"};
const mlDay=d=>d===today()||d===calToday()?"":" · "+cuD(d);
const mlHead=n=>`${n} thing${n===1?"":"s"} to log`;
const mlBtn=(x,i)=>`<button data-act="mlGo" data-id="${i}">${icon(ML_ICON[x.k])}<span>${esc(x.t+mlDay(x.d))}</span></button>`;
function mlPaint(){
  mlList=!me||!rlOpen||denied||cnReading()?[]:mlDue();const n=mlList.length;
  const h=n?`<button class="mlhead" data-act="mlOpen">${mlHead(n)}<small>This stays until it's all in.</small></button><div class="mlgo">${mlList.map(mlBtn).join("")}</div>`:"";
  if(mlBar.dataset.h!==h){mlBar.dataset.h=h;mlBar.innerHTML=h;mlBar.hidden=!n;
    const s=document.getElementById("mlSheet");if(s){if(n)s.innerHTML=mlSheetHTML();else mlShut()}}
  if(n>mlN||(n&&Date.now()-mlTold>36e5)){mlTold=Date.now();if(document.hidden){ping("alert");osNotify(mlHead(n),mlList.slice(0,3).map(x=>x.t).join(", "),"mustlog")}}
  mlN=n}
const mlWho=()=>{const b=buddyIds()[0];return b?firstName(b):"Your duo"};
function mlSheetHTML(){const wait=new Date().getHours()>=21||nowMin()>=1440?10:20;
  return `<div class="mlbox" role="dialog" aria-modal="true" aria-labelledby="mlT">${cnList().length?`<button class="mlnote" data-act="cnOpen">💌 <b>${esc(cnText(cnList()))}</b><i>Open</i></button>`:""}<h2 id="mlT">${mlHead(mlList.length)}</h2>
   <p>${esc(mlWho())} wants every day logged from Monday, Dec 28.${mlList.some(x=>x.k==="food"||x.k==="nums")?" Food needs calories and protein.":""}</p>
   <ul>${mlList.map((x,i)=>`<li>${mlBtn(x,i)}${x.k==="food"||x.k==="water"?`<button class="linkb" data-act="mlSay" data-id="${i}">${x.k==="food"?(x.none?"I didn't eat":"That's all I ate"):x.w?"That's all I drank":"I didn't drink any"}</button>`:""}</li>`).join("")}</ul>
   <button class="linkb mllater" data-act="mlLater" data-id="${wait}">Not now, remind me in ${wait} minutes</button></div>`}
const mlShut=()=>document.getElementById("mlSheet")?.remove();
function mlOpen(){mlShut();if(!mlList.length)return;const el=document.createElement("div");el.id="mlSheet";el.innerHTML=mlSheetHTML();document.body.appendChild(el);el.querySelector("button").focus({preventScroll:true})}
const mlWait=min=>lsSet(".mlNext",Date.now()+min*6e4);
/* free = nothing open that this would cover or cut off */
function mlFree(){if(document.hidden||S.timer||document.getElementById("mlSheet"))return false;
  const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&(a.value||a.id!=="chatIn"))return false;
  if(document.querySelector("#focus,#vcall,#jarvis,#desk,#tourov,#nfBox,.sheet"))return false;
  const at=document.elementFromPoint(innerWidth/2,innerHeight/2);return !at||!!at.closest(".app")}
function mlTick(){if(!me)return;mlPaint();if(mlList.length&&Date.now()>lsGet(".mlNext",0)&&mlFree())mlOpen()}
/* straight to the right place, on the right day */
function mlGo(x){if(!x)return;mlShut();mlWait(10);
  if(x.k==="sleep"){ACT.cuSleep(x.d);const i=document.querySelector('#sleepForm [name="date"]');if(i&&i.value!==x.d){i.value=x.d;i.dispatchEvent(new Event("input",{bubbles:true}))}return}
  if(x.k==="reflect"){peek=null;tab="reflect";history.replaceState(null,"","#reflect");return ACT.rfOpen(x.d)}
  ACT.cuWater(x.d); /* opens Food on that day */
  if(x.k==="nums"){feOpen(x.id);const p=document.querySelector('[data-form="foodFix"] [name="p"]');if(p&&+find("food",x.id)?.kcal>0)p.focus()}
  else{const e=document.querySelector(x.k==="food"?'[data-form="food"] [name="label"]':"#main .glass");if(e){e.scrollIntoView({block:"center"});if(x.k==="food")e.focus({preventScroll:true})}}}
setInterval(mlTick,5e3);

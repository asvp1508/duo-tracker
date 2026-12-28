/* Sunday reset: the full-screen walkthrough itself. Your place is kept on this device, so closing halfway is fine. */
let SUNR=null; /* {k:week,i:step,kept:[to-do ids],w:[three wins],n:{c:cleared,p:given a day}} while it's open */
const sunKeep=()=>lsSet(".sunr",SUNR);
function sunOpen(){if(!me||!rlOpen||loading)return;const k=sunKey(),L=lsGet(".sunr",null),had=sunOf(k);
  SUNR=L&&L.k===k?L:{k,i:0,kept:[],w:[0,1,2].map(i=>had&&had.wins[i]?had.wins[i].t:""),n:{c:0,p:0}};sunDraw(true)}
function sunGone(){document.getElementById("sunr")?.remove();document.body.classList.remove("sunr-on")}
function sunClose(){SUNR=null;sunGone()}
function sunDraw(top){if(!SUNR)return;let el=document.getElementById("sunr");
  if(!el){el=document.createElement("div");el.id="sunr";el.tabIndex=-1;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label","Sunday reset");document.body.appendChild(el);document.body.classList.add("sunr-on");top=true}
  const i=SUNR.i,s=SUN_STEPS[i],N=SUN_STEPS.length,left=SUN_STEPS.slice(i).reduce((a,x)=>a+x.m,0);
  const h=`<header><div class="sun-in"><div class="row"><span class="mute grow">${s?`Step ${i+1} of ${N} · about ${left} min left`:"Done"}</span><button class="x" data-act="sunX" aria-label="Close">✕</button></div>
    <div class="sun-prog" aria-hidden="true">${SUN_STEPS.map((_,j)=>`<i class="${j<=i?"on":""}"></i>`).join("")}</div></div></header>
   <div class="sun-body"><div class="sun-in">${s?`<h1>${s.t}</h1>${s.h(SUNR)}`:sunEnd()}</div></div>
   ${s?`<footer><div class="sun-in row">${i?`<button data-act="sunGo" data-id="-1">Back</button>`:""}<span class="grow"></span><button class="go" data-act="sunGo" data-id="1">${i===N-1?"Finish":"Next"}</button></div></footer>`:""}`;
  if(el.dataset.h!==h){const y=el.querySelector(".sun-body")?.scrollTop||0;el.dataset.h=h;el.innerHTML=h;el.querySelector(".sun-body").scrollTop=top?0:y}
  if(top)el.focus({preventScroll:true})}
/* the last page */
function sunEnd(){const n=SUNR.n,w=(sunOf(SUNR.k)||{wins:[]}).wins,K=kqOf(S),t=today(),deb=DHARMA_ON&&parseD(t).getDay()===0&&kqStarted(K)&&!(kqW(K,kqWeekOf(t)).deb||{}).f;
  const did=[n.c?`${n.c} old to-do${n.c>1?"s":""} sorted`:"",n.p?`${n.p} thing${n.p>1?"s":""} given a day`:""].filter(Boolean).join(", ");
  return `<div class="sun-end"><span aria-hidden="true">🌅</span><h1>Your week is set</h1><p class="mute">${did?did+".":"You looked it all over."}</p>${w.length?`<ol>${w.map(x=>`<li>${esc(x.t)}</li>`).join("")}</ol>`:""}
   <div class="row"><button class="go" data-act="sunX">Close</button>${deb?`<button data-tab="dharma">Do the Dharma debrief too</button>`:""}</div></div>`}
function sunGo(d){if(!SUNR)return;const N=SUN_STEPS.length;
  if(d>0&&SUNR.i===N-1)return sunFinish();
  SUNR.i=Math.max(0,Math.min(N-1,SUNR.i+d));sunKeep();sunDraw(true)}
function sunFinish(){const k=SUNR.k,was=(sunOf(k)||{wins:[]}).wins,T=[...new Set(SUNR.w.map(x=>String(x||"").trim().slice(0,80)).filter(Boolean))].slice(0,SUN_WINS);
  SUNR.i=SUN_STEPS.length;lsSet(".sunr",null);
  change(()=>{const all={...(S.sunr||{}),[k]:{at:Date.now(),wins:T.map(t=>({t,d:(was.find(x=>x.t===t)||{}).d||0}))}};
    S.sunr=Object.fromEntries(Object.entries(all).sort((a,b)=>a[0]<b[0]?1:-1).slice(0,26))});
  document.getElementById("toast").style.display="none"; /* an Undo left from an earlier step would now undo finishing */
  sunDraw(true);burst(document.querySelector("#sunr .sun-end span"),true)}
/* one tap on a row: change it, count it, show the shorter list */
let sunWas=null; /* the counts before that tap, for Undo */
function sunDo(key,num,fn,msg,keep){if(!SUNR)return;sunWas={n:{...SUNR.n},kept:[...SUNR.kept]};SUNR.n[key]+=num;if(keep)SUNR.kept.push(keep);sunKeep();change(fn,msg);sunDraw()}
function sunUndo(){if(!SUNR||!sunWas)return;Object.assign(SUNR,sunWas);sunWas=null;sunKeep();sunDraw()}

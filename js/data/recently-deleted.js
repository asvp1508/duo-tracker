/* ================= Dec 19 batch 5: recently deleted + undo, search, sync dot, data size guard, Calendar sign-in kept,
   Canvas sync health, bug report, CSV export (faster loading lives in sw.js + firebase.json) ================= */
/* ---------- recently deleted ----------
   change() now notices anything that disappears from a list (to-dos, events, sessions, cards, money, goals…) and keeps a
   copy on this device for 14 days (localStorage .trash, newest 80). Settings → Recently deleted puts them back. */
const TRASH_DAYS=14,TRASH_N=80,TRASH_SKIP=new Set(["nudges","gcalDel","gotDuo","duoLogs","care","distr"]);
const trashGet=()=>(lsGet(".trash",[])||[]).filter(t=>Date.now()-t.at<TRASH_DAYS*864e5);
function trashDiff(before){try{const B=JSON.parse(before),out=[];for(const k in B){if(TRASH_SKIP.has(k)||!Array.isArray(B[k])||!Array.isArray(S[k]))continue;const ids=new Set(S[k].map(x=>x&&x.id));B[k].forEach(x=>{if(x&&typeof x==="object"&&x.id&&!ids.has(x.id))out.push({k,x,at:Date.now()})})}
  if(out.length)lsSet(".trash",out.concat(trashGet()).slice(0,TRASH_N))}catch(e){}}
const TRASH_L={todos:"To-do",events:"Calendar",time:"Session",sleep:"Sleep",food:"Food",sets:"Gym set",skills:"Skill",goals:"Goal",subjects:"Subject",cards:"Flashcard",money:"Money",saves:"Savings goal",cds:"Countdown",bets:"Bet",caps:"Letter",bucket:"Bucket list",moves:"Workout",combos:"Meal combo"};
const trashName=t=>{const x=t.x;return String(x.text||x.title||x.name||x.q||x.note||(t.k==="time"?(subj(x.subjectId)||{}).name||x.cat:"")||(x.amt?money(+x.amt):"")||(x.date?niceDate(x.date):"")||"Item").slice(0,80)};
function trashCard(){const L=trashGet();return `<section class="card wide"><h2>Recently deleted</h2><p class="mute" style="margin-top:-6px">Things you deleted on this device in the last ${TRASH_DAYS} days. Tap Restore to put one back.</p>${L.length?`<ul class="list">${L.slice(0,ui.trashAll?80:8).map((t,i)=>`<li><span class="grow"><span class="stag">${esc(TRASH_L[t.k]||t.k)}</span> ${esc(trashName(t))}<br><span class="mute" style="font-size:12px">deleted ${esc(agoTxt(t.at))}</span></span><button data-act="trashBack" data-id="${i}">Restore</button></li>`).join("")}</ul>${L.length>8&&!ui.trashAll?`<button class="linkb" data-act="trashAll">Show all ${L.length}</button>`:""}`:`<p class="mute" style="margin:0">Nothing deleted lately.</p>`}</section>`}

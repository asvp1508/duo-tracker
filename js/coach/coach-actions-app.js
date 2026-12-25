/* Coach actions on the app itself: timers, settings, theme and look, opening a tab, and (CO_ASK) things that reach
   your duo: a chat message, a nudge, a note on their Today. Those wait for your tap on Send; everything else
   happens right away with Undo. Kept by hand only: passcode, sign-in/accounts, backups/restore, erasing data. */
const CO_ASK=new Set(["chat","nudge","note"]);
const CO_TABN=()=>Object.fromEntries(TABS.flatMap(([k,n])=>[[k,k],[n.toLowerCase(),k]]));
const coWho=n=>{const ids=buddyIds(),k=String(n||"").trim().toLowerCase();return ids.find(id=>firstName(id).toLowerCase()===k||nameOf(id).toLowerCase()===k)||ids[0]||""};
let coPost=[];/* things to run after the change() (switch tab) */
Object.assign(CO_DO,{
  timer_start:(a,go)=>{const sid=coSid(a.subject),cat=sid?"Study":CATS.find(c=>c.toLowerCase()===String(a.category||"").toLowerCase())||"Study";if(go)startTimer(cat,sid);return "Start timer: "+(sid?subj(sid).name:cat)},
  timer_stop:(a,go)=>{if(!S.timer&&!S.paused)return null;if(go){if(S.timer)stopTimer(true);S.paused=null}return "Stop the timer"},
  settings:(a,go)=>{const L=[],n=(v,lo,hi)=>isFinite(+v)&&v!==""&&v!=null?Math.min(hi,Math.max(lo,+v)):null,set=(lab,val,fn)=>{if(val==null)return;L.push(lab+" "+val);if(go)fn(val)};
    set("Study goal",n(a.studyGoalMin,10,720),v=>S.studyGoal=Math.round(v));set("Sleep goal",n(a.sleepGoalH,4,12),v=>S.sleepGoal=v);
    set("Calories",n(a.kcal,800,6000),v=>S.foodGoal={...S.foodGoal,kcal:Math.round(v)});set("Protein",n(a.protein,0,400),v=>S.foodGoal={...S.foodGoal,p:Math.round(v)});
    set("Water",n(a.waterCups,1,30),v=>S.waterGoal=Math.round(v));set("Day starts at",n(a.dayStartHour,0,6),v=>S.dayStart=Math.round(v));
    set("Budget",n(a.budget,0,1e6),v=>S.budget=Math.round(v));if(a.unit==="kg"||a.unit==="lb")set("Unit",a.unit,v=>S.unit=v);
    if(typeof a.nick==="string"&&a.nick.trim())set("Name",a.nick.trim().slice(0,30),v=>S.nick=v);
    return L.length?"Settings: "+L.join(", "):null},
  water_set:(a,go)=>{const d=coD(a.date),n=Math.round(coNum(a.cups,0,30));if(a.cups==null||!isFinite(+a.cups))return null;if(go){S.water=S.water||{};S.water[d]=n}return "Water: "+n+" cup"+(n===1?"":"s")+(d!==today()?" · "+niceDate(d):"")},
  theme:(a,go)=>{const q=String(a.name||"").trim().toLowerCase(),k=Object.keys(THEMES).find(k=>k===q||String(THEMES[k].name||"").toLowerCase()===q)||Object.keys(THEMES).find(k=>String(THEMES[k].name||"").toLowerCase().includes(q));
    if(!q||!k||(/^s-\d+$/.test(k)&&!seasonOwned(k)))return null;if(go){S.theme=k;if(S.shuffle)S.shuffle=""}return "Theme: "+(THEMES[k].name||k)},
  look:(a,go)=>{const k=a.look==="quest"?"full":a.look,n={clean:"Clean",full:"Quest",classic:"Classic"}[k];if(!n)return null;if(go)S.look=k;return n+" look"},
  open:(a,go)=>{const k=CO_TABN()[String(a.tab||"").trim().toLowerCase()];if(!k)return null;if(go)coPost.push(()=>{tab=k;history.replaceState(null,"","#"+k);render();scrollTo(0,0)});return "Open "+Object.fromEntries(TABS)[k]},
  chat:(a,go)=>{const t=String(a.text||"").trim().slice(0,1000),b=coWho(a.to);if(!t||!b||chatOff())return null;if(go&&!chatSend(t,a.important?{u:1}:undefined))throw 0;return (a.important?"❗ ":"")+"Text "+firstName(b)+": "+t},
  nudge:(a,go)=>{const t=String(a.text||"").trim().slice(0,80),b=coWho(a.to);if(!t||!b)return null;if(go){S.nudges=[...S.nudges,{to:b,text:t,at:Date.now()}].slice(-20);save()}return "Nudge "+firstName(b)+": "+t},
  note:(a,go)=>{const t=String(a.text||"").trim().slice(0,400),b=coWho(a.to);if(!t||!b)return null;if(go){careAdd(b,t,!!a.gentle);save()}return "Note on "+firstName(b)+"'s Today: "+t}});

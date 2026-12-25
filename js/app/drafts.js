/* Unsent text is never lost. Whatever you type in a form box is kept as a draft and put back after any redraw. Messages and notes
   are also kept on this device for 3 days, so they survive leaving the tab, the passcode screen, a reload or Android closing the app.
   Sending or cancelling clears the draft. Reflect is left out (it saves itself, encrypted) and so are passcodes and keys. */
const DR={who:"",m:{}},DR_KEEP=3*864e5;
const DR_BOX="textarea,select,input:not([type=password]):not([type=hidden]):not([type=file]):not([type=radio]):not([type=button])";
function drLoad(){if(DR.who===me)return;DR.who=me;DR.m={};if(!me)return;const L=lsGet(".drafts",{}),n=Date.now();for(const k in L)if(L[k]&&n-L[k].t<DR_KEEP)DR.m[k]=L[k]}
let drT=0;
function drStore(){clearTimeout(drT);drT=0;if(!me||DR.who!==me)return;const o={};for(const k in DR.m)if(DR.m[k].keep)o[k]=DR.m[k];lsSet(".drafts",o)}
const drSoon=()=>{if(!drT)drT=setTimeout(drStore,250)};
/* which form: its name plus its hidden fields (who it's to, which item), so a draft can't land in someone else's box */
const drForm=f=>f&&f.dataset.form?tab+"|"+f.dataset.form+"|"+(f.dataset.form==="chat"?buddyIds().join():[...f.querySelectorAll("input[type=hidden]")].map(h=>h.value).join()):"";
function drKey(el){if(!el||!el.matches||!el.matches(DR_BOX)||peek||tab==="reflect"||!el.closest("#main"))return "";
  const f=el.closest("form[data-form]"),n=el.name||el.id;if(!f||!n||(el.id==="chatIn"&&ui.chatEdit)||f.querySelector("[type=password]"))return "";
  return drForm(f)+"|"+n}
const drTick=el=>el.type==="checkbox",drVal=el=>drTick(el)?el.checked:el.value,drDef=el=>el.matches("select")?([...el.options].find(o=>o.defaultSelected)||el.options[0]||{value:""}).value:el.id==="chatIn"||el.id==="coIn"?"":drTick(el)?el.defaultChecked:el.defaultValue;
function drSave(el){const k=drKey(el);if(!k)return;drLoad();const v=drVal(el),d=drDef(el);
  if(v===d)delete DR.m[k];
  else DR.m[k]={v,d,t:Date.now(),keep:/^(textarea|text)$/.test(el.type)&&!el.form.querySelector("input[type=hidden][name=id]")};
  drSoon()}
function drDrop(f){const p=drForm(f);if(!p)return;drLoad();for(const k in DR.m)if(k.startsWith(p+"|"))delete DR.m[k];drStore()}
function drPut(){if(!me||!rlOpen||peek)return;drLoad();
  document.querySelectorAll("#main form[data-form]").forEach(f=>f.querySelectorAll(DR_BOX).forEach(el=>{
    const r=DR.m[drKey(el)];if(!r||drVal(el)===r.v||drDef(el)!==r.d)return;
    if(drTick(el)){el.checked=r.v;return}
    if(el.matches("select")&&![...el.options].some(o=>o.value===r.v))return;
    el.value=r.v;if(el.id==="chatIn"){ui.chatDraft=r.v;chatGrow(el)}else if(el.id==="coIn")ui.coDraft=r.v}))}
/* leaving a tab: half-picked dates, numbers and edits start fresh next time, written text stays */
function drLeave(t){for(const k in DR.m)if(!DR.m[k].keep&&k.startsWith(t+"|"))delete DR.m[k]}
document.addEventListener("input",e=>drSave(e.target));
document.addEventListener("submit",e=>{if(e.target.closest("#main"))drDrop(e.target)},true);
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#main form [data-act]");if(b&&/cancel/i.test(b.dataset.act))drDrop(b.form)},true);
addEventListener("pagehide",()=>{if(drT)drStore()});document.addEventListener("visibilitychange",()=>{if(document.hidden&&drT)drStore()});

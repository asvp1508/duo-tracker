/* ---------- when a save doesn't get through ----------
   SAVE_BAD = why the last save failed: "net" (no answer in time, or the connection dropped), "big" (over the cloud's size limit),
   "full" (the free daily allowance is used up), "denied", or the error itself. Empty while saves work. The header says it in words, so a
   screenshot is enough to know what's wrong. Texts don't go this way (chat/deliver.js), so they can work while this doesn't. */
let SAVE_BAD="";
function saveWhy(e){const c=String(e&&e.code||""),m=String(e&&e.message||e||"");
  if(/^(timeout|unavailable|deadline-exceeded|cancelled|aborted)$/.test(c)||/client is offline|network/i.test(m))return "net";
  if(c==="invalid-argument"&&/longer than|too large|exceeds|maximum/i.test(m))return "big";
  return {"resource-exhausted":"full","permission-denied":"denied"}[c]||(c||m||"unknown").slice(0,60)}
const SAVE_TXT={net:["no answer","The cloud didn't answer. Duo keeps trying by itself."],big:["data too big","Your main record is over the cloud's 1 MB limit. See Settings → Storage."],
  full:["daily limit reached","The free daily limit is used up. It starts over at 3 AM Eastern."],denied:["not allowed","The cloud refused the save. Close Duo and open it again."]};
const saveTxt=()=>SAVE_TXT[SAVE_BAD]||[SAVE_BAD,"Error: "+SAVE_BAD+"."];
const saveBadWord=()=>`Saved on this device, sync failed (${saveTxt()[0]})`;
/* what the header says once we know the server answers. Never "Synced" while something here still isn't saved. */
const syncWord=()=>saving||saveT?"Saving…":!isDirty()?"Synced":SAVE_BAD&&SAVE_BAD!=="net"?saveBadWord():"Saving…";
/* the server just answered: a save that failed on the connection goes again now, not when its wait is over */
function saveAgain(){if(SAVE_BAD==="net"&&!saving)flushNow()}
/* tapping the red words says what's wrong and tries again */
function saveTap(){if(SAVE_BAD&&isDirty()){toast("Not saved to the cloud yet. "+saveTxt()[1]+" Your changes are safe on this device.");flushNow()}}

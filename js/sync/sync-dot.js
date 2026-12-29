/* ---------- sync dot ----------
   The header word ("Synced", "Saving…", "Offline…") now has a coloured dot: green synced, amber saving or
   reconnecting, red when saving to the cloud failed. Tap it for the details. */
function syncKind(t){return /fail|full|limit|isn't allowed|stopped|Too big/i.test(t)?"bad":/Synced/.test(t)?"ok":"busy"}
function syncPaint(){const el=document.getElementById("sync");if(!el)return;const t=el.textContent,k=syncKind(t);if(el.dataset.k!==k){el.dataset.k=k;el.classList.remove("ok","busy","bad");el.classList.add("sd",k)}el.title=k==="ok"?"Everything's saved to the cloud":k==="bad"?"Saved on this device only. Tap to retry":"Working on it"}
new MutationObserver(syncPaint).observe(document.getElementById("sync"),{childList:true,characterData:true,subtree:true});syncPaint();

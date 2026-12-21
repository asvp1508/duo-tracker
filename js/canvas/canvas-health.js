/* ---------- Canvas sync health ----------
   If Canvas is set up but hasn't synced for 12+ hours (or the last try failed), Today and Calendar say so with the
   error and a retry button, instead of failing quietly. */
function canvasHealth(){if(peek||!(helperOk(S.canvasHelper)||S.canvasCal))return "";const last=S.canvasLast||0,age=Date.now()-last;if(age<12*36e5&&!canvasErr)return "";if(!canvasErr&&age<24*36e5)return "";
  return `<section class="card wide row cvwarn"><span class="grow">⚠️ <b>Canvas hasn't synced ${last?"since "+esc(agoTxt(last)):"yet"}.</b>${canvasErr?`<br><span class="mute">${esc(canvasErr)}</span>`:""}</span><button class="go" data-act="cvRetry">Try again</button></section>`}

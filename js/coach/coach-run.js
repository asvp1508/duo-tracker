/* Runs what the coach asked for. Changes to your own stuff happen at once, all in one change() so a single Undo takes
   them all back (deletions also land in Recently deleted). Things that reach your duo (CO_ASK) stay on the reply as
   a "Send?" card until you tap Send. say: your own toast text ("" for none), used by js/voice and js/jarvis.
   A coach reply (r "m") never switches the page you're on: coStay turns that into buttons under the reply. */
function coStay(m){const T=Object.fromEntries(TABS),L=(m.acts||[]).map(a=>a.type==="open"?CO_TABN()[String(a.tab||"").trim().toLowerCase()]:a.type==="plan"?"today":"");
  const go=[...new Set(L)].filter(k=>k&&k!=="coach"&&T[k]),acts=(m.acts||[]).filter(a=>a.type!=="open");m.acts=acts.length?acts:undefined;if(go.length)m.go=go}
const coGoHTML=m=>m.go&&m.go.some(k=>CO_TABN()[k])?`<div class="row" style="margin-top:8px">${m.go.filter(k=>CO_TABN()[k]).map(k=>`<button data-tab="${esc(k)}">Go to ${esc(Object.fromEntries(TABS)[k]||k)}</button>`).join("")}</div>`:"";
function coApply(m,say){if(m.r==="m")coStay(m);const acts=m.acts||[],auto=acts.filter(a=>!CO_ASK.has(a.type)),ask=acts.filter(a=>CO_ASK.has(a.type)&&coLabel(a));
  m.acts=ask.length?ask:undefined;const n=auto.map(coLabel).filter(Boolean).length;if(!n)return;
  coPost=[];const did=[];
  change(()=>{auto.forEach(a=>{try{const l=CO_DO[a.type](a,true);if(l)did.push(l)}catch(e){}})},say??"Krishna did "+(n>1?n+" things":"it")+". Tap Undo if that's wrong.");
  m.did=did;const post=coPost;coPost=[];if(m.r!=="m")setTimeout(()=>post.forEach(f=>{try{f()}catch(e){}}),0)}
function coSendAsk(i){const m=CO_.msgs[+i];if(!m||m.done||!m.acts)return;let ok=0,bad=0;
  const own=m.acts.filter(a=>!CO_ASK.has(a.type));if(own.length)change(()=>own.forEach(a=>{try{CO_DO[a.type](a,true)?ok++:bad++}catch(e){bad++}}));
  m.acts.filter(a=>CO_ASK.has(a.type)).forEach(a=>{try{CO_DO[a.type](a,true)?ok++:bad++}catch(e){bad++}});
  if(ok){m.done=true;coSave()}coRender();if(bad&&!ok)return;toast(ok?"Sent":"Nothing to send")}
const coDidHTML=m=>m.did&&m.did.length?`<div class="coacts codid"><b>✓ Done</b><ul>${m.did.map(l=>`<li>${esc(l)}</li>`).join("")}</ul></div>`:"";

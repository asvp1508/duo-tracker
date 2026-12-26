/* ---------- talk to Duo: the box that opens (Dec 24) ----------
   VO = what's on screen, or null when closed: {st:"listen"|"rec"|"think"|"done"|"err"|"idle", heard, did:[lines], say, ask:[actions for your
   duo], sent, mark: the undo copy from before this one, mic, past: earlier turns,
   plan: true while you say your day (js/today/day-plan.js)}. Your own stuff is saved at once with Undo, like the Coach;
   a message to your duo waits for Send. Only the top part redraws, so the typing box keeps what you're typing. */
let VO=null;
const VO_MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>';
const VO_EX=["Add water","Slept at 1, woke up at 8","Had two dosas and a chai","Remind me to email my teacher tomorrow","Start a timer for "];
const voEx=()=>{const s=S.subjects[0];return VO_EX.map((x,i)=>i===4?x+(s?s.name:"studying"):x)};
const VO_ERR={"no-speech":"I didn't hear anything. Tap the mic and try again.","not-allowed":"The mic is blocked. Allow it for this site in your browser settings, or type it below.",none:"This browser can't use the mic here. You can type it below."};
function voBody(){const x=VO,mic=(l,c)=>`<button type="button" class="vomic ${c||""}" data-act="voMic" aria-label="${l}">${VO_MIC}</button>`,q=x.heard?`<p class="voheard">“${esc(x.heard)}”</p>`:"";
  if(x.st==="listen"||x.st==="rec")return mic("Done talking","on")+(q||`<p class="voheard mute">${x.on?"Listening…":"Starting the mic…"}</p>`)+`<p class="mute">${x.plan?(q?"Take your time. ":"Say everything you need to do, like “"+esc(x.ex)+"”. ")+"Tap the mic when you're done.":x.st==="rec"?"Stops when you go quiet, or tap the mic when you're done.":"Try “"+esc(x.ex)+"”"}</p>`;
  if(x.st==="think")return `<div class="codots" aria-hidden="true"><i></i><i></i><i></i></div>${q||`<p class="voheard mute">Working it out…</p>`}`;
  const did=x.did&&x.did.length?`<ul class="vodid">${x.did.map(l=>`<li>✓ ${esc(l.replace(/\b\d\d:\d\d\b/g,t=>hm(toMin(t))))}</li>`).join("")}</ul>`:"";
  const ask=x.ask&&x.ask.length?`<div class="voask"><ul>${x.ask.map(a=>`<li>${esc(coLabel(a)||"")}</li>`).join("")}</ul>${x.sent?`<b>✓ Sent</b>`:`<button type="button" class="go" data-act="voSend">Send</button>`}</div>`:"";
  return q+did+(x.say?`<p class="vosay">${esc(x.say)}</p>`:"")+ask+(x.key?`<button type="button" class="go" data-act="voKey">Open Krishna</button>`:"")
    +`<div class="row vobtns">${mic("Talk","sm")}${did&&x.mark?`<button type="button" data-act="voUndo">Undo</button>`:""}</div>`
    +(x.st==="idle"?`<p class="mute">Say things like ${voEx().slice(0,3).map(e=>"“"+esc(e)+"”").join(", ")}.</p>`:"")}
function voPaint(){const el=document.getElementById("voice");if(VO&&el)el.querySelector(".vobody").innerHTML=voBody()}
function voSet(o){Object.assign(VO,{heard:"",did:null,say:"",ask:null,sent:false,key:false,mark:null},o);clearTimeout(voSet.t);voPaint();
  /* a finished log clears itself away; anything that needs you stays */
  if(o.st==="done"&&VO.did&&!VO.ask&&!VO.stay)voSet.t=setTimeout(()=>{const i=document.getElementById("voIn");if(!(i&&i.value))voClose()},5e3)}
function voClose(){clearTimeout(voSet.t);if(VO&&VO.mic)VO.mic.cancel();VO=null;const el=document.getElementById("voice");if(el)el.remove()}
function voOpen(plan){if(VO||JV||!me||!rlOpen||peek)return;VO={past:[],plan:!!plan,ex:plan?DP_EX:voEx()[Math.floor(Math.random()*5)]};coLoad();
  const el=document.createElement("div");el.id="voice";el.setAttribute("role","dialog");el.setAttribute("aria-label","Talk to Duo");
  el.innerHTML=`<div class="vobox"><button type="button" class="vox" data-act="voClose" aria-label="Close">✕</button><div class="vobody" aria-live="polite"></div>
   <form class="row" data-form="voType" autocomplete="off"><input id="voIn" name="t" class="grow" maxlength="500" placeholder="Or type it" aria-label="Type it instead" enterkeyhint="send"><button>Go</button></form>
   <button type="button" data-act="jvOpen">Have a real conversation</button>
   <label class="voauto"><input type="checkbox" id="voAuto"${lsGet(".voAuto",0)?" checked":""}> Start listening when I open Duo</label>${hwRow()}</div>`;
  document.body.appendChild(el);voHear()}

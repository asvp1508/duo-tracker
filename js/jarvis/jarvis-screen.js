/* ---------- Talk with Duo: the screen (Dec 24) ---------- */
function jvPaint(){const x=JV,el=document.getElementById("jarvis");if(!x||!el)return;el.dataset.st=x.st;el.classList.toggle("kr",krOn());
  const o=x.offer,yn=o&&(o.acts||o.send)&&x.st!=="think",hint=x.note&&x.st!=="think"?x.note:x.live&&chimeCtx&&chimeCtx.state!=="running"?"Tap anywhere to hear me out loud":{say:x.live?"Just talk to cut in":"Tap the orb to cut in",listen:x.on?"Listening…":"Starting the mic…",think:"One second…",rest:"Tap the orb to talk"}[x.st];
  el.querySelector(".jvtext").innerHTML=(x.heard?`<p class="jvheard">${esc(hwClean(x.heard)||x.heard)}</p>${krHelp(x.heard)}`:"")+(x.did&&x.did.length?`<ul class="vodid">${x.did.map(l=>`<li>✓ ${esc(l.replace(/\b\d\d:\d\d\b/g,t=>hm(toMin(t))))}</li>`).join("")}</ul>`:"")
    +`<p class="jvsay" aria-live="polite">${esc(x.say)}</p>`+(krOn()?krCards(x.say):"")+(yn?`<div class="row jvyn"><button type="button" class="go" data-act="jvYes">Yes</button><button type="button" data-act="jvNo">No</button></div>`:"")+(x.key?`<button type="button" class="go" data-act="jvKey">Open Krishna</button>`:"");
  el.querySelector(".jvhint").textContent=hint}
const jvPick=()=>{const L=jvVoices(),v=krOn()?null:jvVoice(),live=lvWanted()&&!krOn();return krOptions()+(CO_.key?`<optgroup label="Duo">${LV_VOICES.map(([k,n])=>`<option value="live:${k}"${live&&lvVoice()===k?" selected":""}>${esc(n)}</option>`).join("")}</optgroup>`:"")+`<optgroup label="Basic, slower"><option value="off"${lsGet(".jvMute",0)?" selected":""}>No voice, just words</option>`+L.map(o=>`<option value="${esc(o.voiceURI)}"${!live&&!lsGet(".jvMute",0)&&v&&v.voiceURI===o.voiceURI?" selected":""}>${esc(o.name.replace(/^(?:Microsoft|Google) /,""))}</option>`).join("")+"</optgroup>"};
function jvOpen(auto){if(JV||!me||!rlOpen||peek||vc)return;if(VO)voClose();coLoad();document.getElementById("jarvis")?.remove();const morning=!jvLate()&&new Date().getHours()<12&&lsGet(".jvDay","")!==today();lsSet(".jvDay",today());
  JV={morning:morning&&auto!=="hey",hey:auto==="hey",ear:auto==="hey"?hwTake():null,st:"rest",say:"",heard:"",did:null,offer:null,asked:new Set(),past:[],log:[],mic:null,hush:null,quiet:0};
  const el=document.createElement("div");el.id="jarvis";el.classList.toggle("kr",krOn());el.setAttribute("role","dialog");el.setAttribute("aria-label",krOr("Talk with Krishna","Talk with Duo"));
  el.innerHTML=`<button type="button" class="vox" data-act="jvClose" aria-label="Close">✕</button>
   <button type="button" class="jvorb" data-act="jvOrb" aria-label="Talk">${krFace("krorb")}<canvas></canvas></button><p class="jvhint mute"></p><div class="jvtext"></div>
   <form class="row" data-form="jvType" autocomplete="off"><input id="jvIn" name="t" class="grow" maxlength="500" placeholder="Or type it" aria-label="Type it instead" enterkeyhint="send"><button>Go</button></form>
   <div class="jvset"><label>Voice <select id="jvVoice">${jvPick()}</select></label><label><input type="checkbox" id="jvAuto"${lsGet(".jvAuto",0)?" checked":""}> Talk to me the first time I open Duo each day</label>${hwRow()}</div>`;
  document.body.appendChild(el);jvOrb(el.querySelector("canvas"));el.querySelector(".jvorb").focus({preventScroll:true});
  /* browsers stay silent until you've tapped something */
  const ua=navigator.userActivation;if(auto&&auto!=="hey"&&ua&&!ua.hasBeenActive){JV.say="Tap the orb and I'll catch you up.";JV.fresh=true;jvPaint()}else jvStart()}
async function jvStart(){const x=JV;x.fresh=false;sndCtx();
  /* a new device hasn't got the key yet: give it a moment to arrive */
  if(!CO_.key&&!CO_.loaded){x.st="think";jvPaint();for(let i=0;i<8&&!CO_.key&&!CO_.loaded;i++)await new Promise(r=>setTimeout(r,150));if(JV!==x)return;const s=document.getElementById("jvVoice");if(s)s.innerHTML=jvPick()}
  x.first=jvOffer(x.asked);if(lvWanted()){x.st=x.ear?"listen":"think";if(x.ear){x.on=true;x.ear.on=f=>jvBeat(Math.min(.8,lvLoud(f)*6))}jvPaint();const ok=await lvStart(x);if(JV!==x||ok)return;x.basic=true}
  if(x.hey){x.first=null;const m=x.ear;x.ear=null;if(m){x.st="listen";x.on=true;jvPaint();const w=CO_.key?await wkRest(x,m):"";m.stop();if(JV!==x)return;if(w)return jvHear("",w)}return jvTell(krOr("I am here.","Yeah?"))}
  x.offer=x.first;const say=jvHello()+" "+(x.offer?x.offer.q:krOr("What is on your mind?","What do you need?"));jvPast("(opened the app to talk)",say);jvTell(say)}
function jvClose(){if(!JV)return;jvStop(JV);JV=null;document.getElementById("jarvis")?.remove()}
/* mornings only, until you've talked or closed it */
const jvCard=()=>peek||new Date().getHours()>=12||jvLate()||lsGet(".jvDay","")===today()?"":`<section class="card wide row jvcard"><span class="grow"><b>${krOr("Talk with Krishna","Talk with Duo")}</b><br><span class="mute">Hear your morning out loud and just answer back.</span></span><button class="go" data-act="jvOpen">Start</button><button class="x" data-act="jvSkip" aria-label="Not today">✕</button></section>`;

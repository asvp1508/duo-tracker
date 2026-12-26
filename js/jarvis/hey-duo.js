/* ---------- "Hey Duo" (Dec 25) ----------
   While Duo is open on screen, saying "hey Duo" opens Talk with Duo, and "hey Duo, add two waters" does it straight away.
   The listening is done by the browser's own speech model ON this device (processLocally), so nothing you say is sent
   anywhere until you've said "hey Duo". Browsers without that model (phones, for now) don't get the switch: it never falls
   back to a speech service. Off until you switch it on, per device (.heyDuo).
   HW = {rec, st: "off"|"get"|"on"|"no", tail, busy: mic tracks other features hold} */
const HW={rec:null,st:"off",hit:false,tracks:new Set(),fails:0,t:0};
const HW_SR=window.SpeechRecognition||window.webkitSpeechRecognition,HW_OPT={langs:["en-US"],processLocally:true};
const hwCan=()=>!!(HW_SR&&typeof HW_SR.available==="function"&&typeof HW_SR.install==="function");
/* how "Duo" comes out of speech to text. "Hey do" and "hey dude" are left out: people really say those. */
const HW_RE=/\b(?:hey|hay|hi|yo|ok|okay)[\s,.!]+(?:the )?(?:duos?|dual|duel|duo's|do oh|due oh|doo oh|dewo)\b[\s,.!?]*(.*)$/i;
/* the speech model sometimes gets stuck and writes one word over and over: keep it once, and drop its own name from what follows */
const hwClean=t=>String(t||"").replace(/\b([\w']+)(?:[\s,.!?]+\1\b){2,}/gi,"$1").replace(/^(?:(?:hey|hi|ok|okay|yo)?[\s,.!?]*\b(?:duos?|dual|duel)\b[\s,.!?]*)+/i,"").trim().slice(0,300);
const hwHear=t=>{const m=HW_RE.exec(String(t||"").trim());return m?{rest:hwClean(m[1])}:null};
/* other features using the mic (a call, a voice note, a video) come first */
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){const md=navigator.mediaDevices,real=md.getUserMedia.bind(md);
  md.getUserMedia=async c=>{const a=c&&c.audio;if(a){HW.asking=Date.now();hwStop()}try{const s=await real(c);if(a)s.getAudioTracks().forEach(t=>HW.tracks.add(t));return s}finally{if(a)HW.asking=0}}}
const hwMicBusy=()=>{HW.tracks.forEach(t=>{if(t.readyState==="ended")HW.tracks.delete(t)});return HW.tracks.size>0||!!HW.asking};
const hwWant=()=>!!lsGet(".heyDuo",0)&&hwCan()&&!!me&&rlOpen&&!peek&&!document.hidden&&!JV&&!VO&&!vc&&!hwMicBusy();
function hwStop(){const r=HW.rec;HW.rec=null;HW.hit=false;clearTimeout(HW.t);clearTimeout(HW.end);if(r)try{r.abort()}catch(e){}hwDot()}
function hwDot(){const b=document.getElementById("voBtn"),on=!!HW.rec;if(!b||b.classList.contains("hw")===on)return;b.classList.toggle("hw",on);b.title=on?'Listening for "hey Duo" (on this device only)':"Talk to Duo (V)"}
/* runs every second and after a redraw: starts, stops or restarts to match what's going on */
async function hwTick(){if(HW.hit)return;if(!hwWant()){if(HW.rec)hwStop();return}if(HW.rec||HW.wait||Date.now()<(HW.next||0))return;
  if(HW.st!=="on"){HW.wait=true;let a="";try{a=await HW_SR.available(HW_OPT)}catch(e){}HW.wait=false;if(a!=="available"){HW.next=Date.now()+3e4;return}HW.st="on";if(!hwWant()||HW.rec)return}
  const r=HW.rec=new HW_SR(),t0=Date.now();r.lang="en-US";r.continuous=true;r.interimResults=true;r.processLocally=true;
  try{if(window.SpeechRecognitionPhrase)r.phrases=[new SpeechRecognitionPhrase("hey Duo",3)]/* a strong push, or "Duo" alone, makes it hear Duo in silence */}catch(e){}
  r.onresult=e=>{if(HW.rec!==r)return;const txt=[...e.results].slice(HW.hit?HW.from:e.resultIndex).map(x=>x[0].transcript.trim()).join(" "),h=hwHear(txt);if(h){if(!HW.hit)HW.from=e.resultIndex;hwGot(h.rest)}};
  r.onerror=e=>{if(HW.rec!==r)return;if(e.error==="not-allowed"||e.error==="service-not-allowed"){hwSet(false);toast('The mic is blocked, so "hey Duo" is off. Allow the mic for this site and switch it on again.')}
    else if(e.error==="phrases-not-supported"||e.error==="language-not-supported")HW.st="off"};
  /* it stops by itself now and then; start again, slower if it keeps failing */
  r.onend=()=>{if(HW.rec!==r)return;if(HW.hit)return hwDone();HW.rec=null;HW.fails=Date.now()-t0<2e3?HW.fails+1:0;HW.next=Date.now()+Math.min(6e4,250*2**HW.fails);hwDot();setTimeout(hwTick,300)};
  try{r.start();hwDot()}catch(e){HW.rec=null;HW.next=Date.now()+5e3}}
/* heard it: open at once, and wait for the end of the sentence before anything else listens */
function hwGot(rest){if(!HW.hit){HW.hit=true;ping("alert");jvOpen("hey");if(!JV)return hwStop();HW.x=JV;HW.tail=null;HW.end=setTimeout(hwDone,7e3)}
  if(JV!==HW.x)return hwStop();if(rest===HW.tail)return;JV.heard=HW.tail=rest;jvPaint();clearTimeout(HW.t);HW.t=setTimeout(hwDone,rest?900:650)}
function hwDone(){const x=HW.x,rest=HW.tail||"";HW.x=null;HW.tail="";hwStop();if(!x||JV!==x)return;x.queue=rest||x.queue;x.hold=false}
/* the switch. The first time, the browser downloads its speech model (once). */
async function hwSet(on){lsSet(".heyDuo",on?1:0);if(!on)hwStop();else{HW.st="get";hwPaint();let ok=false;
    try{const a=await HW_SR.available(HW_OPT);ok=a==="available"||a!=="unavailable"&&await HW_SR.install(HW_OPT)}catch(e){}
    if(!ok&&lsGet(".heyDuo",0)){lsSet(".heyDuo",0);toast('This browser can\'t listen for "hey Duo" on the device. Chrome on a laptop can.')}HW.st=ok?"on":"off";HW.next=0}
  hwPaint();hwTick()}
const hwRow=()=>hwCan()?`<label class="hwrow"><input type="checkbox" class="hwbox"${lsGet(".heyDuo",0)?" checked":""}> <span>${hwText()}</span></label>`:"";
const hwText=()=>HW.st==="get"?"Getting the speech model, one time only…":'Open when I say "hey Duo"';
function hwPaint(){document.querySelectorAll(".hwrow").forEach(l=>{l.querySelector("input").checked=!!lsGet(".heyDuo",0);l.querySelector("span").textContent=hwText()})}

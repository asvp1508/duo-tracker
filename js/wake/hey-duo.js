/* ---------- "Hey Duo" and "hey Krishna" (Dec 25, own listener since Dec 26) ----------
   While Duo is open on screen, saying either one opens Talk with Duo, and "hey Duo, add two waters" does it straight away.
   A small model on this device listens for just those (js/wake/ear): no speech service, and nothing leaves the device until
   it's heard. Off until you switch it on, per device (.heyDuo).
   HW = {mic: while listening, st: ""|"get"|"on"|"no", part: download so far, tracks: mics other features hold} */
const HW={mic:null,st:"",part:0,tracks:new Set(),next:0,fails:0,strong:0};
const HW_SURE=.6;/* two sure pieces in a row: a single one is too easy to fool */
const hwCan=()=>!!(HW.realMic&&window.AudioWorkletNode&&window.WebAssembly&&window.Worker);
/* its own name at the start of what you said */
const hwClean=t=>String(t||"").replace(/^(?:\s*(?:hey|hay|hi|yo|ok|okay)[\s,.!]+(?:duos?|dual|duel|do|krishnaa?|krisna|crishna|christna)\b[\s,.!?]*)+/i,"").trim();
/* other features using the mic (a call, a voice note, a video) come first */
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){const md=navigator.mediaDevices,real=HW.realMic=md.getUserMedia.bind(md);
  md.getUserMedia=async c=>{const a=c&&c.audio;if(a){HW.asking=Date.now();hwStop()}try{const s=await real(c);if(a)s.getAudioTracks().forEach(t=>HW.tracks.add(t));return s}finally{if(a)HW.asking=0}}}
const hwMicBusy=()=>{HW.tracks.forEach(t=>{if(t.readyState==="ended")HW.tracks.delete(t)});return HW.tracks.size>0||!!HW.asking};
/* a talk that went quiet and turned its mic off can be woken too */
const hwWant=()=>!!lsGet(".heyDuo",0)&&hwCan()&&!!me&&rlOpen&&!peek&&!document.hidden&&(!JV||JV.st==="rest")&&!VO&&!vc&&!hwMicBusy();
function hwStop(){const m=HW.mic;HW.mic=null;HW.strong=0;if(m)m.stop();hwDot()}
function hwDot(){const b=document.getElementById("voBtn"),on=!!HW.mic;if(!b||b.classList.contains("hw")===on)return;b.classList.toggle("hw",on);b.title=on?'Listening for "hey Krishna" or "hey Duo" (on this device only)':"Talk to Duo (V)"}
/* runs every second and after a redraw: starts, stops or restarts to match what's going on */
async function hwTick(){if(!hwWant()){if(HW.mic)hwStop();return}
  if(HW.mic){if(!HW.mic.alive())hwStop();return}if(HW.wait||HW.st==="get"||Date.now()<HW.next)return;HW.wait=true;
  try{const w=await wkEar();HW.st="on";
    if(hwWant()){const m=await wkMic();if(!hwWant())m.stop();else{HW.mic=m;HW.fails=0;w.postMessage("clear");hwFeed(w,m);hwDot();if(lvWanted())lvModels()}}}
  catch(e){HW.next=Date.now()+Math.min(6e4,2e3*2**HW.fails++);
    if(e==="blocked"){hwSet(false);toast('The mic is blocked, so "hey Krishna" and "hey Duo" are off. Allow the mic for this site and switch it on again.')}}
  HW.wait=false}
/* two 40 ms pieces at a time go to the listener; skip some if the device can't keep up */
function hwFeed(w,m){let half=null,owed=0;w.onmessage=e=>{owed=Math.max(0,owed-1);if(HW.mic===m&&e.data.score!==undefined)hwScore(e.data.score)};
  m.on=f=>{if(!half){half=f;return}const o=new Float32Array(1280);o.set(half.subarray(0,640));o.set(f.subarray(0,640),640);half=null;if(owed<12){owed++;w.postMessage(o,[o.buffer])}}}
function hwScore(p){HW.strong=p>HW_SURE?HW.strong+1:0;if(HW.strong>1)hwGot()}
/* heard it: open at once and hand over the open mic, with the words so far */
function hwGot(){const m=HW.mic;if(!m||!hwWant())return;HW.mic=null;HW.strong=0;m.on=null;hwDot();const log=JV?JV.log:[];if(JV)jvClose();ping("alert");m.keep=500;m.last.splice(0,m.last.length-32);HW.give=m;jvOpen("hey");if(HW.give){HW.give=null;m.stop()}else JV.log=log}
/* the talk takes the mic from here */
const hwTake=()=>{const m=HW.give;HW.give=null;return m||null};
/* the switch. The first time, it downloads the listener (once). */
function hwSet(on){lsSet(".heyDuo",on?1:0);HW.next=HW.fails=0;if(!on){hwStop();if(HW.st==="get")HW.st=""}else if(HW.st!=="on"){HW.st="get";HW.part=0;
    wkEar(p=>{HW.part=p;hwPaint()}).then(()=>{if(HW.st==="get"){HW.st="on";toast('Ready. Say "hey Krishna" or "hey Duo" any time Duo is on your screen.')}hwPaint();hwTick()},()=>{if(HW.st!=="get")return;HW.st="";hwSet(false);toast('Couldn\'t get the listener for "hey Krishna". Check your connection and switch it on again.')})}
  hwPaint();if(on)hwTick()}
const hwRow=()=>hwCan()?`<label class="hwrow"><input type="checkbox" class="hwbox"${lsGet(".heyDuo",0)?" checked":""}> <span>${hwText()}</span></label>`:"";
const hwText=()=>HW.st==="get"?`Getting the listener, one time only… ${Math.round(HW.part*100)}%`:'Open when I say "hey Krishna" or "hey Duo"';
function hwPaint(){document.querySelectorAll(".hwrow").forEach(l=>{l.querySelector("input").checked=!!lsGet(".heyDuo",0);l.querySelector("span").textContent=hwText()})}

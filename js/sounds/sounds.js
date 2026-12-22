/* ---------- Sounds (per device, made with Web Audio so there are no files to load) ----------
   Browsers only let a page play sound after a tap or key, so the first tap anywhere unlocks it (and plays a silent
   blip, which is what iPhones need). duoTracker.snd.msg = new chat messages, duoTracker.snd.alert = timers, breaks,
   check-ins and Canvas. Both default on; "0" turns one off. */
let chimeCtx=null,sndLast=0;
const sndOn=k=>{try{return localStorage.getItem("duoTracker.snd."+k)!=="0"}catch(e){return true}};
function sndCtx(){try{chimeCtx=chimeCtx||new (window.AudioContext||window.webkitAudioContext)();if(chimeCtx.state==="suspended")chimeCtx.resume().catch(()=>{});return chimeCtx}catch(e){return null}}
function sndUnlock(){const c=sndCtx();if(!c)return;try{const b=c.createBuffer(1,1,22050),s=c.createBufferSource();s.buffer=b;s.connect(c.destination);s.start(0)}catch(e){}
  if(c.state==="running")["pointerdown","keydown","touchend"].forEach(ev=>removeEventListener(ev,sndUnlock,true))}
["pointerdown","keydown","touchend"].forEach(ev=>addEventListener(ev,sndUnlock,true));
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&chimeCtx&&chimeCtx.state!=="running")chimeCtx.resume().catch(()=>{})});
function tones(notes,vol){const c=sndCtx();if(!c)return;const t0=c.currentTime+.02;notes.forEach(([f,at,len])=>{const o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(0,t0+at);g.gain.linearRampToValueAtTime(vol,t0+at+.015);g.gain.exponentialRampToValueAtTime(.001,t0+at+len);o.connect(g).connect(c.destination);o.start(t0+at);o.stop(t0+at+len+.05)})}
/* kind: msg (new text), imp (Important text), alert (check-in / Canvas). force = the Test buttons. */
function ping(kind,force){if(!force&&!sndOn(kind==="alert"?"alert":"msg"))return;const n=Date.now();if(!force&&n-sndLast<1500)return;sndLast=n;
  try{if(kind==="imp")tones([[987.77,0,.25],[987.77,.18,.25],[1318.51,.36,.6]],.16);else if(kind==="alert")tones([[659.25,0,.9],[987.77,.12,1]],.11);else tones([[880,0,.22],[1318.51,.09,.45]],.14)}catch(e){}}
function chime(up,force){if(!force&&!sndOn("alert"))return;try{tones((up?[523.25,659.25,783.99]:[783.99,659.25]).map((f,i)=>[f,i*.16,1.1]),.12)}catch(e){}}
// Runs every second: ends a focus block on time and starts its break; rings when a break is over.
function phaseCheck(){const t=S.timer;
  if(t&&t.cat==="Study"&&t.method){const m=methodOf(t.method);if(m.brk&&elapsed()>=m.focus*6e4){const round=t.round||1,long=m.every&&round%m.every===0,end=t.start+m.focus*6e4-(t.acc||0);
    S.time.push({id:uid(),cat:"Study",subjectId:t.subjectId,start:t.start,end:Math.min(Date.now(),end),...sessTag(t)});S.timer=null;
    S.brk={subjectId:t.subjectId,method:t.method,round,start:Date.now(),dur:(long?m.long:m.brk)*6e4};save();render();chime(true);
    osNotify("Round "+round+" done","Take a "+(long?m.long:m.brk)+" minute break. Krishna's fully out.","phase");focusTick();
    const f=document.getElementById("focus");if(f)f.classList.add("bloomed")}}
  if(S.brk&&!S.brk.rang&&Date.now()-S.brk.start>=S.brk.dur){S.brk.rang=true;save();chime(false);osNotify("Break's over","Ready for round "+(S.brk.round+1)+"?","phase");renderPill();focusTick()}}
function nextRound(){const b=S.brk;if(!b)return;startTimer("Study",b.subjectId,{method:b.method,round:b.round+1});openFocus()}
function stopTimer(silent,ask,keep){if(!S.timer)return;const t=S.timer,ms=Date.now()-t.start;if(ms>3e4||((keep||t.acc)&&ms>=1e3))S.time.push({id:uid(),cat:t.cat,subjectId:t.subjectId,start:t.start,end:Date.now(),...sessTag(t),...(t.lv?{lv:t.lv,aw:t.aw||0}:{})});S.timer=null;if(!silent)S.sess=null;if(!silent){save();render();toast("Logged "+fmtDur((t.acc||0)+ms))}if((ask||!silent)&&t.cat==="Study")setTimeout(()=>askNote(t.subjectId),400)}

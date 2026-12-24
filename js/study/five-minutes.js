/* ---------- just 5 minutes: the button and its timer (Dec 24) ----------
   One tap starts a 5 minute timer on one tiny step (js/study/five-steps.js). When it's up the app asks: keep going or
   stop here. The clock keeps running while it asks, so if you're into it nothing gets in your way.
   S.sess.j5 = {title, steps, i, rang, kept}: which step is showing, when the 5 minutes were up, when you chose to go on.
   The timer uses the "five" method (js/study/methods.js), so the lotus opens fully in 5 minutes. */
const J5_MS=5*6e4,J5_LATE=10*6e4;
const j5Now=()=>(S.timer||S.paused)&&S.sess&&S.sess.j5||null;
/* still inside the 5 minutes, or waiting for an answer */
const j5On=()=>{const j=j5Now();return j&&!j.kept?j:null};
const j5Up=()=>!!j5On()&&elapsed()>=J5_MS;
/* long past the 5 minutes with no answer: probably walked away, so stopping only counts the 5 */
const j5Late=()=>elapsed()>=J5_MS+J5_LATE;
/* on the Study tab, only school things (unless there are none) */
const j5Opts=()=>{const L=j5List(),s=L.filter(k=>k.school);return tab==="study"&&s.length?s:L};
const j5Pick=()=>{const L=j5Opts();return L[(ui.j5||0)%L.length]};

function j5Card(){if(peek||S.brk||S.paused||(S.timer&&S.timer.cat==="Study")||j5Now())return "";
  const k=j5Pick(),s=subj(k.sid),about=[k.title,s&&s.name!==k.title?s.name:"",k.due?whenTxt(daysUntil(k.due)):""].filter(Boolean).map(esc).join(" · ");
  return `<section class="card j5card"><div class="grow"><small class="j5k">Can't start?</small><b class="j5step">${esc(j5Steps(k)[0])}</b><span class="mute">${about}</span></div>
   <div class="j5btns"><button class="go" data-act="j5Go">Just 5 minutes</button>${j5Opts().length>1?`<button class="linkb" data-act="j5Other">Something else</button>`:""}</div></section>`}
function j5Start(){const k=j5Pick();ui.j5=0;startTimer(k.school?"Study":"Other",k.sid);S.timer.method="five";
  S.sess={todo:k.todo,ev:k.ev,mg:null,j5:{title:k.title,steps:j5Steps(k),i:0}};save();render();openFocus()}

/* stop now, or (late) log only the 5 minutes */
function j5Stop(){const t=S.timer;if(t&&j5Up()&&j5Late()){
    const end=t.start+J5_MS-(t.acc||0);if(end-t.start>1e3)S.time.push({id:uid(),cat:t.cat,subjectId:t.subjectId,start:t.start,end,...sessTag(t)});
    S.timer=null;S.sess=null;save();closeFocus();render();toast("Counted your 5 minutes");return}
  const full=elapsed()>=J5_MS;endSession();toast(full?"That's 5 minutes done. Starting was the hard part.":"Stopped. Starting still counts.")}

/* once a second: ring when the 5 minutes are up */
function j5Tick(){const j=j5On();if(!j||!S.timer||j.rang||!j5Up())return;j.rang=Date.now();save();chime(true);osNotify("5 minutes done","You started. Keep going, or stop here.","phase");renderPill();focusTick()}
/* the focus screen: the tiny step, a countdown, then the question */
function j5Focus(el){const j=j5On(),up=j5Up();el.classList.toggle("j5",!!j);el.classList.toggle("j5up",up);
  let b=el.querySelector("#focusJ5");if(!j){if(b)b.remove();const n=j5Now();if(n&&!S.paused)el.querySelector("#focusNote").textContent="Past the first 5 and still going";return}
  if(!b){b=document.createElement("div");b.id="focusJ5";b.setAttribute("aria-live","polite");el.querySelector("#focusCtl").before(b)}
  const h=up?`<div class="fctl"><button class="go" data-act="j5Keep">Keep going</button><button data-act="j5Stop">${j5Late()?"Stop, count just 5":"Stop here"}</button></div>`
    :`<p class="j5now">${esc(j.steps[j.i%j.steps.length])}</p>${S.sess.todo?"":`<div class="fwork">${esc(j.title)}</div>`}<button class="j5swap" data-act="j5Next">Another step</button>`;
  if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}
  const ms=elapsed();el.querySelector("#focusTime").textContent=focusClock(up?ms:J5_MS-ms+999);
  el.querySelector("#focusNote").textContent=up?"5 minutes done. You started, and that was the hard part.":S.paused?"Paused":"Just this. You can stop when it hits zero."}
/* the timer in the header, when the focus screen is closed */
function j5Pill(){if(!j5On())return;const up=j5Up();
  document.getElementById("timerPill").innerHTML=up?`<div class="pill"><span>5 min done</span><button data-act="j5Keep">Keep going</button><button data-act="j5Stop">Stop</button></div>`
    :`<div class="pill"><span>${S.paused?"Paused · ":""}<span class="num">${focusClock(J5_MS-elapsed()+999)}</span> left</span><button data-act="focus" aria-label="Full screen">Focus</button><button data-act="j5Stop">Stop</button></div>`}

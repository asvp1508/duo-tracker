/* What the brain check says: the start and result screens over the eclipse. Results compare with your own usual, never with an average person. */
const brcH=h=>(Math.round(h*10)/10)+"h";
const brcWord=J=>J.need?"":J.w==="sharp"?`Sharper than your usual by ${-J.pct}%`:J.w==="slow"?`Slower than your usual by ${J.pct}%`:"Right around your usual";
const brcIntro=()=>`<h2>Brain check</h2><p>The moon is covering the sun. The second the sun breaks out, tap anywhere${matchMedia("(pointer:fine)").matches?" or press Space":""}.</p><p class="brcs">30 seconds. Don't guess, tapping early counts against you.</p><button class="go" data-bc="go">Start</button>`;
const brcVoid=t=>`<h2>Not counted</h2><p>${t}</p><div class="row"><button class="go" data-bc="go">Try again</button><button data-bc="close">Close</button></div>`;
/* one line tying this round to last night */
function brcWhy(J,h){const g=+S.sleepGoal||8;if(h==null)return "";const s=`You slept ${brcH(h)} last night`,short=h<g-1;
  if(J.need)return s+".";
  if(J.w==="slow")return short?s+", and it shows.":s+", so it isn't the hours. Could be the time of day, or just an off round.";
  if(J.w==="sharp")return short?s+" and you're still quick. Don't count on it all day.":s+", and it's paying off.";
  return short?s+" and you're holding up.":s+"."}
function brcResult(r,saved){const J=brcJudge(r,S),h=brcSleptOn(S,r.d),n=brcOf(S,r.d).length;
  return `<p class="brcbig">${r.ms}<small> ms</small></p><h2>${J.need?(J.need>1?`${J.need-1} more day${J.need>2?"s":""} and it knows your usual`:"Tomorrow it can compare you with your usual"):brcWord(J)}</h2>
   ${h==null?`<p>Log last night's sleep and it can show how the two line up.</p>`:`<p>${brcWhy(J,h)}</p>`}
   <dl class="brcnums"><div><dt>Fastest</dt><dd>${r.f} ms</dd></div><div><dt>Zoned out</dt><dd>${r.sl}</dd></div><div><dt>Too early</dt><dd>${r.e}</dd></div>${J.usual?`<div><dt>Your usual</dt><dd>${J.usual} ms</dd></div>`:""}</dl>
   <p class="brcs">${!saved?`Just for fun: today's ${BRC_DAY} rounds are already saved.`:n>1?"Your first round of the day is the one compared with sleep.":"Zoned out means a tap that took over half a second."}</p>
   <div class="row">${h==null?`<button class="go" data-bc="sleep">Log sleep</button>`:`<button class="go" data-bc="close">Done</button>`}<button data-bc="go">Go again</button>${h==null?`<button data-bc="close">Close</button>`:""}</div>`}

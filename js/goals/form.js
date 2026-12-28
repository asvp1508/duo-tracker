/* ---------- goals: making one ----------
   Pick an idea (or write your own), then answer: what, how it's counted, how much, by when. A sentence at the bottom says what that means. */
function golFormCard(){const f=ui.gf;if(!f||peek)return "";
  if(f.pick)return `<section class="card wide gl-new"><div class="row"><h2 class="grow">What do you want?</h2><button data-act="golCancel">Cancel</button></div><p class="mute">Tap one to start from it. You can change everything after.</p>${golIdeas()}</section>`;
  return `<section class="card wide gl-new"><h2>${f.id?"Edit goal":f.hint||"New goal"}</h2><form data-form="goal" class="gl-form" autocomplete="off"><input type="hidden" name="gid" value="${esc(f.id||"")}">
   ${golBox("title","Your goal",f.title,`maxlength="80" required placeholder="${esc(GOL_ASK[f.how]||"e.g. Read 12 books")}"`)}
   ${golHow(f)}${golWhich(f)}${golNumbers(f)}${golWhen(f)}${golSoFar(f)}
   ${golBox("why","Why do you want it? (optional)",f.why,`maxlength="200" placeholder="You'll see this when it gets hard"`)}
   <p class="gl-say" id="golSay" aria-live="polite">${esc(golSay(f))}</p>
   <div class="row"><button class="go grow">${f.id?"Save":"Start this goal"}</button><button type="button" data-act="golCancel">Cancel</button></div></form></section>`}
const GOL_ASK={grade:"e.g. A in Chemistry",lift:"e.g. Bench 80 kg",set:"e.g. Weigh 72 kg",steps:"e.g. Finish my science fair project",study:"e.g. Ready for the SAT"};
/* the sentence: what Duo will count, from when, and what it takes */
function golSay(f){const s=GOL_SRC[f.how],bad=golWrong(f,true);if(bad)return bad;
  const g=golFromForm(f),u=g.unit,which=s?golSrcName(g,S).replace(/^./,c=>c.toLowerCase()).replace(" · "," for "):"",of=golAmt(g.target,u);
  const who=s?`Duo counts your ${which} by itself, so there's nothing to update.`:f.how==="set"?"You update the number whenever it changes.":f.how==="steps"?"Tick the steps off one by one. You can send any step to today's to-do list.":"You add to it each time you do some.";
  if(g.every)return `${of} every ${g.every}, starting over ${g.every==="week"?"each Sunday":"on the 1st"}. ${who}`;
  const had=f.how==="set"?+f.from||0:s?golIn(g,S,golSpan(g,S))||0:+f.have||0,left=f.how==="set"?Math.abs(g.target-had):Math.max(0,f.how==="steps"?g.steps.length:g.target-had);
  if(f.how==="grade")return `You're at ${golAmt(had,u)} now. ${who}`;
  if(!g.due||!left)return (s&&had?`You're at ${golAmt(had,u)} so far. `:"")+who;
  const n=daysUntil(g.due)+1,rate=n>1?golRate(left,n,f.how==="steps"?"steps":u):"";return `${s&&had?`You're at ${golAmt(had,u)} so far. `:""}${rate?`That takes ${rate} until ${shortD(g.due)}. `:""}${who}`}
/* what's still missing; soft: while you're filling it in */
function golWrong(f,soft){const s=GOL_SRC[f.how],t=f.target===""||f.target==null?NaN:+f.target,limit=f.when==="week"?7:28;
  if(s&&s.opt&&!s.any&&!f.sub)return "Pick which "+({grade:"class",lift:"exercise"})[f.how]+".";
  if(f.how==="steps"){if(!f.id&&!golStepsFrom(f.steps).length)return soft?"Write the steps, even just the first two. You can add more later.":"Write at least one step";}
  else{if(!(t>0))return soft?"Put in how much and Duo works out what it takes.":"How much? Put in a number above 0";
    if(f.how==="set"&&(f.from===""||!isFinite(+f.from)))return soft?"Put in where you are now.":"Where are you now?";
    if(f.how==="set"&&+f.from===t)return "You're already there. Pick a different number."}
  if(s&&s.day&&(f.when==="week"||f.when==="month")&&t>limit)return `That's more days than there are. Keep it to ${limit} or less.`;
  if(f.when==="due"&&!f.due)return "Pick the date.";
  if(f.when==="due"&&!f.id&&f.due<today())return "Pick a date that hasn't passed.";return ""}

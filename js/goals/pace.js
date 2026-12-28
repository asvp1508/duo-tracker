/* ---------- goals: are you on track? ----------
   golPace(g,X) → {k, chip, say, at}. k picks the colour: done, good, behind, late, or "" when there's nothing to judge yet.
   say is the sentence under the bar: what's left and what it takes. at is where the bar should be today (0 to 100), when there's a pace. */
const golLeft=g=>Math.max(0,golDown(g)?+g.cur-+g.target:+g.target-+g.cur);
function golPace(g,X){return g.every?golPaceRepeat(g,X):golPaceOnce(g,X)}
function golPaceRepeat(g,X){const w=golPer(g,X),len=winDays(w).length,n=daysUntil(w.b,X)+1,gone=len-n,left=golLeft(g),per=g.every,s=golSrc(g),u=g.unit;
  if(golHit(g))return {k:"done",chip:"Done this "+per,say:`You did this ${per}. It starts over ${per==="week"?"Sunday":"on the 1st"}.`};
  const at=Math.round(gone/len*100),day=s&&s.day,when=n===1?`today is the last day`:`${n} days left`,amt=golAmt(left,u);
  if(day){const did=s.v(X,{a:today(X),b:today(X)},g.sub)>0,can=n-(did?1:0);
    if(left>can)return {k:"behind",chip:"Can't make it",say:`${amt} to go with ${golPl(n,"day")} left. Get as close as you can, next ${per} is a fresh start.`,at};
    if(left===can)return {k:"behind",chip:can===1?"Last chance":"No days to spare",say:`${amt} to go, ${when}. Every day counts from here.`,at}}
  const rate=day||n===1?"":golRate(left,n,u),slow=gone>=2&&goalPct(g)<at-15;
  return {k:slow?"behind":"good",chip:slow?"Behind":gone<2&&!+g.cur?"New "+per:"On pace",say:`${amt} to go, ${when}.${rate?` That's ${rate}.`:""}`,at}}
function golPaceOnce(g,X){const t=today(X),left=golLeft(g),u=g.kind==="steps"?"steps":g.unit,lvl=(golSrc(g)||{}).level&&g.src;
  if(golHit(g))return {k:"done",chip:"Reached",say:g.doneOn?"Reached "+niceDate(g.doneOn)+".":"You did it."};
  if(g.kind==="steps"&&!golSteps(g).length)return {k:"",chip:"No steps yet",say:"Add the first step, so you know where to start."};
  const amt=golAmt(left,u);
  if(!g.due){const e=golEta(g,X);return {k:"",chip:"No date",say:`${amt} to go. ${e?`At your speed you'll get there around ${e}.`:"Give it a date and Duo tells you how much to do each week."}`}}
  const n=daysUntil(g.due,X)+1,a=golBegan(g);
  if(n<1)return {k:"late",chip:"Date passed",say:`${amt} short on ${niceDate(g.due)}. Pick a new date, or keep going without one.`};
  const when=n===1?"today is the last day":n+" days left";
  if(lvl==="grade")return {k:"",chip:when,say:`${amt} to go, ${when}. The Grades tab shows what you need on what's coming.`};
  const rate=golRate(left,n,u),need=n===1?`${amt} to go, and today is the last day.`:`${amt} to go, ${when}.${rate?` That takes ${rate}.`:""}`;
  if(!a)return {k:"",chip:when,say:need};
  const len=Math.max(1,-daysUntil(a,X)+n),gone=len-n,at=Math.round(gone/len*100),p=goalPct(g);
  if(gone<3)return {k:"good",chip:"Just started",say:need,at};
  return p>=at+10?{k:"good",chip:"Ahead",say:need,at}:p>=at-8?{k:"good",chip:"On pace",say:need,at}:{k:"behind",chip:"Behind",say:need,at}}
/* no date: when would you get there at the speed of the last 4 weeks? */
function golEta(g,X){if(g.mode==="set"||(golSrc(g)||{}).level)return "";const t=today(X),b=golBegan(g),a=addDays(t,-27),from=b&&b>a?b:a,days=-daysUntil(from,X)+1,did=golIn(g,X,{a:from,b:t});
  if(!(did>0)||days<5)return "";const n=Math.ceil(golLeft(g)/(did/days));return n>730?"":shortD(addDays(t,n))+(addDays(t,n).slice(0,4)!==t.slice(0,4)?", "+addDays(t,n).slice(0,4):"")}
/* did something for it today / hasn't been touched for a while */
const golTouched=g=>{const t=today(),w={a:t,b:t};return g.mode==="set"||(golSrc(g)||{}).level?golLog(g).some(l=>l.d===t):golIn(g,S,w)>0||golSteps(g).some(s=>s.on===t)};
const golLastDay=g=>[...golLog(g).map(l=>l.d),...golSteps(g).map(s=>s.on||""),golBegan(g)].sort().pop()||"";
/* the goal to ask about today: behind first, then one you haven't touched in 3 days */
function golAsk(){const L=S.goals.filter(g=>!golHit(g)&&!(golSrc(g)||{}).level&&!golTouched(g)),b=L.find(g=>["behind","late"].includes(golPace(g,S).k)&&golPace(g,S).chip!=="Can't make it");
  return b||L.find(g=>!g.src&&(!golLastDay(g)||daysUntil(golLastDay(g))<=-3))||null}

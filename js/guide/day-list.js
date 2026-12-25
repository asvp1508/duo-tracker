/* ---------- your day, 3 at a time: the list (Dec 25) ----------
   Everything worth doing once a day, in the order it's shown. Food and water aren't here on purpose: they go on all day.
   k: key (saved in S.dg, don't rename), n: name, ic: icon, tab + at: where it lives, b: what the button says,
   does: opens it right there instead of going to its tab, till: the hour it stops being offered, eve: waits for the evening,
   off: only there once you switch it on, quiet: also asked on a quiet day (a break, or a gentle day from your duo),
   has: whether it applies to you today, done: found from what you logged, so nothing gets ticked by hand, s: the small line. */
const DG_EVE=18;
const dgKey=()=>CO_.u===me?CO_.key:(lsGet(".coach",null)||{}).key;
const dgDue=()=>S.todos.filter(x=>!x.done&&x.due&&x.due<=today());
const dgTop=()=>{const r=recs();return r.find(x=>x.score>0)||r[0]};
const dgSkills=()=>S.skills.filter(s=>s.days[today()]).length;
/* Dharma: answered one today, or nothing is left to answer this week */
function dgDharma(){const t=today(),K=kqOf(S),q=K.tr[t],tr=kqTrOn(t,K);if(q&&Object.keys(q.a||{}).length)return true;
  if(!kqIsWk(t))return false;const a=kqWAns(K,kqWeekOf(t),tr.id);return [...Array(Math.min(kqWD(t),6)).keys()].every(i=>a[i]!=null)}
const DG_ALL=[
  {k:"sleep",n:()=>"Log last night's sleep",ic:"sleep",tab:"sleep",at:"#sleepForm",b:"Log",quiet:1,done:()=>S.sleep.some(e=>e.date===today()),s:()=>"When you went to bed and woke up"},
  {k:"fit",n:()=>"Pick your outfit",ic:"closet",tab:"closet",at:".clout",b:"Pick",till:12,has:()=>{if(dgHour()<12)clLoad();return CL.u===me&&clItems().length>0},done:()=>clWore(today()).length>0,s:()=>"From your closet"},
  {k:"plan",n:()=>"Plan my day",ic:"day",tab:"today",does:()=>ACT.dpTalk(),b:"Say it",till:15,has:()=>dpHas()||!!dgKey(),done:()=>dpHas(),s:()=>"Say what you need to get done"},
  {k:"brain",n:()=>"Brain check",ic:"stats",tab:"today",does:()=>ACT.brcOpen(),b:"Start",till:DG_EVE,has:()=>brcSleptOn(S,today())!=null||brcOf(S,today()).length>0,done:()=>brcOf(S,today()).length>0,s:()=>{return `You slept ${brcH(brcSleptOn(S,today()))}. Takes 30 seconds`}},
  {k:"second",n:()=>"Film today's second",ic:"movie",tab:"today",does:()=>ACT.secFilm(),b:"Film",quiet:1,done:()=>secHas(today()),s:()=>"For the movie of your year"},
  {k:"dq",n:()=>"Answer the duo question",ic:"duo",tab:"duo",at:".dqcard",b:"Answer",quiet:1,has:()=>buddyIds().length>0,done:()=>!!(S.dq||{})[today()],s:()=>dqOf(today())},
  {k:"trait",n:()=>"Today's Dharma situation",ic:"dharma",tab:"dharma",at:".kqtr",b:"Open",has:()=>kqStarted(kqOf(S)),done:dgDharma,s:()=>kqTrOn(today()).n},
  {k:"skills",n:()=>S.skills.length===1?S.skills[0].name:"Your daily skills",ic:"skills",tab:"skills",at:"#main>.card",b:"Open",has:()=>S.skills.length>0,done:()=>dgSkills()===S.skills.length,s:()=>S.skills.length===1?"Your daily skill":`${dgSkills()} of ${S.skills.length} done`},
  {k:"todos",n:()=>"Finish today's to-dos",ic:"todo",tab:"todo",at:"#main>.card",b:"Open",has:()=>dgDue().length>0||S.todos.some(x=>x.done&&x.doneOn===today()&&x.due&&x.due<=today()),done:()=>!dgDue().length,s:()=>{const L=dgDue();return L.length?L[0].text+(L.length>1?` and ${L.length-1} more`:""):"All clear"}},
  {k:"study",n:()=>"Study "+dgTop().s.name,ic:"study",tab:"study",at:"#main>.card",does:()=>S.timer||S.paused?goTo("study"):ACT.startStudy(dgTop().s.id),b:"Start",has:()=>!!dgTop(),done:()=>kqStudyMin(S,today())>=25,s:()=>{const m=kqStudyMin(S,today());return m?`${m} of 25 minutes, any subject counts`:"25 minutes, any subject counts"}},
  {k:"cards",n:()=>"Review your flashcards",ic:"study",tab:"cards",does:()=>{goTo("cards");ACT.cardGo("")},b:"Review",has:()=>cardsDue().length>0||!!(S.cardLog||{})[today()],done:()=>!cardsDue().length,s:()=>cardsDue().length+" due"},
  {k:"gym",n:()=>"Work out",ic:"gym",tab:"gym",at:"#main>.card",b:"Log",off:1,done:()=>kqGymN(S,today())>0,s:()=>"Any set or workout you log"},
  {k:"refl",n:()=>"Reflect on your day",ic:"reflect",tab:"reflect",at:".refl",b:"Write",eve:1,quiet:1,done:()=>rfHas(RF.e[today()]),s:()=>"Only you can see it"},
  {k:"line",n:()=>"Today in one line",ic:"reflect",tab:"reflect",at:".ylcard",b:"Write",eve:1,quiet:1,done:()=>ylHas(today()),s:()=>"One sentence for your year book"},
  {k:"night",n:()=>"Dharma check-in",ic:"dharma",tab:"dharma",at:".kqnight",b:"Check in",eve:1,has:()=>kqStarted(kqOf(S)),done:()=>!!kqOf(S).n[today()],s:()=>"How today went"}];

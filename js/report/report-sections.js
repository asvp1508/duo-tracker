/* ---------- PDF report: what goes in it ----------
   Each section has a name (n) and day(d), which gives null when nothing was logged that day, or
   {sum: one-line summary, cols: [[heading, share of the width, "r" to right-align]], rows: [[…]], text: [[label, paragraph]]}. */
const rpNum=v=>Math.round(+v||0).toLocaleString("en-US"),rpList=a=>a.filter(Boolean).join(" · ");
const rpHm=ms=>new Date(ms).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
const rpPl=(n,w)=>rpNum(n)+" "+w+(n===1?"":"s");
const rpFood=d=>{const L=S.food.filter(f=>f.date===d),t=k=>L.reduce((a,f)=>a+(+f[k]||0),0);return {L,kcal:t("kcal"),p:t("p"),c:t("c"),f:t("f")}};
const rpTime=(d,study)=>S.time.filter(e=>e.end&&(e.cat==="Study")===study&&dayOf(e.start)===d).sort((a,b)=>a.start-b.start);
const rpMs=L=>L.reduce((a,e)=>a+entryMs(e),0);
const rpSpan=e=>rpHm(e.start)+" – "+rpHm(e.end);
function rpGym(d){const by=new Map();S.sets.filter(s=>s.date===d).forEach(s=>{const k=foodKey(s.ex);if(!by.has(k))by.set(k,{ex:s.ex,part:partOf(s),L:[]});by.get(k).L.push(s)});
  const mv=movesOf(S).filter(m=>m.date===d),dU=S.unit==="lb"?"mi":"km",sets=[...by.values()];
  return {n:sets.reduce((a,x)=>a+x.L.length,0),min:mv.reduce((a,m)=>a+(+m.min||0),0),mv,
    rows:sets.map(x=>[x.ex,x.part||"",x.L.map(s=>`${+s.w} ${S.unit} × ${+s.r}`).join(", ")]).concat(mv.map(m=>[m.type||MOVES[m.kind]?.l||"Workout",MOVES[m.kind]?.l||"",rpList([(+m.min||0)+" min",m.dist?m.dist+" "+dU:"",m.int])]))}}
const RP_SEC={
  sleep:{n:"Sleep",day:d=>{const e=S.sleep.find(x=>x.date===d);return e&&{sum:rpList([sleepHrs(e).toFixed(1)+" h",hm(toMin(e.bed))+" to "+hm(toMin(e.wake)),e.q?"rested "+(+e.q)+"/5":""])}}},
  food:{n:"Food",day:d=>{const F=rpFood(d);if(!F.L.length)return null;const g=S.foodGoal||{},at=f=>f.at&&dayOf(f.at)===d?rpHm(f.at):"",timed=F.L.some(at);
    return {sum:rpList([rpNum(F.kcal)+(g.kcal?" of "+rpNum(g.kcal):"")+" kcal","protein "+rpNum(F.p)+(g.p?" of "+rpNum(g.p):"")+" g","carbs "+rpNum(F.c)+" g","fat "+rpNum(F.f)+" g"]),
      cols:[...(timed?[["Time",14]]:[]),["Food",timed?42:56],["kcal",11,"r"],["Protein",11,"r"],["Carbs",11,"r"],["Fat",11,"r"]],
      rows:F.L.map(f=>[...(timed?[at(f)]:[]),f.name,rpNum(f.kcal),...["p","c","f"].map(k=>rpNum(f[k])+" g")])}}},
  water:{n:"Water",day:d=>{const w=+(S.water||{})[d]||0;return w>0?{sum:w+" of "+(S.waterGoal||8)+" glasses"}:null}},
  gym:{n:"Workouts",day:d=>{const G=rpGym(d);return G.rows.length?{sum:rpList([G.n?rpPl(G.n,"set"):"",G.min?G.min+" min of activity":""]),cols:[["Exercise",32],["Type",22],["What you did",46]],rows:G.rows}:null}},
  study:{n:"Study",day:d=>{const L=rpTime(d,true);return L.length?{sum:fmtDur(rpMs(L))+" in "+rpPl(L.length,"session"),cols:[["When",26],["Subject",24],["Worked on",37],["Length",13,"r"]],
    rows:L.map(e=>[rpSpan(e),subj(e.subjectId)?.name||"Study",rpList([(evOf(S,e.ev)||{}).title,e.note]),fmtDur(entryMs(e))])}:null}},
  time:{n:"Other time",day:d=>{const L=rpTime(d,false);return L.length?{sum:fmtDur(rpMs(L)),cols:[["When",26],["Activity",61],["Length",13,"r"]],rows:L.map(e=>[rpSpan(e),rpList([(skillOf(S,e)||{}).name||e.cat,e.note]),fmtDur(entryMs(e))])}:null}},
  todo:{n:"To-dos finished",day:d=>{const L=S.todos.filter(t=>t.done&&t.doneOn===d);return L.length?{sum:rpPl(L.length,"to-do"),cols:[["To-do",70],["Subject",30]],rows:L.map(t=>[t.text,subj(todoSubj(t))?.name||""])}:null}},
  calendar:{n:"Tests and due dates",day:d=>{const L=S.events.filter(e=>e.date===d).sort((a,b)=>(a.time||"")<(b.time||"")?-1:1);return L.length?{sum:rpPl(L.length,"item"),cols:[["What",48],["Type",16],["Subject",24],["Done",12,"r"]],
    rows:L.map(e=>[e.title,e.type==="test"?"Test":e.type==="assignment"?"Due":"Event",subj(e.subjectId)?.name||"",e.done?"Yes":""])}:null}},
  skills:{n:"Skills and flashcards",day:d=>{const L=S.skills.filter(s=>s.days&&s.days[d]),c=+(S.cardLog||{})[d]||0;return L.length||c?{sum:rpList([L.length?L.length+" of "+S.skills.length+" skills":"",c?rpPl(c,"flashcard")+" reviewed":""]),text:L.length?[["Practised",L.map(s=>s.name).join(", ")]]:[]}:null}},
  money:{n:"Money",day:d=>{const L=(S.money||[]).filter(m=>m.date===d),t=i=>L.filter(m=>!!m.in===i).reduce((a,m)=>a+(+m.amt||0),0),cat=k=>(MCATS.find(c=>c[0]===k)||[,"x Other"])[1].replace(/^\S+ /,"");
    return L.length?{sum:rpList([t(false)?money(t(false))+" spent":"",t(true)?money(t(true))+" in":""]),cols:[["What for",50],["Category",30],["Amount",20,"r"]],rows:L.map(m=>[m.note||cat(m.cat),m.in?"Money in":cat(m.cat),(m.in?"+":"-")+money(+m.amt||0)])}:null}},
  ...(DHARMA_ON?{dharma:{n:"Dharma check-in",day:d=>{const x=kqOf(S).n[d];return x?{sum:rpList([x.s?x.s+"/5 on your duty":"",x.g,x.h===1?"held the reins":x.h===0?"slipped":"",x.t===1?"lived the trait":x.t===0?"missed the trait":""]),text:x.line?[["",x.line]]:[]}:null}}}:{}),
  reflect:{n:"Private reflections",priv:true,day:d=>{const x=RF.e[d];return rfHas(x)?{sum:x.mood&&MOODS[+x.mood-1]?"Felt "+MOODS[+x.mood-1][2].toLowerCase():"",text:[["How the day went",x.went],["To do differently",x.change],["Also on your mind",x.text]].filter(t=>String(t[1]||"").trim())}:null}}};
/* every date with something logged in the chosen sections, oldest first; used for "All time" and the live count */
function rpDays(from,to,on){const out=[];for(let d=from;d<=to;d=addDays(d,1)){const s=on.map(k=>[k,RP_SEC[k].day(d)]).filter(x=>x[1]);out.push({d,s})}return out}
function rpFirst(){const ok=d=>/^\d{4}-\d\d-\d\d$/.test(d||"")&&d>="2020-01-01";
  return [...S.sleep,...S.food,...S.sets,...movesOf(S),...(S.money||[])].map(x=>x.date).concat(S.time.map(e=>dayOf(e.start)),Object.keys(S.water||{}).filter(k=>S.water[k]>0),S.todos.map(t=>t.doneOn),S.skills.flatMap(s=>Object.keys(s.days||{})),Object.keys(kqOf(S).n),Object.keys(S.cardLog||{}),Object.values(RF.e).filter(rfHas).map(x=>x.date)).filter(ok).sort()[0]||today()}

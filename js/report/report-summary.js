/* ---------- PDF report: totals for the first page ----------
   Averages only count days that have something logged, so a day you forgot doesn't drag them down. */
function rpTiles(days,on){
  const T=[],has=k=>on.includes(k),logged=k=>days.filter(x=>x.s.some(s=>s[0]===k)).map(x=>x.d),n=k=>logged(k).length;
  const sum=(L,f)=>L.reduce((a,d)=>a+f(d),0),of=k=>"on "+rpPl(n(k),"day")+" logged",add=(k,l,v,s)=>{if(has(k)&&n(k))T.push([l,v,s])};
  add("study","Study",fmtDur(sum(logged("study"),d=>rpMs(rpTime(d,true)))),of("study"));
  add("sleep","Sleep a night",(sum(logged("sleep"),d=>sleepHrs(S.sleep.find(e=>e.date===d)))/n("sleep")).toFixed(1)+" h",of("sleep"));
  add("food","Calories a day",rpNum(sum(logged("food"),d=>rpFood(d).kcal)/n("food")),of("food"));
  add("food","Protein a day",rpNum(sum(logged("food"),d=>rpFood(d).p)/n("food"))+" g",of("food"));
  add("water","Water a day",(sum(logged("water"),d=>+S.water[d])/n("water")).toFixed(1),"glasses "+of("water"));
  add("gym","Workout days",rpNum(n("gym")),rpPl(sum(logged("gym"),d=>rpGym(d).n),"set")+" in all");
  add("todo","To-dos finished",rpNum(sum(logged("todo"),d=>S.todos.filter(t=>t.done&&t.doneOn===d).length)),of("todo"));
  add("money","Spent",money(sum(logged("money"),d=>S.money.filter(m=>m.date===d&&!m.in).reduce((a,m)=>a+(+m.amt||0),0))),of("money"));
  return T}
/* one line per day: [headings], [rows]. Only the chosen sections that fit a number get a column. */
function rpGlance(days,on){
  const C=[["sleep","Sleep",d=>{const e=S.sleep.find(x=>x.date===d);return e?sleepHrs(e).toFixed(1)+" h":""}],["study","Study",d=>{const m=rpMs(rpTime(d,true));return m?fmtDur(m):""}],
    ["food","kcal",d=>{const F=rpFood(d);return F.L.length?rpNum(F.kcal):""}],["food","Protein",d=>{const F=rpFood(d);return F.L.length?rpNum(F.p)+" g":""}],["water","Water",d=>+S.water[d]>0?String(+S.water[d]):""],
    ["gym","Workout",d=>{const G=rpGym(d);return G.n?rpPl(G.n,"set"):G.min?G.min+" min":""}],["todo","To-dos",d=>S.todos.filter(t=>t.done&&t.doneOn===d).length||""],
    ["money","Spent",d=>{const m=(S.money||[]).filter(x=>x.date===d&&!x.in).reduce((a,x)=>a+(+x.amt||0),0);return m?money(m):""}]].filter(c=>on.includes(c[0]));
  if(!C.length)return null;const w=80/C.length;
  return {cols:[["Day",20],...C.map(c=>[c[1],w,"r"])],rows:days.map(x=>[niceDate(x.d),...C.map(c=>{const v=c[2](x.d);return v===""?"–":String(v)})])}}

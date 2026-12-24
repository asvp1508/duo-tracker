/* Ask Duo: what the question is about. A topic is {k, l:label, tab, by:{day:number}, fmt, lvl:true for things you
   average instead of adding up, min:true when the numbers are minutes, goal, rows(day=>true) for a breakdown}. */
const askDur=v=>fmtDur(v*6e4),askN=w=>v=>askPl(Math.round(v*10)/10,w),askClock=v=>hm((v+720)%1440);
const askSum=(L,day,val)=>{const by={};L.forEach(x=>{const d=day(x);if(d)by[d]=(by[d]||0)+val(x)});return by};
/* adds up a list by name, biggest first: [[name, number]] */
const askGroup=(L,name,val)=>Object.entries(L.reduce((o,x)=>{const n=name(x);o[n]=(o[n]||0)+val(x);return o},{})).sort((a,b)=>b[1]-a[1]);
const askTimes=f=>S.time.concat(S.timer?[S.timer]:[]).filter(f);
function askTimeTopic(k,l,tab,f,name){const L=askTimes(f),d=e=>dayOf(e.start),v=e=>entryMs(e)/6e4;
  return {k,l,tab,min:true,fmt:askDur,by:askSum(L,d,v),rows:name&&(ok=>askGroup(L.filter(e=>ok(d(e))),name,v))}}
const askSleep=(k,l,f,x)=>({k,l,tab:"sleep",lvl:true,by:Object.fromEntries(S.sleep.filter(e=>e.bed&&e.wake&&f(e)!=null).map(e=>[e.date,f(e)])),...x});
function askStudy(names){const ids=names.length?S.subjects.filter(s=>names.includes(s.name)).map(s=>s.id):null;
  return {...askTimeTopic("study",names.length?names.join(" + "):"Studying","study",e=>e.cat==="Study"&&(!ids||ids.includes(e.subjectId)),ids&&ids.length<2?null:e=>(subj(e.subjectId)||{}).name||"No subject"),goal:ids?0:S.studyGoal||120}}
function askSpend(Q){const inn=askTake(Q,/\b(?:earn|earned|earning|money in|paid me|receive|received)\b/);askTake(Q,/\b(?:money|dollars|bucks|cash|spend|spent|spending|bought|buy|buying|pay|paid|cost)\b/g);
  let L=(S.money||[]).filter(m=>!!m.in===!!inn),l=inn?"Money in":"Spending";const cat=k=>((MCATS.find(c=>c[0]===k)||[,"x Other"])[1]).replace(/^\S+ /,"");
  const M=[["food",/\b(?:food|eating out|snacks)\b/],["fun",/\bfun\b/],["shop",/\b(?:shopping|clothes)\b/],["school",/\bschool\b/],["ride",/\b(?:rides?|gas|uber)\b/],["subs",/\b(?:subs|subscriptions?)\b/],["gift",/\bgifts?\b/]].find(c=>askTake(Q,c[1]));
  if(M){L=L.filter(m=>m.cat===M[0]);l+=" on "+cat(M[0]).toLowerCase()}
  else{const n=askName(Q,[...new Set(L.map(m=>m.note).filter(Boolean))]);if(n.length){L=L.filter(m=>n.includes(m.note));l+=" on “"+n[0]+"”"}}
  return {k:"money",l,tab:"money",fmt:v=>money(Math.round(v*100)/100),by:askSum(L,m=>m.date,m=>+m.amt||0),rows:ok=>askGroup(L.filter(m=>ok(m.date)),m=>M?m.note||"No note":cat(m.cat),m=>+m.amt||0)}}
function askTopic(Q){const T=re=>askTake(Q,re);
  if(T(/\b(?:mood|feel|felt|feeling)\b/)){const w=T(/\b(great|amazing|good|happy|okay|meh|bad|sad|down|rough)\b/);
    return {k:"mood",l:"Mood",tab:"reflect",lvl:true,fmt:v=>(MOODS[Math.round(v)-1]||MOODS[2]).slice(1).join(" ")+" ("+(+v.toFixed(1))+"/5)",by:Object.fromEntries(Object.values(RF.e||{}).filter(r=>rfHas(r)&&+r.mood).map(r=>[r.date,+r.mood])),
      lim:!w?null:/great|amazing/.test(w[1])?{ok:v=>v>=5,l:"great"}:/good|happy/.test(w[1])?{ok:v=>v>=4,l:"good or better"}:w[1]==="okay"?{ok:v=>v===3,l:"okay"}:{ok:v=>v<=2,l:"meh or worse"}}}
  if(T(/\b(?:bedtimes?|(?:go|went|get|got|going) to (?:bed|sleep)|(?:fall|fell) asleep|in bed)\b/))return askSleep("bed","Bedtime",e=>askNoon(toMin(e.bed)),{clock:true,fmt:askClock});
  if(T(/\b(?:sleep|slept)(?: in)? (?=past \d|past noon)|\b(?:wake ?ups?|waking up|wake|woke(?: up)?|(?:get|got) (?:up|out of bed))\b/))return T(/\bup\b/),askSleep("wake","Wake-up",e=>toMin(e.wake)+720,{clock:true,fmt:askClock});
  if(T(/\b(?:sleep quality|how rested|rested)\b/))return askSleep("rest","How rested you felt",e=>+e.q||null,{fmt:v=>+v.toFixed(1)+"/5"});
  if(T(/\b(?:sleep|slept|sleeping|asleep)\b/))return askSleep("sleep","Sleep",e=>sleepHrs(e)*60,{min:true,fmt:askDur,goal:(S.sleepGoal||8)*60});
  if(askHas(Q,/\$|\b(?:money|dollars|bucks|spen[dt]|spending|bought|buy|paid|pay|earn|earned|cost)\b/)&&!askHas(Q,/\b(?:hours?|hrs?|minutes?|mins?|time|long|stud\w+|phone)\b/)){const was=Q.s,s=S.subjects.length?askName(Q,S.subjects.map(x=>x.name)):[];if(!s.length)return askSpend(Q);Q.s=was}
  if(T(/\b(?:flash ?cards?|cards)\b/))return {k:"cards",l:"Flashcards reviewed",tab:"cards",fmt:askN("card"),by:{...(S.cardLog||{})}};
  const st=T(/\b(?:study|studied|studying|homework|focus(?:ed)?)\b/);
  if(T(/\b(?:to ?-?dos?|tasks?)\b/)){const L=S.todos.filter(t=>t.done&&t.doneOn);return {k:"todos",l:"To-dos finished",tab:"todo",fmt:askN("to-do"),by:askSum(L,t=>t.doneOn,()=>1),rows:ok=>askGroup(L.filter(t=>ok(t.doneOn)),t=>t.text,()=>1).map(r=>[r[0]])}}
  const sub=askName(Q,S.subjects.map(s=>s.name));if(st||sub.length)return askStudy(sub);
  return askBody(Q)||askOther(Q)}

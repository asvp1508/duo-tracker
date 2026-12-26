/* ---------- Talk with Duo: what the live voice knows (Dec 25) ----------
   The same picture of now as the Coach (numbers, grades, money, calendar, goals, duo totals) plus one line per day for two
   months, so "how am I doing" or "what are my dates" gets a real spoken answer. Never reflections or chat. */
const lvDays=n=>{const L=coDays(false).split("\n");return L[0]+"\n"+L.slice(1).slice(-n).join("\n")};
function lvData(){const C=coContext(true),t=today(),v=voContext();delete C.recentIdsForEditDelete;
  const say=e=>`${e.title}: ${e.type}, ${niceDate(e.date)} (${whenTxt(daysUntil(e.date))})${e.time?" at "+hm(toMin(e.time)):""}`;
  return {...v,...C,datesInOrder:S.events.filter(e=>!e.done&&e.date>=t).sort((a,b)=>a.date<b.date?-1:1).slice(0,40).map(say).concat((S.cds||[]).filter(c=>c.date>=t).map(c=>`${c.title}: countdown, ${niceDate(c.date)} (${whenTxt(daysUntil(c.date))})`)),
    overdueTodos:S.todos.filter(x=>!x.done&&x.due&&x.due<t).slice(0,20).map(x=>x.text),onBreak:!!brNow(S),studyFirst:recs().filter(r=>r.score>0).slice(0,3).map(r=>r.s.name+": "+r.why),lastTwoMonths:lvDays(60)}}
/* any question about their logs: the exact answer when the app can work it out, otherwise the days to work it out from */
function lvLogs(q){const r=jvFact(q);if(r)return {answer:r};
  const ex={};S.sets.forEach(x=>{const e=ex[x.ex]=ex[x.ex]||{best:0};e.best=Math.max(e.best,+x.w||0);e.last=x.date+" "+x.w+"x"+x.r});
  return {workItOutFrom:{everyDay:lvDays(400),lifts:ex,recentFood:S.food.slice(-60).map(f=>f.date+" "+f.name+" "+f.kcal+"kcal "+(f.p||0)+"p"),doneTodos:S.todos.filter(x=>x.done).slice(-60).map(x=>x.doneOn+" "+x.text),pastEvents:S.events.filter(e=>e.date<today()).slice(-60).map(e=>e.date+" "+e.title+" "+e.type),
    sessions:S.time.filter(e=>e.end).slice(-80).map(e=>dayOf(e.start)+" "+((subj(e.subjectId)||{}).name||e.cat)+" "+Math.round((e.end-e.start)/6e4)+"m")},note:"Answer from this in one short sentence. If it truly isn't here, say you don't see it logged."}}
/* the first talk of a morning may mention the day; every other time it's just a hey */
const lvHello=x=>x.hey?`(They said "hey Krishna" or "hey Duo" to call you. If they asked for something too, do it. If not, say just ${krOr('"I am here."','"yeah?" or "what\'s up?"')}, then listen.)`:x.morning?`(They just opened you, first time this morning. Say good morning and one short sentence on the one thing that matters most from this: "${jvHello()}" Then stop and listen.)`:`(They just opened you. ${krOr("Greet them warmly","Say hey")} in two to five words, then listen. Mention nothing from their data.)`;

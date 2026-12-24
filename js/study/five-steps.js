/* ---------- just 5 minutes: what to start on, and the tiny first step (Dec 24) ----------
   Steps here are much smaller than micro goals (mgIdeas): each one has to be doable in the first minute or two,
   because the hard part is starting. The kind of work is read from the title first, then from the subject's name. */
const J5_PROB=["Do only the first problem","Copy down problem 1 and write what it's asking","Find the easiest one and do that"];
const J5_KINDS=[
 [/\b(essay|paper|draft|writ(e|ing)|paragraph|thesis|dbq|leq|saq|argument|reflection|story|poem|personal statement)\b/,["Open the doc and write one bad sentence","List 3 things you could say, just a few words each","Read the prompt and put it in your own words"]],
 [/\b(discussion|post|forum|reply)\b/,["Read the prompt and type your first thought","Write one sentence you actually agree with","Read one other person's post"]],
 [/\b(project|presentation|slides?|poster|video)\b/,["Make just the title slide","Write the 3 parts it needs","Find one picture or source for it"]],
 [/\blab\b/,["Open the lab and read the first section","Fill in just the title and the purpose","Copy one row of data into the table"]],
 [/\b(vocab|vocabulary|spanish|french|latin|chinese|german|hindi|language)\b/,["Learn just 3 words","Say 5 words out loud","Write one sentence using a new word"]],
 [/\b(problems?|worksheet|exercises?|mcq|frq)\b/,J5_PROB],
 [/\b(read|reading|chapter|novel|book|article|pages?|annotat\w*|literature|lit|history)\b/,["Read just one page","Find your page and read the first paragraph","Read one page and write one line about it"]],
 [/\b(math|algebra|geometry|precalc\w*|calc|calculus|stats|statistics|physics|chem|chemistry)\b/,J5_PROB],
 [/\b(notes|cornell|outline|study guide)\b/,["Write just the title and first heading","Write 3 bullet points","Read over your last page of notes"]]];
const J5_TEST=["Write down everything you remember, no notes","Try just one practice question","Make 3 flashcards"];
const J5_WORK=["Open it and read the directions","Do only the first question","Write down the first 3 things to do"];
const J5_LIFE=[
 [/\b(call|text|email|message|ask|reply)\b/,["Write just the first line of what you'll say","Find the person and open a new message","Write down the one thing you need to ask"]],
 [/\b(clean|room|laundry|dishes|tidy|organi[sz]e|pack|trash|desk|closet)\b/,["Pick up just 5 things","Do one small corner","Put on one song and go till it ends"]],
 [/\b(gym|workout|run|walk|stretch|lift)\b/,["Put your shoes on","Fill your water bottle","Do one easy warm-up"]]];
const J5_ANY=["Get out what you need for it","Do the smallest piece you can think of","Write down the next 3 small moves"];
const j5Kind=(L,s)=>(L.find(([r])=>r.test(String(s||"").toLowerCase()))||[])[1];
/* k = {title, sid, test, school} */
function j5Steps(k){if(k.test)return J5_TEST;const t=j5Kind(J5_KINDS,k.title);
  if(!k.school)return j5Kind(J5_LIFE,k.title)||t||J5_ANY;
  return t||j5Kind(J5_KINDS,(subj(k.sid)||{}).name)||J5_WORK}

/* Things you could start on, most pressing first: to-dos and coming tests or assignments by day, then your top subject.
   Overdue by more than two weeks counts as "no date", so an old leftover isn't always first. */
function j5List(){const L=[],linked=new Set(),soon=d=>{const n=daysUntil(d);return n<-14?8:Math.max(-1,n)};
  for(const t of S.todos){if(t.done)continue;const e=evOf(S,t.ev),sid=todoSubj(t),due=t.due||(e&&e.date);if(e)linked.add(e.id);
    L.push({title:t.text,sid,todo:t.id,ev:e?e.id:"",test:!!e&&e.type==="test",school:!!(sid||e||(!j5Kind(J5_LIFE,t.text)&&j5Kind(J5_KINDS,t.text))),due:due||"",n:(due?soon(due):8)-(t.pri?1.2:0)})}
  for(const e of S.events){if(e.done||!linkable(e)||linked.has(e.id))continue;const n=daysUntil(e.date);if(n<0||n>10)continue;
    L.push({title:e.title,sid:subj(e.subjectId)?e.subjectId:"",todo:"",ev:e.id,test:e.type==="test",school:true,due:e.date,n:n+(e.type==="test"?.3:.5)})}
  const r=recs(),top=r.find(x=>x.score>0)||r[0];if(top)L.push({title:top.s.name,sid:top.s.id,todo:"",ev:"",test:false,school:true,due:"",n:20});
  if(!L.length)L.push({title:"Whatever you've been putting off",sid:"",todo:"",ev:"",test:false,school:false,due:"",n:99});
  return L.sort((a,b)=>a.n-b.n).slice(0,8)}

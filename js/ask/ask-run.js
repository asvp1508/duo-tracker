/* Ask Duo: reads the whole question and gives the answer card's contents, or null when it isn't something the logs can
   answer exactly (then the Coach is offered instead). Nothing here changes your data. */
const ASK_CANT=/\b(?:why|should|could|would|can|cause|affect|because|if|whether|tips?|help|plan|suggest|advice|recommend|improve|without|between|until|except|semester|start|started|begin|quarter|summer|winter|spring|afternoon|evening|we|our|he|she|they|his|her|their|when i(?!'m| last)|before i|after i|on days)\b/;
/* "days I didn't study": the logs show what you did, so what you didn't do goes to the Coach (missing a goal is fine) */
const askNot=s=>/\b(?:not|never|\w+n't|skip\w*|miss(?:ed)?)\b/.test(s)&&!/\b(?:not hit|miss|missed)\b.*\b(?:goal|target)\b/.test(s)||/\b(?:get|got|scored?)\b.*\b(?:test|quiz|exam|final|midterm)\b/.test(s);
const askIs=q=>{const s=q.trim().toLowerCase();return s.split(/\s+/).length>2&&(/\?$/.test(s)||/^(?:how|when|what|which|did|do|am|have|was|is|show me|tell me|longest|best|worst|average|most|last time|why)\b|^wh\w+'?s\b/.test(s))};
const askOthers=Q=>buddyIds().some(id=>new RegExp("\\b"+firstName(id).toLowerCase().replace(/[^a-z0-9]/g,"")+"\\b").test(Q.full.replace(/'s\b/g,"")));
function askRun(q){if(!askIs(q))return null;const Q=askNew(q),no={cant:true};
  const events=/\b(?:until|till)\b/.test(Q.full)&&/\b(?:days|how long)\b/.test(Q.full);
  if((ASK_CANT.test(Q.full)&&!events)||askNot(Q.full)||askOthers(Q))return {...no,duo:askOthers(Q)};
  const end=(r,Q)=>{const left=askLeft(Q);return {...r,left}};
  for(const f of [askOpenTodos,askEvents,askGrade,askRecord,askGoal]){const X=askNew(q),r=f(X);if(r)return end(r,X)}
  const op=askOpOf(Q);let P=askPeriod(Q),P2=null;
  if(op.k==="compare"){P2=askPeriod(Q);if(P&&P2&&Q.full.indexOf(P2.l)>-1&&Q.full.indexOf(P2.l)<Q.full.indexOf(P.l))[P,P2]=[P2,P];
    /* "… than last week" on its own means this week against it */
    const now=P&&!P2&&op.than&&{yesterday:{a:today(),b:today(),l:"today",day:true},"last week":{...win(S,"wk"),l:"this week"},"last month":{a:today().slice(0,8)+"01",b:today(),l:"this month"}}[P.l];if(now)[P,P2]=[now,P]}else if(P&&!P.dow){const w=askPeriod(Q);if(w&&w.dow)P={...P,dow:w.dow,l:P.l+" "+w.l};else if(w)return no}
  const day=askDaySum(askNewFrom(Q),P);if(day)return {...day,left:[]};
  let T=askTopic(Q);
  if(!T&&op.of)T={subject:()=>askStudy([]),class:()=>askStudy([]),exercise:()=>askGymDays(S.sets,[],"Gym"),workout:()=>askGymDays(S.sets,movesOf(S),"Gym"),food:()=>askFoodSum("kcal","Calories"," kcal"),category:()=>askSpend(Q)}[op.of]();
  if(!T)return no;
  /* "last night" is this morning's sleep, but for everything else it's yesterday */
  if(P&&P.night&&T.tab!=="sleep"){const y=addDays(today(),-1);P={a:y,b:y,l:"yesterday",day:true}}
  const lim=T.lim||askLimit(Q,T),r=ASK_OP[op.k](T,P,lim,op,Q,P2);
  return end({...r,tab:T.tab,read:[T.l,lim&&lim.l,op.k==="compare"?"":P?P.l:"all your logs"].filter(Boolean).join(" · ")},Q)}
const askNewFrom=Q=>({...Q});

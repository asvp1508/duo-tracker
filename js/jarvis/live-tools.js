/* ---------- Talk with Duo: what the live voice can do (Dec 25) ----------
   It calls these while you talk. Your own things save at once and can be undone. A message to your duo waits until
   you've clearly said yes after hearing it, or tapped Yes: that's checked here, not left to the AI. */
const LV_TOOLS=[
  {name:"do_in_app",description:"Do things in Duo Tracker: log, add, edit, finish, delete, start or stop timers, open a tab, plan the day, message the duo. Call it the moment they ask.",
    parameters:{type:"OBJECT",properties:{actions:{type:"STRING",description:'A JSON array of action objects, like [{"type":"water","cups":1}]'}},required:["actions"]}},
  {name:"undo_last",description:"Take back the last thing do_in_app changed."},
  {name:"ask_logs",description:"Answers from everything they've ever logged, for anything USER DATA doesn't already show: when, how often, averages, bests, comparisons, older days.",parameters:{type:"OBJECT",properties:{question:{type:"STRING",description:"A plain question in first person, like: how much did I study for Calculus last week?"}},required:["question"]}},
  {name:"send_message",description:"Send the message that's waiting. Only after they heard it and said yes."},
  {name:"end_talk",description:"Close the conversation. Only when they clearly say bye or tell you to close."}];
const lvYes=t=>/\b(?:yes|yeah|yep|yup|sure|ok|okay|send|do it|go ahead|go for it)\b/i.test(t)&&!/\b(?:no|nope|nah|not|don'?t|wait|stop|cancel|change)\b/i.test(t);
/* it may only leave when their own words asked for that */
const lvBye=t=>/\b(?:bye|good ?night|see (?:you|ya)|later|that'?s (?:all|it)|i'?m (?:done|good)|close|stop|shut|leave|exit|quit|end|go away)\b/i.test(t),lvGo=t=>/\b(?:open|go|show|take me|bring|pull up|switch)\b/i.test(t);
function lvDo(x,a){let L;try{L=JSON.parse(String(a.actions||""))}catch(e){return {error:"actions wasn't valid JSON"}}
  L=(Array.isArray(L)?L:[L]).filter(q=>q&&typeof q==="object"&&CO_DO[q.type]).slice(0,20);if(!L.length)return {error:"no action the app knows"};
  if(L.some(q=>q.type==="open")&&!lvGo(x.heard)){L=L.filter(q=>q.type!=="open");if(!L.length)return {error:"They didn't ask to open a tab. Answer out loud instead."}}
  const m={acts:L,did:null},timer=L.some(q=>q.type==="timer_start");coApply(m,"");const did=m.did||[],ask=m.acts||[];
  if(did.length){x.did=did;x.mark=last;
    if(timer&&S.timer){const o=x.first;if(o&&o.k==="timer"&&(subj(S.timer.subjectId)||{}).name===o.acts[0].subject&&(o.todo||o.ev)){S.sess={todo:o.todo,ev:o.ev,mg:null};save()}x.leave=()=>openFocus()}
    else if(L.some(q=>q.type==="open"))x.leave=true}
  if(ask.length){x.offer={k:"send",send:ask};x.saidSince=""}
  if(!did.length&&!ask.length)return {error:"that didn't work: check the ids, dates and names"};
  return {done:did,...(L.some(q=>/^water/.test(q.type))?{waterToday:`${(S.water||{})[today()]||0} of ${S.waterGoal||8}`}:{}),...(ask.length?{waiting:ask.map(coLabel),next:"Read it to them and ask if you should send it."}:{}),...(x.leave?{note:"The talk closes after your next few words."}:{})}}
const LV_RUN={do_in_app:lvDo,
  undo_last:x=>jvUndoLast(x)?{done:"undone"}:{error:"nothing to undo"},
  ask_logs:(x,a)=>lvLogs(String(a.question||"")),
  send_message:x=>{const o=x.offer;if(!o||!o.send)return {error:"nothing is waiting"};if(!o.read||!lvYes(x.saidSince||""))return {error:"They haven't clearly said yes. Ask again, or they can tap Yes."};return lvSend(x)},
  end_talk:x=>{if(!lvBye(x.heard))return {error:"They didn't say bye. Stay and keep listening."};x.leave=x.leave||true;return {done:"closing"}}};
function lvSend(x){const o=x.offer;let ok=0;x.offer=null;o.send.forEach(a=>{try{if(CO_DO[a.type](a,true))ok++}catch(e){}});return ok?{done:"sent"}:{error:"It didn't send. They can try from Chat."}}
const lvCall=(x,c)=>{let r;try{r=LV_RUN[c.name]?LV_RUN[c.name](x,c.args||{}):{error:"unknown"}}catch(e){r={error:"that broke"}}return {id:c.id,name:c.name,response:r}};

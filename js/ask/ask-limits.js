/* Ask Duo: limits in a question ("8 hours", "less than 6 hours", "after midnight", "my protein goal").
   A topic's numbers are plain: minutes for anything timed, minutes after noon for bedtimes and wake-ups (so 12:30 AM
   counts as later than 11 PM), otherwise the thing itself. A limit is {ok:v=>true/false, l:label}. */
const askNoon=min=>(min+720)%1440;
const ASK_LESS=/less|under|below|fewer|at most|no more|or less|before|by\b|earlier/;
function askLimit(Q,T){let m;
  if(T.clock){
    if(!(m=askTake(Q,/\b(after|past|later than|before|earlier than|by|at) (midnight|noon|(\d{1,2})(?::(\d\d))? ?(am|pm|a\.m|p\.m)?)(?= |$)/)))return null;
    let h=m[2]==="midnight"?0:m[2]==="noon"?12:+m[3]%12,am=(m[5]||"")[0];
    if(m[3]&&(am?am==="p":T.k==="bed"&&+m[3]>=6&&+m[3]<12))h+=12;
    const v=askNoon(h*60+(+m[4]||0)),less=/before|earlier|by/.test(m[1]),l=hm(h*60+(+m[4]||0));
    return m[1]==="at"?{ok:x=>Math.abs(x-v)<=15,l:"around "+l}:less?{ok:x=>m[1]==="by"?x<=v:x<v,l:(m[1]==="by"?"by ":"before ")+l}:{ok:x=>x>v,l:"after "+l}}
  if(T.goal&&(m=askTake(Q,/\b(?:(miss|missed|not hit|under|below|short of) |hit |hitting |reach |reached |meet |met |made |make |over |get |got )?(?:my |the )?(?:\w+ ){0,2}?(?:goal|target)\b/))){
    return m[1]?{ok:v=>v<T.goal-1e-6,l:"under your goal of "+T.fmt(T.goal)}:{ok:v=>v>=T.goal-1e-6,l:"your goal of "+T.fmt(T.goal)+" or more"}}
  if(T.goal&&askTake(Q,/\benough\b/))return {ok:v=>v>=T.goal-1e-6,l:"your goal of "+T.fmt(T.goal)+" or more"};
  m=Q.s.match(/(?:\b(at least|at most|no more than|more than|less than|fewer than|over|above|under|below|exactly) )?\$?(\d+(?:\.\d+)?)(k?)( ?\+| plus)? ?(hours?|hrs?|h|minutes?|mins?|m|calories|cals?|kcal|grams?|g|glasses|cups|dollars|bucks|lbs?|kgs?|sets?|sessions?|cards?|\/ ?5|out of 5)?(?= |$)( or (?:more|less|under|over))?/);
  if(!m||!(m[1]||m[4]||m[5]||m[6]))return null;
  const h=/^h/.test(m[5]||"")||(!m[5]&&T.min&&+m[2]<=24);
  let v=+m[2]*(m[3]?1000:1);if(T.min&&h)v*=60;
  Q.s=Q.s.replace(m[0]," | ");
  const w=(m[1]||"")+(m[6]||""),l=T.fmt(v);
  if(m[1]==="exactly")return {ok:x=>Math.abs(x-v)<(T.min?5:.5),l:"exactly "+l};
  if(ASK_LESS.test(w))return /at most|no more|or less|or under/.test(w)?{ok:x=>x<=v+1e-6,l:l+" or less"}:{ok:x=>x<v-1e-6,l:"under "+l,under:true};
  return /more than|over|above/.test(m[1]||"")?{ok:x=>x>v+1e-6,l:"over "+l}:{ok:x=>x>=v-1e-6,l:l+" or more"}}

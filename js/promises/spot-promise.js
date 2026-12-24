/* ---------- spotting a promise in something you typed ----------
   prSpot("I'll finish the essay tomorrow") -> {text:"finish the essay",due:"2026-12-25"}, or null. It needs you saying you'll
   do something ("I'll", "I'm gonna", "I promise to") plus a day, or the word promise. Questions, maybes and plans like
   "see you tomorrow" don't count. It runs on this device only, and nothing is saved until you tap "Hold me to it". */
const PR_DAYS=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
const PR_SAY=/\b(?:i\s+promise(?:\s+(?:you|u))?\s+(?:that\s+)?(?:i'?ll|i\s+will|i\s+won'?t|i'?m\s+gonna|to)|i'?ll|i\s+will|i(?:'?m|\s+am)\s+(?:going\s+to|gonna)|imma|ima|^gonna)\s+/i;
const PR_WHEN=/\b(?:(?:by|on|before|over|first\s+thing)\s+)*(?:(this|next|the)\s+)?(today|tonight|tonite|tn|tomorrow|tomorow|tommorow|tommorrow|tmrw|tmr|tmw|tomo|weekend|week|sunday|monday|tuesday|tues|wednesday|weds|thursday|thurs|friday|saturday)(?:\s+(?:morning|afternoon|evening|night))?\b/i;
const PR_SOON=/\b(?:later|after\s+(?:school|class|dinner|lunch|practice|work|gym|the\s+gym|this))\b/i;
const PR_HEDGE=/\b(?:if|unless|maybe|might|probably|prob|prolly|idk|hopefully)\b/i;
const PR_NOT=/^(?:be\s+(?:able|asleep|sleeping|busy|home|late|gone|at|in|out|on|there|here|back|free|fine|ok|okay|good|tired|dead|sad|so)|see|talk|miss|love|have|need|want|die|cry|let\s+(?:you|u)|always|never)\b/i;
const PR_PLACE=/^(?:school|class|work|bed|practice|temple|church|the|a|my)\b/i;
const PR_CUT=/\s+(?:but|because|cuz|cause|bc|so\s+(?:i|that|we|you|u))\b.*$/i;
function prDay(mod,w){
  const t=today(),dow=parseD(t).getDay();w=w.toLowerCase();mod=(mod||"").toLowerCase();
  if(/^(today|ton|tn)/.test(w))return t;
  if(/^(tom|tm)/.test(w))return addDays(t,1);
  if(w==="weekend")return mod?addDays(t,(7-dow)%7+(mod==="next"?7:0)):"";
  if(w==="week")return mod==="this"?addDays(t,6-dow):mod==="next"?addDays(t,13-dow):"";
  const d=PR_DAYS.findIndex(x=>x.startsWith(w.slice(0,3)));
  return addDays(t,mod==="next"?7-dow+d:(d-dow+7)%7||7)}
function prSpot(msg){
  for(const raw of String(msg||"").replace(/[’‘]/g,"'").replace(/https?:\S+/g,"").split(/\n|;|(?<=[.!?])\s+/)){
    const s=raw.trim(),m=s.match(PR_SAY);
    if(!m||s.endsWith("?")||PR_HEDGE.test(s))continue;
    const before=s.slice(0,m.index),said=m[0].toLowerCase(),promised=/promise/.test(said);
    if(/^ill\s/.test(said)&&/\b(?:i'?m|am|feel|feeling|was|is|so|been|still|got|get|really)\s+$/i.test(before))continue;
    let x=s.slice(m.index+m[0].length).replace(PR_CUT,"").replace(/^(?:(?:just|def|definitely|actually|totally|also|try\s+to)\s+)+/i,"");
    if((!/won/.test(said)&&PR_NOT.test(x))||(/going\s+to/.test(said)&&PR_PLACE.test(x)))continue;
    const w=x.match(PR_WHEN),b=w?null:before.match(PR_WHEN);
    let due=w?prDay(w[1],w[2]):b?prDay(b[1],b[2]):"";
    if(w&&due)x=x.replace(w[0]," ");
    if(!due&&PR_SOON.test(x)){due=today();x=x.replace(/\blater\b/i," ")}
    if(!due&&promised)due=addDays(today(),1);
    if(!due)continue;
    x=x.replace(/\b(?:lol|lmao|haha+|bro|fr|ok|okay|i\s+(?:swear|promise))\b/gi," ").replace(/\s+/g," ").replace(/\s+([,.!])/g,"$1").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})%"]+$/gu,"");
    if(x.length<2)continue;
    return {text:((/won/.test(said)?"not ":"")+x).slice(0,140),due}}
  return null}

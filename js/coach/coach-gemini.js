/* Talking to Google Gemini from the browser: pick the best free model for the key, send the chat + your data, friendly errors. */
function coRank(ms){/* best free chat models first: newest flash, then flash-lite, then anything else that chats */
  const v=n=>{const m=/gemini-(\d+(?:\.\d+)?)/.exec(n);return m?+m[1]:0},bad=/image|tts|audio|live|embed|vision|thinking-exp|learnlm|gemma|robotics|computer|nano|veo|imagen|native/i;
  const ok=ms.filter(m=>/^models\/gemini/.test(m.name)&&(m.supportedGenerationMethods||[]).includes("generateContent")&&!bad.test(m.name)).map(m=>m.name.replace(/^models\//,""));
  const sc=n=>(/flash/.test(n)?(/lite/.test(n)?2:3):/pro/.test(n)?1:0)*100+v(n)*10-(/preview|exp/.test(n)?5:0)-(/-\d{3}$|-\d{2}-\d{4}$/.test(n)?1:0)+(/latest/.test(n)?0.5:0);
  return [...new Set(ok)].sort((a,b)=>sc(b)-sc(a)).slice(0,6)}
async function coCheckKey(key){
  let r;try{r=await fetch(AI_API+"models?pageSize=200",{headers:{"x-goog-api-key":key}})}catch(e){throw "Couldn't reach Google. Check your internet, or turn off an ad blocker for this site."}
  if(r.status===400||r.status===401||r.status===403)throw "Google says that key isn't valid. Copy it again from AI Studio and paste all of it.";
  if(!r.ok)throw "Google answered with an error ("+r.status+"). Try again in a minute.";
  const j=await r.json(),L=coRank(j.models||[]);if(!L.length)L.push("gemini-2.5-flash","gemini-2.5-flash-lite");return L}
/* The chat + your data for one request (last 16 messages). */
function coBody(){
  /* replies from before he was Krishna (no k) would pull him back into the old way of talking */
  const old=CO_.msgs.findLastIndex(m=>m.r==="m"&&!m.k),hist=CO_.msgs.slice(old+1).filter(m=>m.r==="u"||m.r==="m").slice(-16),contents=[];
  hist.forEach(m=>{const role=m.r==="u"?"user":"model",last=contents[contents.length-1];if(last&&last.role===role)last.parts[0].text+="\n\n"+krPast(m);else contents.push({role,parts:[{text:krPast(m)}]})});
  while(contents.length&&contents[0].role!=="user")contents.shift();
  return {systemInstruction:{parts:[{text:krIs()+"\n\n"+CO_SYS+"\n\n"+krVerses()+"\n\n"+CO_SYS_ACT+"\n"+CO_STAY+"\n\n"+CO_APP+"\n\nUSER DATA (JSON):\n"+JSON.stringify(coContext())+KR_NOW}]},contents,generationConfig:{temperature:0.9,maxOutputTokens:2048}}}
/* Newer Gemini models "think" before answering by default, which made a plain "hi" take ages. Turn it down as far as each model allows. */
const coThink=m=>/gemini-2\.5-flash/.test(m)?{thinkingBudget:0}:/gemini-2\.5-pro/.test(m)?{thinkingBudget:128}:/gemini-(?:[3-9]|\d\d)/.test(m)?{thinkingLevel:/flash/.test(m)?"minimal":"low"}:null;

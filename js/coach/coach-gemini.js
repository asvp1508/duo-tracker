/* Talking to Google Gemini from the browser: pick the best free model for the key, send the chat + your data, friendly errors. */
function coRank(ms){/* best free chat models first: newest flash, then flash-lite, then anything else that chats */
  const v=n=>{const m=/gemini-(\d+(?:\.\d+)?)/.exec(n);return m?+m[1]:0},bad=/image|tts|audio|live|embed|vision|thinking-exp|learnlm|gemma|robotics|computer|nano|veo|imagen|native/i;
  const ok=ms.filter(m=>/^models\/gemini/.test(m.name)&&(m.supportedGenerationMethods||[]).includes("generateContent")&&!bad.test(m.name)).map(m=>m.name.replace(/^models\//,""));
  const sc=n=>(/flash/.test(n)?(/lite/.test(n)?2:3):/pro/.test(n)?1:0)*100+v(n)*10-(/preview|exp/.test(n)?5:0)-(/-\d{3}$|-\d{2}-\d{4}$/.test(n)?1:0)+(/latest/.test(n)?0.5:0);
  return [...new Set(ok)].sort((a,b)=>sc(b)-sc(a)).slice(0,6)}
async function coCheckKey(key){
  let r;try{r=await fetch(AI_API+"models?pageSize=200",{headers:{"x-goog-api-key":key}})}catch(e){throw "Couldn't reach Google. Check your internet, or turn off an ad blocker for this site."}
  if(r.status===400||r.status===401||r.status===403)throw "Google says that key isn't valid. Copy it again from AI Studio (it starts with AIza).";
  if(!r.ok)throw "Google answered with an error ("+r.status+"). Try again in a minute.";
  const j=await r.json(),L=coRank(j.models||[]);if(!L.length)L.push("gemini-2.5-flash","gemini-2.5-flash-lite");return L}
async function coAsk(){
  const hist=CO_.msgs.filter(m=>m.r==="u"||m.r==="m").slice(-24),contents=[];
  hist.forEach(m=>{const role=m.r==="u"?"user":"model",last=contents[contents.length-1];if(last&&last.role===role)last.parts[0].text+="\n\n"+m.t;else contents.push({role,parts:[{text:m.t}]})});
  while(contents.length&&contents[0].role!=="user")contents.shift();
  const body={systemInstruction:{parts:[{text:CO_SYS+"\n\nUSER DATA (JSON):\n"+JSON.stringify(coContext())}]},contents,generationConfig:{temperature:0.7,maxOutputTokens:2048}};
  const list=[CO_.model,...CO_.models].filter((x,i,a)=>x&&a.indexOf(x)===i);if(!list.length)list.push("gemini-2.5-flash");
  let lastErr="";
  for(const m of list){let r;
    try{r=await fetch(AI_API+"models/"+encodeURIComponent(m)+":generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":CO_.key},body:JSON.stringify(body)})}catch(e){throw "Couldn't reach Google. Check your internet, or turn off an ad blocker for this site."}
    if(r.ok){const j=await r.json(),c=j.candidates&&j.candidates[0],txt=c&&c.content&&(c.content.parts||[]).map(p=>p.thought?"":p.text||"").join("").trim();
      if(!txt){if(j.promptFeedback&&j.promptFeedback.blockReason)throw "Google's safety filter blocked that one. Try asking another way.";throw "The coach came back empty. Try again."}
      if(m!==CO_.model){CO_.model=m;CO_.kAt=Date.now();coStore();coPushKey()}return txt}
    if(r.status===400||r.status===401||r.status===403){let j={};try{j=await r.json()}catch(e){}const msg=String(j.error&&j.error.message||"");if(/api key|API_KEY|permission|denied/i.test(msg)||r.status!==400)throw "Google refused your key. Paste a fresh one from AI Studio in the Coach settings below.";throw "Google couldn't read that request: "+msg.slice(0,160)}
    lastErr=r.status===429?"You've hit the free limit for now. Wait a minute and try again (it also resets daily).":"Google's AI is busy ("+r.status+"). Try again in a minute.";
  }
  throw lastErr}

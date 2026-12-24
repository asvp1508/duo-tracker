/* Asks Gemini and streams the reply in as it's written (onText gets the text so far). Gives up if nothing arrives in
   20s or the whole reply takes over 90s, and moves on to the next model on busy/limit errors. */
const CO_NET="Couldn't reach Google. Check your internet, or turn off an ad blocker for this site.";
async function coAsk(onText,base=coBody()){ /* base: another request body, like a food screenshot */
  const list=[CO_.model,...CO_.models].filter((x,i,a)=>x&&a.indexOf(x)===i);if(!list.length)list.push("gemini-2.5-flash");
  let lastErr="";
  for(const m of list){let tc=coThink(m);
    for(let tries=0;tries<2;tries++){
      const body=JSON.parse(JSON.stringify(base));if(tc)body.generationConfig.thinkingConfig=tc;
      const ac=new AbortController();let why="",first=false;const t1=setTimeout(()=>{if(!first){why="slow";ac.abort()}},2e4),t2=setTimeout(()=>{why="slow";ac.abort()},9e4);
      try{
        let r;try{r=await fetch(AI_API+"models/"+encodeURIComponent(m)+":streamGenerateContent?alt=sse",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":CO_.key},body:JSON.stringify(body),signal:ac.signal})}
        catch(e){if(why==="slow"){lastErr="Google took too long to answer. Try again in a moment.";break}throw CO_NET}
        if(!r.ok){let j={};try{j=await r.json()}catch(e){}const msg=String(j.error&&j.error.message||"");
          if(r.status===400&&tc&&/think/i.test(msg)){tc=null;continue}
          if(r.status===401||r.status===403||(r.status===400&&/api key|API_KEY|permission|denied/i.test(msg)))throw "Google refused your key. Paste a fresh one from AI Studio in the Coach tab.";
          if(r.status===400||r.status===404){lastErr="Google couldn't use that model: "+msg.slice(0,140);break}
          lastErr=r.status===429?"You've hit the free limit for now. Wait a minute and try again (it also resets daily).":"Google's AI is busy ("+r.status+"). Try again in a minute.";break}
        const rd=r.body.getReader(),dec=new TextDecoder();let buf="",txt="",blocked=false;
        try{for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});
          let k;while((k=buf.indexOf("\n"))>=0){const line=buf.slice(0,k).trim();buf=buf.slice(k+1);if(!line.startsWith("data:"))continue;
            let j;try{j=JSON.parse(line.slice(5))}catch(e){continue}
            if(j.promptFeedback&&j.promptFeedback.blockReason)blocked=true;
            const c=j.candidates&&j.candidates[0],add=c&&c.content&&(c.content.parts||[]).map(p=>p.thought?"":p.text||"").join("");
            if(add){txt+=add;first=true;try{onText&&onText(txt)}catch(e){}}}}}
        catch(e){if(!txt){if(why==="slow"){lastErr="Google took too long to answer. Try again in a moment.";break}throw CO_NET}}
        txt=txt.trim();
        if(!txt){if(blocked)throw "Google's safety filter blocked that one. Try asking another way.";lastErr="Google came back empty. Try again.";break}
        if(m!==CO_.model){CO_.model=m;CO_.kAt=Date.now();coStore();coPushKey()}
        return txt}
      finally{clearTimeout(t1);clearTimeout(t2)}}}
  throw lastErr||"Something went wrong. Try again."}

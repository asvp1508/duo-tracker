/* ---------- Talk with Duo: its voice (Dec 24) ----------
   Uses the voices already on the device, so it's free, instant and works offline. .jvVoice = the voice you picked and
   .jvMute = words only, both per device. */
const JV_LIKE=[/google uk english male/i,/\b(?:ryan|thomas)\b.*natural/i,/\b(?:daniel|arthur|oliver)\b/i,/en-GB.*natural|natural.*en-GB/i,/premium|enhanced|natural|siri/i,/google/i,/samantha/i];
const jvVoices=()=>{try{return speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang))}catch(e){return []}};
function jvVoice(){const L=jvVoices(),mine=krOn()?"":lsGet(".jvVoice","");return L.find(v=>v.voiceURI===mine)||[...(krOn()?KR_LIKE:[]),...JV_LIKE].map(r=>L.find(v=>r.test(v.name+" "+v.lang))).find(Boolean)||L[0]||null}
const jvPlain=t=>String(t||"").replace(/https?:\/\/\S+/g,"").replace(/[*_`#>]/g,"").replace(/\p{Extended_Pictographic}|\uFE0F/gu,"").replace(/\s+/g," ").trim();
/* Says it, then calls done once. on.beat fires on each word, for the orb. Gives back a function that hushes it without calling done. */
function jvSay(text,on){text=jvPlain(text);const syn=window.speechSynthesis;let over=false,t=0,heard=false;
  const end=()=>{if(over)return;over=true;clearTimeout(t);on.done()};
  const hush=()=>{over=true;clearTimeout(t);try{syn&&syn.cancel()}catch(e){}};
  const read=()=>{clearTimeout(t);t=setTimeout(end,700+text.length*40)};/* no voice: leave time to read it */
  if(!syn||!text||lsGet(".jvMute",0)){read();return hush}
  try{syn.cancel();const v=jvVoice(),L=text.match(/[^.!?]+[.!?]*\s*/g)||[text];/* long single pieces get cut off in Chrome */
    jvSay.keep=L.map((s,i)=>{const u=new SpeechSynthesisUtterance(s);if(v){u.voice=v;u.lang=v.lang}else u.lang="en-US";u.rate=krOr(.9,1.05);u.pitch=krOr(.8,1);
      u.onstart=()=>{if(over)return;if(!heard){heard=true;clearTimeout(t);t=setTimeout(()=>{hush();on.done()},5e3+text.length*130)}on.beat()};
      u.onboundary=()=>{if(!over)on.beat()};u.onend=()=>{if(i===L.length-1)end()};
      u.onerror=()=>{if(over)return;if(heard)end();else read()};return u});
    /* some browsers never start and never say why */
    t=setTimeout(()=>{try{syn.cancel()}catch(e){}read()},3e3);jvSay.keep.forEach(u=>syn.speak(u))}catch(e){read()}
  return hush}

/* ---------- talk to Duo: hearing you (Dec 24) ----------
   Uses the browser's own speech recognition when it has one (words show up as you talk). When it's missing or refuses to
   run, switches to a short recording (voice-record.js) and remembers that for this visit. */
let voNoSR=!(window.SpeechRecognition||window.webkitSpeechRecognition);
/* Android repeats the sentence so far in every new piece, so a piece that continues the last one replaces it */
const voJoin=L=>L.reduce((a,t)=>{const p=a[a.length-1];if(p&&t.toLowerCase().startsWith(p.toLowerCase()))a[a.length-1]=t;else if(t)a.push(t);return a},[]).join(" ");
/* on: {start, live(text), text(final words), wav(base64), err(code)}. Gives back {stop: that's all, cancel: forget it}. */
function voListen(on,long){ /* long: keeps going through pauses until you tap the mic, for planning a day */
  if(voNoSR)return voRecord(on,long);
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition,r=new SR();let txt="",over=false,sub=null,up=0;
  const swap=()=>{if(over)return;over=true;voNoSR=true;clearTimeout(up);try{r.abort()}catch(e){}sub=voRecord(on,long)};
  const fin=(k,v)=>{if(over)return;over=true;clearTimeout(up);on[k](v)};
  r.lang=navigator.language||"en-US";r.interimResults=true;r.continuous=!!long;r.maxAlternatives=1;
  r.onstart=()=>{clearTimeout(up);if(!over)on.start()};
  r.onresult=e=>{if(over)return;txt=voJoin([...e.results].map(x=>x[0].transcript.trim()));on.live(txt)};
  r.onerror=e=>{const c=e.error;if(c==="aborted"||(c==="no-speech"&&txt))return;
    if(["service-not-allowed","language-not-supported","network","audio-capture"].includes(c))return swap();fin("err",c)};
  r.onend=()=>{if(txt)fin("text",txt);else fin("err","no-speech")};
  /* some iPhones say they can do it and then never start */
  const wait=()=>{up=setTimeout(async()=>{let p=null;try{p=await navigator.permissions.query({name:"microphone"})}catch(e){}if(p&&p.state==="prompt")wait();else swap()},4e3)};wait();
  try{r.start()}catch(e){swap()}
  return {stop:()=>{if(sub)sub.stop();else try{r.stop()}catch(e){}},cancel:()=>{clearTimeout(up);if(sub)sub.cancel();else{over=true;try{r.abort()}catch(e){}}}}}

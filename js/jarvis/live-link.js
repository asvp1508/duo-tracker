/* ---------- Talk with Duo: the live line to Gemini (Dec 25) ----------
   One open line both ways: your voice goes up as you talk and Gemini's own voice comes straight back, so there's no
   wait for speech to become text, then an answer, then a robot reading it. Free tier, your own Coach key.
   Google's live models come and go, so it asks which ones the key has, tries the best first and moves on if one fails
   to open or never hears you. */
const LV_URL="wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=";
const LV_VOICES=[["Puck","Puck, upbeat"],["Fenrir","Fenrir, excitable"],["Charon","Charon, calm and deep"],["Sadachbia","Sadachbia, lively"],["Aoede","Aoede, breezy"],["Leda","Leda, youthful"],["Sulafat","Sulafat, warm"]];
const lvVoice=()=>{if(krOn())return krVoice();const v=lsGet(".jvLiveVoice","");return LV_VOICES.some(x=>x[0]===v)?v:"Puck"};
const LV_HUSH="hush";/* open the line and just listen */
const lvBad=new Set();/* models that let us down since the app opened */
function lvRank(ms){const sc=n=>/^gemini-4-live/.test(n)?90:/gemini-3\.1-flash-live/.test(n)?80:/gemini-3\.8-live/.test(n)?70:10;
  return [...new Set(ms.filter(m=>(m.supportedGenerationMethods||[]).includes("bidiGenerateContent")).map(m=>m.name.replace(/^models\//,"")))]
    .filter(n=>/live|native-audio/.test(n)&&!/translate|transcribe|thinking|music|robotics/.test(n)).sort((a,b)=>sc(b)-sc(a)||(a<b?1:-1)).slice(0,4)}
/* asked once a day; the usual names if Google won't say */
async function lvModels(){const c=lsGet(".jvModels",null);let L=c&&c.d===calToday()?c.L:null;
  if(!L){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),2500);
    try{const r=await fetch(AI_API+"models?pageSize=200",{headers:{"x-goog-api-key":CO_.key},signal:ac.signal});if(r.ok)L=lvRank((await r.json()).models||[])}catch(e){}clearTimeout(t);
    if(L&&L.length)lsSet(".jvModels",{d:calToday(),L});else L=["gemini-4-live","gemini-3.1-flash-live-preview","gemini-3.8-live"]}
  return L.filter(m=>!lvBad.has(m))}
/* on: {msg(server message), gone(reason)}. Settles once Google says it's ready; rejects with the reason. */
function lvLink(model,system,on){return new Promise((ok,no)=>{let ready=false,shut=false;const ws=new WebSocket(LV_URL+encodeURIComponent(CO_.key));ws.binaryType="arraybuffer";
  const send=o=>{if(ws.readyState===1)ws.send(JSON.stringify(o))},close=()=>{shut=true;clearTimeout(t);try{ws.close()}catch(e){}},t=setTimeout(()=>{close();no("slow")},7e3);
  ws.onopen=()=>send({setup:{model:"models/"+model,generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:lvVoice()}}}},
    systemInstruction:{parts:[{text:system}]},tools:[{functionDeclarations:LV_TOOLS}],inputAudioTranscription:{},outputAudioTranscription:{},
    realtimeInputConfig:{automaticActivityDetection:{silenceDurationMs:500}}}});
  ws.onmessage=e=>{let m;try{m=JSON.parse(typeof e.data==="string"?e.data:new TextDecoder().decode(e.data))}catch(x){return}
    if(m.setupComplete&&!ready){ready=true;clearTimeout(t);return ok({send,close})}if(ready&&!shut)on.msg(m)};
  ws.onclose=e=>{clearTimeout(t);if(shut)return;shut=true;const why=String(e.reason||e.code);ready?on.gone(why):no(why)}})}

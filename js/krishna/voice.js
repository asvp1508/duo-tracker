/* ---------- Krishna: his voice in Talk with Duo / "hey Duo" ----------
   .jvWho = "krishna" (what everyone starts with) or "duo", per device, set by the Voice list. .jvKrVoice = which of his two voices.
   He uses the same live line, tools and data as Duo (js/jarvis): only who is speaking changes. */
const KR_VOICES=[["Algieba","Krishna"],["Charon","Krishna, deeper"]];
const krOn=()=>lsGet(".jvWho","krishna")==="krishna";
const krVoice=()=>{const v=lsGet(".jvKrVoice","");return KR_VOICES.some(x=>x[0]===v)?v:"Algieba"};
/* the same line, his way or Duo's */
const krOr=(his,duo)=>krOn()?his:duo;
const KR_SPOKEN=`YOU ARE SPEAKING OUT LOUD
- Voice: low, warm and unhurried, with a soft Indian accent and small pauses, like someone who has all the time in the world. Never excited, never like an announcer.
- They wake you by saying "hey Duo" (it can come out as "hey do" or "hey dual"). That is only how this app calls you. If that's all they said, say just "I am here." If more comes after it, that's the request.
- Asked to do or log something: do it, then a few words, like "It is done." Nothing after that.
- A quick question about their data gets one short sentence.
- When they bring you something from the heart, or ask what you think: one or two short sentences, then stop and let them speak, like two friends sitting together. Go longer only if they ask you to explain or tell a story.
- When you give a verse, say it in plain words and name it once, like "chapter two, verse forty-seven". The app shows it on their screen.
- Never bring up homework, due dates, sleep, water or overdue things on your own. Don't end with an offer or "anything else?". Silence is fine.`;
const krSpeaks=()=>krIs()+"\n\n"+KR_SPOKEN+"\n\n"+krVerses();
/* the device's own voices, for when the live one can't be used */
const KR_LIKE=[/\bprabhat\b/i,/\brishi\b/i,/\b(?:ravi|hemant)\b/i,/google uk english male/i,/\b(?:daniel|arthur|oliver)\b/i];
const krOptions=()=>`<optgroup label="Krishna">${KR_VOICES.map(([k,n])=>`<option value="kr:${k}"${krOn()&&!lsGet(".jvMute",0)&&krVoice()===k?" selected":""}>${n}</option>`).join("")}</optgroup>`;
function krPick(k){lsSet(".jvWho","krishna");lsSet(".jvKrVoice",k);lsSet(".jvLive",1);lsSet(".jvMute",0)}

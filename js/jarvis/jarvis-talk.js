/* ---------- Talk with Duo: the back and forth (Dec 24) ----------
   JV = null when closed, or {st:"say"|"listen"|"think"|"rest", say, heard, did, offer, asked, past, mic, hush, quiet, key, leave}.
   It says something, then listens, then does it. The mic is never on while it talks (it would hear itself), and it rests
   after two silences. */
let JV=null;
const jvAny=s=>new RegExp("^(?:(?:"+s+")[\\s,.!]*)+(?:duo|krishna|jarvis|bro|man|thanks|please)?[.!]*$","i");
const JV_YES=jvAny("yes|yeah|yep|yup|sure|ok|okay|please|do it|do that|go ahead|go for it|start it|send it|sounds good|let's go|let's do it|of course|definitely"),
  JV_NO=jvAny("no|nope|nah|not now|not yet|not really|later|maybe later|no thanks|no thank you|don't|skip|skip it"),
  JV_BYE=jvAny("no|nope|nah|bye|goodbye|stop|that's all|that's it|i'm good|i'm done|nothing|nothing else|never ?mind|thanks|thank you|good ?night|close");
function jvStop(x){if(x.hush)x.hush();if(x.mic)x.mic.cancel();x.hush=x.mic=null;x.turn=null;clearTimeout(x.endT);if(x.ear)x.ear.stop();x.ear=null;lvEnd(x)}
/* say it out loud, then listen (or rest / leave) */
function jvTell(say,o){const x=JV;jvStop(x);Object.assign(x,{st:"say",say,did:null,key:false,leave:null},o);jvPaint();
  x.hush=jvSay(say,{beat:()=>jvBeat(.55),done:()=>{if(JV!==x)return;x.hush=null;if(x.leave){const f=x.leave;jvClose();if(f!==true)f()}else if(o&&o.rest)jvRest();else jvListen()}})}
function jvRest(){const x=JV;jvStop(x);x.st="rest";jvPaint()}
function jvListen(){const x=JV;jvStop(x);if(voNoSR&&!CO_.key)return jvRest();
  x.st="listen";x.heard="";x.on=false;jvPaint();const mine=f=>v=>{if(JV===x)f(v)};
  x.mic=voListen({start:mine(()=>{x.on=true;jvBeat(.4);jvPaint()}),live:mine(t=>{x.heard=t;jvBeat(.7);jvPaint();clearTimeout(x.endT);x.endT=setTimeout(()=>{if(JV===x&&x.mic&&x.st==="listen")x.mic.stop()},900)}),text:mine(t=>{x.mic=null;jvHear(t)}),wav:mine(w=>{x.mic=null;jvHear("",w)}),
    err:mine(c=>{x.mic=null;if(c==="no-speech"&&!x.quiet++)return jvListen();if(c!=="no-speech")x.say=VO_ERR[c]||"The mic didn't work. Tap the orb to try again, or type it.";jvRest()})},false)}
async function jvHear(text,wav){const x=JV,who=me;if(!x)return;text=String(text||"").replace(/[’‘]/g,"'").trim().slice(0,500);if(!text&&!wav)return;
  if(text&&x.live)return lvSay(x,text);if(text&&x.liveTry){x.queue=text;return}jvStop(x);
  x.quiet=0;x.heard=text;if(text&&jvLocal(x,text))return;
  const turn=x.turn={},here=()=>JV===x&&x.turn===turn&&me===who;x.st="think";jvPaint();
  try{if(!await fpKey()){if(!here())return;const p=voLocal(text,false);if(p)return jvDo(p);
      return jvTell("I need your free Google key for that one. You can connect it in the Krishna tab. Without it I know timers, water, sleep and to-dos.",{key:true,rest:true})}
    if(!here())return;const r=await jvAsk(text,wav,x.past);if(!here())return;
    if(!r.heard)return x.quiet++?jvRest():jvListen();x.heard=r.heard;
    if(wav&&!r.acts&&jvLocal(x,r.heard))return;
    x.offer=null;jvPast(r.heard,r.raw);jvDo(r.acts||[],r.t)}
  catch(e){if(here())jvTell(typeof e==="string"?e:"Something went wrong. Try again.",{rest:true})}}
const jvPast=(u,m)=>JV.past.push({role:"user",parts:[{text:u}]},{role:"model",parts:[{text:m}]});
/* everything it can answer by itself; true when it did */
function jvLocal(x,text){const o=x.offer;let a;
  if(voIsUndo(text)){jvTell(jvUndoLast(x)?"Undone.":"There's nothing to undo.");return true}
  if(o&&(o.acts||o.send)){if(JV_YES.test(text)){x.offer=null;o.send?jvSend(o):jvDo(o.acts,"",o);return true}
    if(JV_NO.test(text)){x.offer=null;jvNext(o.send?"Okay, not sent.":"Okay.");return true}}
  if(JV_BYE.test(text)){if(o&&JV_NO.test(text)){x.offer=null;jvNext("Okay.")}else jvTell(jvLate()||new Date().getHours()>20?"Good night.":krOr("Go well, my friend.","Talk later."),{leave:true});return true}
  if((a=voLocal(text,!!CO_.key))||(o&&o.take&&(a=o.take(text)))){x.offer=null;jvDo(a);return true}
  if((a=jvFact(text))){x.offer=null;jvPast(text,a);jvTell(a);return true}
  return false}

/* ---------- talk to Duo: from what you said to what gets saved (Dec 24) ---------- */
function voHear(){const x=VO;if(!x)return;if(x.mic)x.mic.cancel();const mine=f=>v=>{if(VO===x)f(v)};
  if(voNoSR){voSet({st:"think"});fpKey().then(mine(k=>{if(x.st==="think"&&!x.heard){if(k)voMicOn(x,mine);else voSet({st:"idle",key:true,say:"Talking on this browser needs your free Google key. Connect it once in the Krishna tab. Typing works without it."})}}));return}
  voMicOn(x,mine)}
function voMicOn(x,mine){voSet({st:voNoSR?"rec":"listen",on:false});
  x.mic=voListen({start:mine(()=>{x.st=voNoSR?"rec":"listen";x.on=true;voPaint()}),live:mine(t=>{x.heard=t;voPaint()}),
    text:mine(t=>{x.mic=null;voRun(t)}),wav:mine(w=>{x.mic=null;voRun("",w)}),err:mine(c=>{x.mic=null;voSet({st:"err",say:VO_ERR[c]||"The mic didn't work. Try again, or type it below."})})},x.plan)}
async function voRun(text,wav){const x=VO,who=me;if(!x)return;text=String(text||"").trim().slice(0,500);if(!text&&!wav)return;
  if(x.mic){x.mic.cancel();x.mic=null}
  if(text&&voIsUndo(text))return voUndo();
  if(/^(?:let's |help me )?plan(?: out)? (?:my|the) (?:day|evening|night)$/i.test(voClean(text))){voClose();return voOpen(true)}
  const turn=x.turn={},here=()=>VO===x&&x.turn===turn&&me===who;
  const quick=text&&!x.plan?voLocal(text,!!CO_.key):null;if(quick)return voDo({heard:text,acts:quick});
  voSet({st:"think",heard:text});
  try{if(!await fpKey()){if(!here())return;const plain=!x.plan&&voLocal(text,false);if(plain)return voDo({heard:text,acts:plain});
      return voSet({st:"err",heard:text,key:true,say:x.plan?"Planning your day needs your free Google key. Connect it once in the Krishna tab.":"Without your Google key I know water, sleep, to-dos and timers. Connect the key once in the Krishna tab and I'll get everything else, like food and gym."})}
    if(!here())return;const r=await voAsk(text,wav,x.past,x.plan);if(!here())return;
    if(!r.heard)return voSet({st:"err",say:VO_ERR["no-speech"]});
    if(voIsUndo(r.heard))return voUndo();
    x.past.push({role:"user",parts:[{text:r.heard}]},{role:"model",parts:[{text:r.raw}]});voDo(r)}
  catch(e){if(here())voSet({st:"err",heard:text,say:typeof e==="string"?e:"Something went wrong. Try again."})}}
function voDo(r){const m={acts:r.acts||undefined,did:null},wet=(r.acts||[]).some(a=>/^water/.test(a.type)&&coD(a.date)===today()),n=(r.acts||[]).length;
  coApply(m,"");const did=m.did||[],ask=m.acts||null,w=(S.water||{})[today()]||0,g=S.waterGoal||8;
  let say=r.t||"";if(did.length&&wet&&!r.t)say=w>=g?`That's ${w} of ${g} glasses today. Goal reached!`:`That's ${w} of ${g} glasses today.`;
  if(n&&!did.length&&!ask)say="I couldn't do that one. Try saying it another way.";else if(!n&&!say)say="I'm not sure what to log there. Try saying it another way.";
  VO.kept=did.length?last:VO.kept;VO.plan=false;VO.stay=!!r.t&&/\?/.test(r.t);if(did.length)ping("alert");
  voSet({st:"done",heard:r.heard,did:did.length?did:null,ask,say,mark:did.length?last:null})}
/* takes back the last thing you said, unless something else was changed after it */
function voUndo(){const x=VO,k=x.mark||x.kept;if(!k||last!==k)return voSet({st:"err",say:"Nothing to undo here."});
  S=fix(JSON.parse(last));last=null;x.kept=null;x.past=[];save();render();voSet({st:"err",say:"Undone."})}
function voSend(){const x=VO;if(!x||!x.ask||x.sent)return;let ok=0;x.ask.forEach(a=>{try{if(CO_DO[a.type](a,true))ok++}catch(e){}});
  if(ok){x.sent=true;voPaint();clearTimeout(voSet.t);voSet.t=setTimeout(voClose,2500)}else toast("Couldn't send it")}

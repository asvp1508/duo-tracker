/* ---------- Talk with Duo: doing what you said (Dec 24) ----------
   Your own things are saved at once ("undo" takes them back). A message to your duo is read back first and only goes
   out when you say yes or tap Yes. */
function jvUndoLast(x){const k=x.mark;if(!k||last!==k)return false;S=fix(JSON.parse(k));last=null;x.mark=null;x.did=null;save();render();return true}
function jvDidLine(acts){const L=acts.map(a=>{if(/^water/.test(a.type)){const w=(S.water||{})[today()]||0,g=S.waterGoal||8;return `That's ${w} of ${g} glasses${w>=g?". Goal reached!":"."}`}
    if(a.type==="sleep")return `Got it, ${jvDur(sleepHrs(a)*60)}.`;if(a.type==="todo")return "Added to your list.";
    if(a.type==="timer_start")return `${a.subject&&subj(coSid(a.subject))?subj(coSid(a.subject)).name+" timer":"Timer"} is on. Go get it.`;if(a.type==="timer_stop")return "Timer stopped.";return ""}).filter(Boolean);
  return [...new Set(L)].join(" ")||"Done."}
/* acts: what to do. say: the AI's words, if it has any. o: the offer you said yes to. */
function jvDo(acts,say,o){const x=JV,m={acts:acts.slice(),did:null};coApply(m,"");
  const did=m.did||[],ask=m.acts||[],on=S.timer&&did.length&&acts.some(a=>a.type==="timer_start");if(did.length)x.mark=last;
  if(on&&o&&(o.todo||o.ev)){S.sess={todo:o.todo||"",ev:o.ev||"",mg:null};save()}
  if(ask.length){x.offer={k:"send",send:ask};return jvTell(`${did.length?"Done. ":""}${ask.map(coLabel).join(". ")}. Send it?`,{did})}
  if(acts.length&&!did.length)return jvTell("I couldn't do that one. Try saying it another way.");
  if(!acts.length)return jvTell(say||"I didn't get that. Say it another way?");
  const line=say||jvDidLine(acts);
  if(on)return jvTell(line,{did,leave:()=>openFocus()});
  if(acts.some(a=>a.type==="open"))return jvTell(say||"Here you go.",{did,leave:true});
  if(/\?\s*$/.test(line))return jvTell(line,{did});jvNext(line,did)}
/* adds the next offer to what it's saying, or just listens */
function jvNext(line,did){const x=JV;x.offer=jvOffer(x.asked);const say=line+(x.offer?" "+x.offer.q:"");if(x.offer)jvPast(x.heard||"(answered)",say);
  jvTell(say,{did:did||null})}
function jvSend(o){let ok=0;o.send.forEach(a=>{try{if(CO_DO[a.type](a,true))ok++}catch(e){}});jvNext(ok?"Sent.":"That didn't send. Try it from Chat.")}

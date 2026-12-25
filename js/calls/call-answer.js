/* ---------- calls: what the other side's call doc says, and picking up ---------- */
async function vcAccept(){const c=vc;if(!c||c.role!=="in"||c.st!=="inc")return;c.st="mic";c.wantCam=c.cam;lsSet(".vcCam",c.cam);clearTimeout(c.giveUp);vcRingStop();vcPaint();
  const ms=await vcOpen(c);if(vc!==c){vcStop(ms);return}if(!ms){vcDecline();return}
  c.ms=ms;await vcAnswer(c)}
async function vcAnswer(c){c.st="conn";vcPaint();const id=c.id,pc=await vcPeer(c);if(vc!==c||c.id!==id){pc.close();return}c.pc=pc;
  try{await pc.setRemoteDescription({type:"offer",sdp:c.offer});await vcFill(c);await pc.setLocalDescription(await pc.createAnswer());await vcGather(pc);if(vc!==c||c.pc!==pc)return;
    await vcWrite({id,to:c.peer,st:"ans",sdp:pc.localDescription.sdp,ct:vcTypes(pc.localDescription.sdp)});if(vc===c&&c.pc===pc&&!c.live)vcConnWatch(c)}
  catch(e){if(vc===c&&c.pc===pc)vcEnd(true,"Couldn't connect the call",{fail:vcDiag(c)})}}
/* they're ringing while I'm already in this call (they left and came back, or we both pressed Call): pick up without ringing */
function vcRejoin(c,d){vcRingStop();vcUnlink(c);clearTimeout(c.aloneT);c.id=d.id;c.offer=d.sdp;c.role="in";c.why="";vcAnswer(c)}
function vcDecline(){const c=vc;if(!c)return;vcWrite({id:c.id,to:c.peer,st:"dec"}).catch(()=>{});vcEnd(false,"")}
/* the buddy's call doc changed */
function vcPeerDoc(id,d){vcSeen[id]=d;if(!d||!d.id)return;const c=vc,nm=firstName(id);
  if(c&&c.peer===id&&c.id===d.id){
    if(c.role==="out"&&d.st==="ans"&&d.sdp&&c.pc&&!c.answered){c.answered=true;c.st="conn";clearTimeout(c.giveUp);vcRingStop();vcPaint();vcConnWatch(c);
      c.pc.setRemoteDescription({type:"answer",sdp:d.sdp}).catch(()=>{if(vc===c)vcEnd(true,"Couldn't connect the call",{fail:"answer"})})}
    else if(c.role==="out"&&d.st==="dec")vcEnd(false,nm+" can't talk right now");
    else if(d.st==="end"&&!(c.st==="alone"&&c.why==="left")){
      if(c.role==="in"&&c.st==="inc"){vcEnd(false,"Missed call from "+nm);osNotify("Missed call","from "+nm,"call")}
      else if(c.start)vcLeft();
      else if(d.bad)vcEnd(false,"Couldn't connect the call",{fail:vcDiag(c)});
      else vcEnd(false,nm+" left the call")}
    return}
  const fresh=Date.now()-(+d.at||0)<VC_RING_MS;
  if(d.to!==me||d.st!=="ring"||!fresh||!d.sdp||vcSeen["h:"+d.id])return;
  if(!buddyIds().includes(id))return;
  /* both pressed Call at once: one of the two picks up and the other keeps ringing, decided by account id */
  if(c){if(c.peer===id&&c.ms&&(c.st==="alone"||c.st==="ring"&&me>id)){vcSeen["h:"+d.id]=1;vcRejoin(c,d)}else if(c.peer!==id)vcSeen["h:"+d.id]=1;return}
  vcSeen["h:"+d.id]=1;const n=vc=vcNew(id,"in");n.id=d.id;n.offer=d.sdp;n.st="inc";vcOver=null;vcRingStart(true);vcPaint();osNotify("📞 "+nm+" is calling","Open Duo to answer","call");
  n.giveUp=setTimeout(()=>{if(vc===n&&n.st==="inc")vcEnd(false,"Missed call from "+nm)},VC_RING_MS+5e3)}
/* my own call doc changed (another of my devices picked up or declined) */
function vcMineDoc(d){if(!d||!vc||d.dev===VC_DEV||d.id!==vc.id)return;if(vc.role==="in"&&vc.st==="inc"&&(d.st==="ans"||d.st==="dec")){vcEnd(false,"");if(d.st==="ans")toast("Answered on your other device")}}

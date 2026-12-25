/* ---------- calls: ringing, rejoining and leaving ----------
   Each person signals in their own doc people/<uid>/parts/call, so the existing rules cover it: {json:"[]", id, to, st, sdp, at, dev, re}.
   The caller writes st:"ring" with an offer. The other side answers in THEIR doc with the same id: "ans" + answer, or "dec". Leaving
   writes "end". The offer is written once it's complete, so a whole call costs 2 or 3 writes each. re:1 = joining a call again.
   vc.st: inc (ringing here), mic (opening mic), ring (ringing there), conn, live, alone (they left, or the line dropped). */
const VC_RING_MS=60e3,VC_ALONE_MS=12e4,VC_DEV=Math.random().toString(36).slice(2,10);
let vc=null,vcOver=null,vcSeen={},vcRingT=0,vcLock=null;
const vcRef=()=>db.doc("people/"+me+"/parts/call");
const vcOK=()=>!!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function vcWrite(o){if(!db||!me)return Promise.resolve();return vcRef().set({json:"[]",at:Date.now(),dev:VC_DEV,...o}).catch(e=>{toast("Couldn't reach the call server. Check your connection.");throw e})}
/* incoming = two-tone ring every 2.5s, outgoing = soft ringback every 3s */
function vcRingStart(inc){vcRingStop();const f=()=>{try{inc?tones([[784,0,.35],[988,.38,.35],[784,1,.35],[988,1.38,.35]],.16):tones([[440,0,1],[480,0,1]],.05)}catch(e){}if(inc&&navigator.vibrate)try{navigator.vibrate([400,200,400])}catch(e){}};f();vcRingT=setInterval(f,inc?2500:3000)}
function vcRingStop(){clearInterval(vcRingT);vcRingT=0;if(navigator.vibrate)try{navigator.vibrate(0)}catch(e){}}
async function vcAwake(){try{if(navigator.wakeLock&&!vcLock){const w=await navigator.wakeLock.request("screen");if(!vc){w.release();return}vcLock=w;w.addEventListener("release",()=>{if(vcLock===w)vcLock=null})}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(vc&&vc.live&&!document.hidden)vcAwake()});
const vcNew=(peer,role)=>{const cam=lsGet(".vcCam",role==="out");return {id:uid(),peer,role,st:"mic",mic:role==="in"||lsGet(".vcMic",true)!==false,cam,wantCam:cam,r:{},rx:{}}};
async function vcCall(b,re){
  if(vc){if(vc.min){vc.min=false;vcPaint()}else toast("You're already in a call");return}
  if(!vcOK()){toast("This browser can't do calls.");return}if(!db||!me){toast("Still connecting, try again in a second");return}
  const c=vc=vcNew(b,"out");c.re=!!re;vcOver=null;vcPaint();
  const ms=await vcOpen(c);if(vc!==c){vcStop(ms);return}if(!ms){vcEnd(false,"");return}
  c.ms=ms;await vcDial(c)}
/* ring them. Also used to get back in after a drop */
async function vcDial(c){c.st="ring";c.role="out";c.answered=false;vcPaint();
  const pc=await vcPeer(c);if(vc!==c||c.st!=="ring"){pc.close();return}
  c.pc=pc;vcLanes(c);if(!c.re)vcRingStart(false);
  try{await pc.setLocalDescription(await pc.createOffer());await vcGather(pc);if(vc!==c||c.pc!==pc)return;
    await vcWrite({id:c.id,to:c.peer,st:"ring",sdp:pc.localDescription.sdp,ct:vcTypes(pc.localDescription.sdp),...(c.re?{re:1}:{})})}
  catch(e){if(vc===c&&c.pc===pc)vcEnd(false,"Couldn't start the call",{fail:"offer"});return}
  if(vc!==c||c.pc!==pc)return;
  c.giveUp=setTimeout(()=>{if(vc!==c||c.live||c.pc!==pc)return;if(!c.start)chatSend("tried to call you 📞 (missed call)",{s:1});vcEnd(true,c.start?"Call dropped":"No answer")},VC_RING_MS);
  const d=vcSeen[c.peer];if(d)vcPeerDoc(c.peer,d)}
/* the line went dead: the one who called rings again by itself, the other waits and picks up by itself */
function vcLost(){const c=vc;if(!c||!c.start)return;vcUnlink(c);c.st="alone";c.why="lost";c.re=true;vcPaint();vcAloneWatch(c);
  if(c.role==="out")setTimeout(()=>{if(vc===c&&c.st==="alone"){c.id=uid();vcDial(c)}},2500)}
/* they left: like Meet, I stay in the call, and leave by myself after two minutes alone */
function vcLeft(){const c=vc;vcUnlink(c);c.st="alone";c.why="left";c.min=false;vcPaint();vcAloneWatch(c);try{tones([[520,0,.15],[390,.14,.25]],.08)}catch(e){}}
function vcAloneWatch(c){clearTimeout(c.aloneT);c.aloneT=setTimeout(()=>{if(vc===c&&c.st==="alone")vcEnd(false,c.why==="lost"?"Call dropped":firstName(c.peer)+" left the call")},VC_ALONE_MS)}
const vcDur=ms=>{const s=Math.floor(ms/1e3),h=Math.floor(s/3600),m=Math.floor(s/60)%60;return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(s%60).padStart(2,"0")};
/* leave. o.fail = it never connected (the text says how far it got), o.quiet = no "You left" page */
function vcEnd(tell,msg,o={}){const c=vc;if(!c)return;vcRingStop();vcUnlink(c);clearTimeout(c.aloneT);vc=null;vcStop(c.ms);if(vcLock){try{vcLock.release()}catch(e){}vcLock=null}
  if(tell&&c.st!=="mic"&&c.st!=="alone")vcWrite({id:c.id,to:c.peer,st:"end",...(o.fail?{bad:1}:{})}).catch(()=>{});
  vcOver=msg&&!o.quiet?{peer:c.peer,msg,fail:o.fail||"",dur:c.start?vcDur(Date.now()-c.start):""}:null;vcPaint();
  if(c.start)try{tones([[660,0,.2],[440,.18,.35]],.1)}catch(e){}}
const vcHang=()=>vcEnd(true,vc&&vc.start?"You left the call":"Call canceled",{quiet:!(vc&&vc.start)});
addEventListener("pagehide",()=>{if(vc&&db&&me&&vc.st!=="mic"&&vc.st!=="alone")vcRef().set({json:"[]",id:vc.id,to:vc.peer,st:vc.st==="inc"?"dec":"end",at:Date.now(),dev:VC_DEV}).catch(()=>{})});

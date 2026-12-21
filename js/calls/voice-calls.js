/* ---------- in-app voice calls (WebRTC, added 2026-12-19) ----------
   Signalling uses each person's own doc people/<uid>/parts/call, so the existing rules cover it:
   {json:"[]", id, to, st, sdp, at, dev}. Caller writes st:"ring" + offer sdp; callee answers in THEIR own doc
   with the same id: st:"ans" + answer sdp, or st:"dec". Either side hangs up with st:"end".
   ICE is gathered fully before the sdp is written (no trickle), so each side writes once per step.
   Voice goes straight between the two devices (Google STUN, no relay server). Rings only while the app is open. */
const VC_RING_MS=45e3,VC_DEV=Math.random().toString(36).slice(2,10);
let vc=null,vcSeen={},vcMine=null;
/* 2026-12-19: STUN alone failed on Arjun's first real call ("couldn't connect"), so calls also get a relay (TURN).
   Open Relay's static-auth server uses the standard TURN REST scheme: username "<expiry>:<name>", password = base64 HMAC-SHA1(secret, username).
   Ports 80/443 + TLS on 443 get through most home, school and phone networks. The relay is only used when a direct path fails. */
const VC_TURN={host:"staticauth.openrelay.metered.ca",secret:"openrelayprojectsecret"};
async function vcIce(){const ice=[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302"]}];
  try{const user=Math.floor(Date.now()/1e3+86400)+":duo",k=await crypto.subtle.importKey("raw",new TextEncoder().encode(VC_TURN.secret),{name:"HMAC",hash:"SHA-1"},false,["sign"]),
    sig=new Uint8Array(await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(user))),cred=btoa(String.fromCharCode(...sig)),h=VC_TURN.host;
    ice.push({urls:["turn:"+h+":80","turn:"+h+":80?transport=tcp","turn:"+h+":443","turn:"+h+":443?transport=tcp","turns:"+h+":443?transport=tcp"],username:user,credential:cred})}catch(e){}
  return ice}
const vcTypes=sdp=>[...new Set((String(sdp).match(/ typ (host|srflx|prflx|relay)/g)||[]).map(x=>x.slice(5)))].join(",")||"none";
const vcRef=()=>db.doc("people/"+me+"/parts/call");
const vcOK=()=>!!(window.RTCPeerConnection&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function vcWrite(o){if(!db||!me)return Promise.resolve();return vcRef().set({json:"[]",at:Date.now(),dev:VC_DEV,...o}).catch(e=>{toast("Couldn't reach the call server. Check your connection.");throw e})}
function vcGather(pc){return new Promise(r=>{if(pc.iceGatheringState==="complete")return r();const t=setTimeout(r,6000);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete"){clearTimeout(t);r()}})})}
async function vcMic(){try{return await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})}
  catch(e){toast(e&&e.name==="NotAllowedError"?"The app needs your microphone for calls. Allow it in the browser's site settings.":"Couldn't open your microphone.");return null}}
async function vcPeer(){const pc=new RTCPeerConnection({iceServers:await vcIce()});
  pc.ontrack=e=>{const a=document.getElementById("vcAudio");if(a){a.srcObject=e.streams[0]||new MediaStream([e.track]);a.play().catch(()=>{})}};
  pc.onconnectionstatechange=()=>{if(!vc||vc.pc!==pc)return;const s=pc.connectionState;
    if(s==="connected"){if(!vc.live){vc.live=Date.now();vcRingStop();vcPaint()}clearTimeout(vc.drop)}
    else if(s==="disconnected"){clearTimeout(vc.drop);vc.drop=setTimeout(()=>{if(vc&&vc.pc===pc&&pc.connectionState!=="connected")vcEnd(true,"Call dropped")},8e3);vcPaint()}
    else if(s==="failed")vcEnd(true,vc.live?"Call dropped":"Couldn't connect. Your networks may block direct calls.")};
  return pc}
/* ring sounds: incoming = two-tone ring every 2.5s, outgoing = soft ringback every 3s */
function vcRingStart(inc){vcRingStop();const f=()=>{try{inc?tones([[784,0,.35],[988,.38,.35],[784,1,.35],[988,1.38,.35]],.16):tones([[440,0,1],[480,0,1]],.05)}catch(e){}if(inc&&navigator.vibrate)try{navigator.vibrate([400,200,400])}catch(e){}};f();vcRingT=setInterval(f,inc?2500:3000)}
let vcRingT=0;function vcRingStop(){clearInterval(vcRingT);vcRingT=0;if(navigator.vibrate)try{navigator.vibrate(0)}catch(e){}}
async function vcCall(b){
  if(vc){toast("You're already in a call");return}if(!vcOK()){toast("This browser can't do voice calls.");return}if(!db||!me){toast("Still connecting, try again in a second");return}
  vc={id:uid(),peer:b,role:"out",st:"mic"};vcPaint();
  const ms=await vcMic();if(!ms||!vc||vc.st!=="mic"){if(ms)ms.getTracks().forEach(t=>t.stop());if(vc&&vc.st==="mic"){vc=null;vcPaint()}return}
  const pc=await vcPeer();if(!vc||vc.st!=="mic"){pc.close();ms.getTracks().forEach(t=>t.stop());if(vc&&vc.st==="mic"){vc=null;vcPaint()}return}vc.pc=pc;vc.ms=ms;vc.st="ring";ms.getTracks().forEach(t=>pc.addTrack(t,ms));vcPaint();vcRingStart(false);
  try{await pc.setLocalDescription(await pc.createOffer());await vcGather(pc);if(!vc||vc.pc!==pc)return;
    await vcWrite({id:vc.id,to:b,st:"ring",sdp:pc.localDescription.sdp,ct:vcTypes(pc.localDescription.sdp)})}catch(e){if(vc&&vc.pc===pc)vcEnd(false,"Couldn't start the call");return}
  vc.giveUp=setTimeout(()=>{if(vc&&vc.pc===pc&&!vc.live){chatSend("tried to call you 📞 (missed call)",{s:1});vcEnd(true,"No answer")}},VC_RING_MS);
  const d=vcSeen[b];if(d)vcPeerDoc(b,d)}
async function vcAccept(){if(!vc||vc.role!=="in"||vc.st!=="inc")return;vc.st="mic";vcRingStop();vcPaint();const c=vc;
  const ms=await vcMic();if(vc!==c){if(ms)ms.getTracks().forEach(t=>t.stop());return}if(!ms){vcDecline();return}
  const pc=await vcPeer();if(vc!==c){pc.close();ms.getTracks().forEach(t=>t.stop());return}c.pc=pc;c.ms=ms;c.st="conn";ms.getTracks().forEach(t=>pc.addTrack(t,ms));vcPaint();
  try{await pc.setRemoteDescription({type:"offer",sdp:c.offer});await pc.setLocalDescription(await pc.createAnswer());await vcGather(pc);if(vc!==c)return;
    await vcWrite({id:c.id,to:c.peer,st:"ans",sdp:pc.localDescription.sdp,ct:vcTypes(pc.localDescription.sdp)})}catch(e){if(vc===c)vcEnd(true,"Couldn't connect the call")}}
function vcDecline(){if(!vc)return;const c=vc;vcWrite({id:c.id,to:c.peer,st:"dec"}).catch(()=>{});vcEnd(false,"")}
function vcHang(){vcEnd(true,"Call ended")}
function vcEnd(tell,msg){const c=vc;if(!c)return;vc=null;vcRingStop();clearTimeout(c.giveUp);clearTimeout(c.drop);clearInterval(c.tick);
  if(tell&&c.st!=="mic")vcWrite({id:c.id,to:c.peer,st:"end"}).catch(()=>{});
  try{c.pc&&c.pc.close()}catch(e){}if(c.ms)c.ms.getTracks().forEach(t=>t.stop());const a=document.getElementById("vcAudio");if(a)a.srcObject=null;
  if(c.live&&msg)msg+=" · "+vcDur(Date.now()-c.live);vcPaint();if(msg)toast(msg);if(c.live)try{tones([[660,0,.2],[440,.18,.35]],.1)}catch(e){}}
function vcMute(){if(!vc||!vc.ms)return;vc.muted=!vc.muted;vc.ms.getAudioTracks().forEach(t=>t.enabled=!vc.muted);vcPaint()}
const vcDur=ms=>{const s=Math.floor(ms/1e3);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
/* the buddy's call doc changed */
function vcPeerDoc(id,d){vcSeen[id]=d;if(!d||!d.id)return;const fresh=Date.now()-(+d.at||0)<VC_RING_MS;
  if(vc&&vc.peer===id&&vc.id===d.id){
    if(vc.role==="out"&&d.st==="ans"&&d.sdp&&vc.pc&&!vc.answered){vc.answered=true;vc.st="conn";clearTimeout(vc.giveUp);vcRingStop();vcPaint();vc.pc.setRemoteDescription({type:"answer",sdp:d.sdp}).catch(()=>vcEnd(true,"Couldn't connect the call"))}
    else if(vc.role==="out"&&d.st==="dec")vcEnd(false,firstName(id)+" can't talk right now");
    else if(d.st==="end"){const missed=vc.role==="in"&&vc.st==="inc";vcEnd(false,missed?"Missed call from "+firstName(id):"Call ended");if(missed)osNotify("Missed call","from "+firstName(id),"call")}
    return}
  if(d.to===me&&d.st==="ring"&&fresh&&d.sdp&&!vcSeen["h:"+d.id]){vcSeen["h:"+d.id]=1;
    if(vc)return; /* one call at a time: the other caller just hears no answer */
    if(!buddyIds().includes(id))return;
    vc={id:d.id,peer:id,role:"in",st:"inc",offer:d.sdp};vcRingStart(true);vcPaint();osNotify("📞 "+firstName(id)+" is calling","Open Duo to answer","call");
    vc.giveUp=setTimeout(()=>{if(vc&&vc.id===d.id&&vc.st==="inc")vcEnd(false,"Missed call from "+firstName(id))},VC_RING_MS+5e3)}}
/* my own call doc changed (another of my devices picked up or declined) */
function vcMineDoc(d){vcMine=d;if(!d||!vc||d.dev===VC_DEV||d.id!==vc.id)return;if(vc.role==="in"&&vc.st==="inc"&&(d.st==="ans"||d.st==="dec"))vcEnd(false,d.st==="ans"?"Answered on your other device":"")}
function vcPaint(){let el=document.getElementById("vcall");
  if(!vc){if(el)el.remove();return}
  if(!el){el=document.createElement("div");el.id="vcall";el.setAttribute("role","dialog");el.setAttribute("aria-live","polite");document.body.appendChild(el)}
  const nm=esc(firstName(vc.peer));
  const st=vc.st==="inc"?"is calling you…":vc.st==="mic"?"Allow the microphone…":vc.st==="ring"?"Ringing…":vc.live?(vc.pc&&vc.pc.connectionState==="disconnected"?"Reconnecting…":`<span data-vct>${vcDur(Date.now()-vc.live)}</span>`):"Connecting…";
  el.className=vc.st==="inc"?"inc":"";
  el.innerHTML=`<div class="vcbox"><div class="vcav">${nm.slice(0,1).toUpperCase()||"?"}</div><b>${nm}</b><span class="mute">${st}</span>
   <div class="vcbtns">${vc.st==="inc"?`<button class="vcno" data-vc="dec" aria-label="Decline">✕<small>Decline</small></button><button class="vcyes" data-vc="acc" aria-label="Accept">📞<small>Accept</small></button>`
   :`<button class="vcmute${vc.muted?" on":""}" data-vc="mute" aria-pressed="${!!vc.muted}" ${vc.ms?"":"disabled"}>${vc.muted?"🔇":"🎙️"}<small>${vc.muted?"Unmute":"Mute"}</small></button><button class="vcno" data-vc="end" aria-label="Hang up">✕<small>${vc.st==="ring"||vc.st==="mic"?"Cancel":"Hang up"}</small></button>`}</div></div>`;
  clearInterval(vc.tick);if(vc.live)vc.tick=setInterval(()=>{const t=document.querySelector("[data-vct]");if(t&&vc&&vc.live)t.textContent=vcDur(Date.now()-vc.live)},1e3)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-vc]");if(!b)return;const a=b.dataset.vc;if(a==="acc")vcAccept();else if(a==="dec")vcDecline();else if(a==="mute")vcMute();else if(a==="end")vcHang()});
addEventListener("pagehide",()=>{if(vc&&db&&me&&vc.st!=="mic")vcRef().set({json:"[]",id:vc.id,to:vc.peer,st:vc.role==="in"&&vc.st==="inc"?"dec":"end",at:Date.now(),dev:VC_DEV}).catch(()=>{})});

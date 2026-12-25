/* ---------- calls: the line between the two devices (WebRTC) ----------
   Every call opens the same four lanes up front: 0 voice, 1 camera, 2 screen, 3 screen sound. Camera and screen share then just put
   something on their lane, with no new handshake and nothing written to Firebase. Mute, camera, hand and reactions travel over a small
   data channel on the same line. */
async function vcPeer(c){const pc=new RTCPeerConnection({iceServers:await vcIce(c.peer),bundlePolicy:"max-bundle"});
  c.rx={};c.r={mic:true,cam:false,scr:false,hand:false};c.dc=null;
  pc.ontrack=e=>{if(!vc||vc.pc!==pc)return;const i=pc.getTransceivers().indexOf(e.transceiver);c.rx[i]=new MediaStream([e.track]);
    const a=document.getElementById(i===0?"vcAudio":i===3?"vcShareAudio":"");if(a){a.srcObject=c.rx[i];a.play().catch(()=>{})}
    vcPaint()};
  pc.oniceconnectionstatechange=()=>{if(vc&&vc.pc===pc&&!vc.live)vcPaint()};
  pc.onconnectionstatechange=()=>{if(!vc||vc.pc!==pc)return;const s=pc.connectionState;
    if(s==="connected"){clearTimeout(c.drop);clearTimeout(c.connT);clearTimeout(c.giveUp);if(!c.live){c.live=true;c.st="live";c.start=c.start||Date.now();vcRingStop();vcAwake();vcRoute(c)}}
    else if(s==="disconnected"){clearTimeout(c.drop);c.drop=setTimeout(()=>{if(vc===c&&c.pc===pc&&pc.connectionState!=="connected")vcLost()},6e3)}
    else if(s==="failed"){if(c.live)vcLost();else vcEnd(true,"Couldn't connect the call",{fail:vcDiag(c)})}
    vcPaint()};
  return pc}
/* the caller sets the lanes up. Both ends name one stream, so an app that hasn't refreshed yet still gets the voice */
function vcLanes(c){const pc=c.pc,ms=c.ms,o={direction:"sendrecv",streams:[ms]};
  pc.addTransceiver(ms.getAudioTracks()[0],o);pc.addTransceiver(ms.getVideoTracks()[0]||"video",o);pc.addTransceiver("video",o);pc.addTransceiver("audio",o);vcReady(c)}
/* the one answering fills the lanes the offer brought */
async function vcFill(c){const L=c.pc.getTransceivers(),out=[c.ms.getAudioTracks()[0],c.ms.getVideoTracks()[0]];
  for(const [i,t] of L.entries()){t.direction="sendrecv";try{t.sender.setStreams&&t.sender.setStreams(c.ms)}catch(e){}if(out[i])await t.sender.replaceTrack(out[i])}
  vcReady(c)}
function vcReady(c){c.tx=c.pc.getTransceivers();const dc=c.dc=c.pc.createDataChannel("duo",{negotiated:true,id:1});
  dc.onopen=()=>{if(vc===c)vcTell()};dc.onmessage=e=>{if(vc!==c||c.dc!==dc)return;let m;try{m=JSON.parse(e.data)}catch(x){return}
    if(m.t==="st"){const up=m.hand&&!c.r.hand;c.r={mic:!!m.mic,cam:!!m.cam,scr:!!m.scr,hand:!!m.hand};if(up)try{tones([[660,0,.15],[880,.14,.2]],.08)}catch(x){}vcPaint()}
    else if(m.t==="re"&&VC_REACT.includes(m.e))vcFloat(m.e,firstName(c.peer))}}
function vcPost(o){const d=vc&&vc.dc;if(d&&d.readyState==="open")try{d.send(JSON.stringify(o));return true}catch(e){}return false}
/* tell the other side what I have on */
function vcTell(){if(vc)vcPost({t:"st",mic:vc.mic,cam:vc.cam,scr:!!vc.sms,hand:!!vc.hand})}
/* a call that goes through the relay server uses up its free monthly allowance, so its picture is kept smaller */
async function vcRoute(c){try{const s=await c.pc.getStats(),by={};s.forEach(x=>by[x.id]=x);
    s.forEach(x=>{if(x.type==="transport"&&x.selectedCandidatePairId){const p=by[x.selectedCandidatePairId]||{};c.relayed=[p.localCandidateId,p.remoteCandidateId].some(k=>by[k]&&by[k].candidateType==="relay")}})}catch(e){}
  vcLimit(c)}
function vcLimit(c){[[1,1.5e6,35e4],[2,2.5e6,6e5]].forEach(([i,direct,relay])=>{const t=c.tx&&c.tx[i];if(!t||!t.sender.track)return;
  try{const p=t.sender.getParameters();if(!p.encodings||!p.encodings.length)return;p.encodings[0].maxBitrate=c.relayed?relay:direct;t.sender.setParameters(p).catch(()=>{})}catch(e){}})}
function vcGather(pc){return new Promise(r=>{if(pc.iceGatheringState==="complete")return r();const t=setTimeout(r,5000);pc.addEventListener("icegatheringstatechange",()=>{if(pc.iceGatheringState==="complete"){clearTimeout(t);r()}})})}
/* close the line but keep my camera and mic, ready to join again */
function vcUnlink(c){clearTimeout(c.drop);clearTimeout(c.connT);clearTimeout(c.giveUp);if(c.pc){c.pc.onconnectionstatechange=null;try{c.pc.close()}catch(e){}}
  c.pc=c.dc=c.tx=null;c.rx={};c.live=false;c.answered=false;if(c.sms){vcStop(c.sms);c.sms=null}
  ["vcAudio","vcShareAudio"].forEach(k=>{const a=document.getElementById(k);if(a)a.srcObject=null})}

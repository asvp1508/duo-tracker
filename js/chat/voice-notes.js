/* ---------- voice notes ----------
   Hold-free: tap 🎤 to record, tap again to send (up to 60s). The clip is stored as a small Opus file in your own parts
   folder (people/<you>/parts/vn-<id>, so no rules change) and the chat message carries v:{id,d}. Clips older than 30 days
   are deleted by the sender's app. */
const VN_MAX=60e3,VNC={};let VNR=null;
const vnRef=(uid,id)=>db.collection("people/"+uid+"/parts").doc("vn-"+id);
async function vnStart(){if(VNR)return vnStop(true);if(!navigator.mediaDevices||!window.MediaRecorder){toast("This browser can't record audio");return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){toast("Mic is blocked. Allow it in the browser to send voice notes");return}
  const mt=["audio/webm;codecs=opus","audio/mp4","audio/webm"].find(x=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(x))||"";
  const rec=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000}),parts=[];VNR={rec,st,parts,t0:Date.now(),mt:rec.mimeType||mt,send:false};
  rec.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};rec.onstop=()=>vnDone();rec.start(1000);
  VNR.iv=setInterval(()=>{const el=document.getElementById("vnLive");const ms=Date.now()-VNR.t0;if(el)el.textContent=fmtClock(ms).slice(2);if(ms>=VN_MAX)vnStop(true)},250);vnPaint()}
function vnStop(send){if(!VNR)return;VNR.send=send;clearInterval(VNR.iv);try{VNR.rec.stop()}catch(e){}VNR.st.getTracks().forEach(t=>t.stop())}
async function vnDone(){const R=VNR;VNR=null;vnPaint();if(!R||!R.send)return;const d=Math.min(VN_MAX,Date.now()-R.t0);if(d<800){toast("Too short, hold on a bit longer");return}
  const blob=new Blob(R.parts,{type:R.mt||"audio/webm"});if(blob.size>700e3){toast("That clip is too big to send");return}
  const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(",")[1]||"");fr.readAsDataURL(blob)});
  const id=uid()+uid();try{await vnRef(me,id).set({json:"[]",a:b64,mt:blob.type,d,t:Date.now()})}catch(e){toast("Couldn't send the voice note");return}
  VNC[me+"/"+id]={a:b64,mt:blob.type};chatSend("",{v:{id,d}})}
function vnPaint(){const b=document.getElementById("vnBtn");if(b){b.classList.toggle("rec",!!VNR);b.innerHTML=VNR?`<span class="vdot"></span><span id="vnLive">0:00</span> · Send`:"🎤";b.setAttribute("aria-label",VNR?"Stop and send voice note":"Record a voice note")}const x=document.getElementById("vnX");if(x)x.hidden=!VNR}
async function vnPlay(from,id,btn){const k=from+"/"+id;let c=VNC[k];
  if(!c){btn.disabled=true;try{const d=await getSaved(vnRef(from,id));c=d.exists?d.data():null;if(c)VNC[k]=c}catch(e){}btn.disabled=false}
  if(!c||!c.a){toast("That voice note isn't available anymore");return}
  if(vnPlay.au){vnPlay.au.pause();document.querySelectorAll(".vn.play").forEach(x=>x.classList.remove("play"));if(vnPlay.k===k){vnPlay.au=null;vnPlay.k="";return}}
  const au=new Audio("data:"+(c.mt||"audio/webm")+";base64,"+c.a);vnPlay.au=au;vnPlay.k=k;const v=btn.closest(".vn");v.classList.add("play");
  au.ontimeupdate=()=>{const p=v.querySelector(".vbar i");if(p&&au.duration&&isFinite(au.duration))p.style.width=(au.currentTime/au.duration*100)+"%"};au.onended=()=>{v.classList.remove("play");vnPlay.au=null;vnPlay.k=""};au.play().catch(()=>toast("Couldn't play it on this device"))}
function vnHTML(x){const d=Math.round((+x.v.d||0)/1e3);return `<span class="vn"><button type="button" class="vplay" data-vn="${esc(x.from)}|${esc(x.v.id)}" aria-label="Play voice note">▶</button><span class="vbar">${[...Array(18)].map((_,i)=>`<b style="height:${6+((i*37+d*11)%13)}px"></b>`).join("")}<i></i></span><small>0:${pad(Math.min(59,d))}</small></span>`}
document.addEventListener("click",e=>{const b=e.target.closest("[data-vn]");if(!b)return;e.stopPropagation();const[f,id]=b.dataset.vn.split("|");vnPlay(f,id,b)},true);
async function vnClean(){if(!db||!me||vnClean.done||!chatReady||!CHAT[me]||!buddyIds().every(b=>CHAT[b]))return;vnClean.done=true;/* looks at every photo, so once a week is enough */if(Date.now()-lsGet(".vnClean",0)<7*864e5)return;const keep=starKept();try{const L=await Promise.all(partMedia(me).map(q=>q.get()));lsSet(".vnClean",Date.now());for(const d of L.flatMap(s=>s.docs)){if(keep.has(d.id))continue;const t=+(d.data()||{}).t||0;if(Date.now()-t>30*864e5)await d.ref.delete()}}catch(e){}}

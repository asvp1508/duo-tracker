/* ---------- study timelapse: what you see ----------
   The Study tab card, the camera setup sheet, the red "Filming" light and the clip player. */
const LPU={};/* clip id → object URLs */
const lpUrl=(c,k)=>{const o=LPU[c.id]||(LPU[c.id]={});return o[k]||(o[k]=URL.createObjectURL(c[k]))};
const lpForget=id=>{Object.values(LPU[id]||{}).forEach(u=>URL.revokeObjectURL(u));delete LPU[id]};
const lpSize=b=>(b/1048576).toFixed(b<10485760?1:0)+" MB";
const lpStat=()=>LP.on?`Filming · ${LP.on.keys.length} picture${LP.on.keys.length===1?"":"s"}`:LP.busy?`Making your clip · ${Math.round(LP.busy.p*100)}%`:"";
function lpCard(){if(peek)return "";const F=LP.left;
  const act=LP.on?`<button data-act="lpStop">Stop and make the clip</button>`:LP.busy?"":lpOK()?`<button class="go" data-act="lpSet">Set up the camera</button>`:"";
  return `<section class="card wide lpcard"><div class="row"><div class="grow"><h2>Study timelapse</h2><p class="mute">${lpOK()?"Film yourself studying and get the whole session back as a clip of 15 seconds or less. No sound, and the video stays on this device.":"This browser can't make videos. Open Duo in an up-to-date Chrome, Edge or Safari to film a timelapse."}</p></div>${act}</div>
  <p class="lpstat" data-lp="stat"${lpStat()?"":" hidden"}>${lpStat()}</p>
  ${F&&!LP.busy?`<div class="row lpleft"><span class="grow"><b>${esc(F.name)}, ${niceDate(dayOf(F.at))}</b><br><span class="mute">Filmed, but not made into a clip yet.</span></span><button data-act="lpDrop">Delete</button><button class="go" data-act="lpRetry">Make the clip</button></div>`:""}
  ${LP.clips.length?`<div class="lpgrid">${LP.clips.map(c=>`<button class="lpclip" data-act="lpOpen" data-id="${esc(c.id)}" aria-label="Play ${esc(c.name)}, ${esc(niceDate(dayOf(c.at)))}"><img src="${lpUrl(c,"poster")}" alt=""><b>${esc(c.name)}</b><span class="mute">${fmtDur(c.ms)} · ${niceDate(dayOf(c.at))}</span></button>`).join("")}</div>`:""}</section>`}
/* repaint only the bits that change while filming, never the whole page */
function lpDot(){const s=lpStat();document.querySelectorAll('[data-lp="stat"]').forEach(e=>{e.textContent=s;e.hidden=!s});
  const top=document.querySelector("#focus .ftop");if(!top)return;let b=top.querySelector(".lpfb");
  if(!b){if(!lpOK())return;b=document.createElement("button");b.className="lpfb";top.insertBefore(b,top.lastElementChild)}
  const t=s||"Film a timelapse";if(b.textContent!==t)b.textContent=t;b.classList.toggle("on",!!LP.on);b.disabled=!!LP.busy;b.dataset.act=LP.on?"lpStop":"lpSet"}

function lpSheet(html,cls,gone){document.getElementById("lpSheet")?.remove();const el=document.createElement("div");el.className="sheet";el.id="lpSheet";el.innerHTML=`<form class="${cls}" autocomplete="off">${html}</form>`;document.body.appendChild(el);
  const shut=()=>{if(!el.isConnected)return;el.remove();removeEventListener("keydown",k,true);gone()},k=e=>{if(e.key==="Escape"){e.stopPropagation();shut()}};addEventListener("keydown",k,true);
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest("[data-x]"))shut()});return {el,f:el.querySelector("form"),shut}}

async function lpSetup(){if(peek||LP.on||LP.busy||!lpOK())return;let st;
  try{st=await lpCam(lsGet(".lpCam",""))}catch(e){try{st=await lpCam()}catch(e2){toast(e2.name==="NotFoundError"?"No camera found on this device":"The camera is blocked or in use. Allow it in your browser's site settings, then try again");return}}
  const live=lpLive(),L=S.subjects,cams=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="videoinput");let kept=false;
  const {f,shut}=lpSheet(`<h2>Set up your shot</h2><video class="lpprev" autoplay muted playsinline></video><p class="mute">Prop this device so it can see you and your desk, and plug it in for long sessions. ${matchMedia("(pointer:coarse)").matches?"Keep Duo open on the screen: leaving the app stops the camera.":"You can use other tabs, but closing the lid stops the camera."}</p>
  ${cams.length>1?`<label>Camera<select name="cam">${cams.map((c,i)=>`<option value="${esc(c.deviceId)}">${esc(c.label||"Camera "+(i+1))}</option>`).join("")}</select></label>`:""}
  ${live?"":`<label>Studying<select name="sub">${L.map(s=>`<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("")}<option value="">Just studying</option></select></label>`}
  <div class="row lpend"><button type="button" data-x>Cancel</button><button class="go">${live?"Start filming":"Start studying and filming"}</button></div>`,"lpset",()=>{if(!kept)lpKill(st)});
  const v=f.querySelector("video");v.srcObject=st;const now=()=>(st.getVideoTracks()[0].getSettings()||{}).deviceId;
  if(f.cam){f.cam.value=now();f.cam.onchange=async()=>{const id=f.cam.value;lpKill(st);try{st=await lpCam(id)}catch(e){toast("Couldn't open that camera");shut();return}if(!f.isConnected){lpKill(st);return}v.srcObject=st;lsSet(".lpCam",id)}}
  f.addEventListener("submit",async e=>{e.preventDefault();e.stopPropagation();if(kept)return;kept=true;const sid=f.sub?f.sub.value:"";shut();
    if(!await lpStart(st))return;if(!lpLive())studyStart(sid);render();lpDot()})}

function lpPlay(id){const c=LP.clips.find(x=>x.id===id);if(!c)return;const file=new File([c.b],`${c.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"study"}-timelapse-${dayOf(c.at)}.mp4`,{type:"video/mp4"});
  let can=false;try{can=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
  const {el,f,shut}=lpSheet(`<h2>${esc(c.name)}</h2><p class="mute">${fmtDur(c.ms)} in ${Math.round(c.sec)} seconds · ${niceDate(dayOf(c.at))} · ${lpSize(c.b.size)}</p><video class="lpvid" src="${lpUrl(c,"b")}" autoplay loop muted playsinline controls></video>
  <div class="row lpend"><button type="button" data-del>Delete</button><span class="grow"></span>${can?`<button type="button" data-share>Share</button>`:""}<a class="lpsave" href="${lpUrl(c,"b")}" download="${esc(file.name)}">Save video</a></div><button type="button" class="lpx" data-x aria-label="Close">✕</button>`,"lpplay",()=>{});
  f.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation()});
  el.addEventListener("click",async e=>{if(e.target.closest("[data-share]"))navigator.share({files:[file]}).catch(()=>{});
    if(e.target.closest("[data-del]")&&confirm("Delete this clip from this device? It can't be brought back.")){shut();await lpDel("clips",id);LP.clips=LP.clips.filter(x=>x.id!==id);lpForget(id);render()}})}
/* play the new clip once nothing else is in the way (notes box, focus screen, passcode) */
function lpShowSoon(id){let n=0;clearInterval(LP.show);LP.show=setInterval(()=>{if(++n>300||!LP.clips.some(c=>c.id===id))return clearInterval(LP.show);
  if(document.hidden||!rlOpen||document.querySelector(".sheet,.notebar,#focus"))return;clearInterval(LP.show);lpPlay(id)},1000)}

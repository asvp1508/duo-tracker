/* ---------- calls: keeping the call page up to date ---------- */
const vcShow=(el,on)=>{if(el&&el.hidden===!!on)el.hidden=!on};
const vcPut=(el,h)=>{if(el&&el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}};
function vcVideo(v,ms){if(!v||v.srcObject===ms)return;v.srcObject=ms;if(ms)v.play().catch(()=>{})}
/* a button that's on or off: icon, colour and what it says */
function vcFlag(el,k,on,icon,label){el.querySelectorAll(`.vb[data-vc="${k}"]`).forEach(b=>{b.classList.toggle("on",on);vcPut(b,vcIcon(icon));if(b.getAttribute("aria-label")!==label){b.setAttribute("aria-label",label);b.title=label+(b.title.match(/ \(.+\)$/)||[""])[0]}})}
function vcPaint(){let el=document.getElementById("vcall");const c=vc,page=!c?(vcOver?"over":""):c.st==="inc"?"inc":"room";
  if(!page){if(el)el.remove();return}
  const key=page+":"+(c?c.id+c.peer:"");
  if(!el){el=document.createElement("div");el.id="vcall";el.tabIndex=-1;el.setAttribute("role","dialog");document.body.appendChild(el)}
  if(el.dataset.page!==page||page==="inc"&&el.dataset.key!==key||page==="over"&&el._o!==vcOver){el.dataset.page=page;el.dataset.key=key;el._o=vcOver;el.className="v"+page;
    el.setAttribute("aria-label",page==="over"?"Call ended":"Call with "+firstName(c.peer));el.innerHTML=page==="room"?vcRoomHtml(c):page==="inc"?vcIncHtml(c):vcOverHtml(vcOver);
    const f=el.querySelector(".vyes,.vgo");(f||el).focus({preventScroll:true})}
  if(!c)return;
  vcFlag(el,"mic",!c.mic,c.mic?"mic":"micoff",c.mic?"Turn off microphone":"Turn on microphone");
  vcFlag(el,"cam",!c.cam,c.cam?"cam":"camoff",c.cam?"Turn off camera":"Turn on camera");
  if(page==="inc"){el.querySelector(".vprehint").textContent=c.cam?"You'll join with your camera on":"You'll join with your camera off";return}
  vcFlag(el,"share",!!c.sms,"share",c.sms?"Stop sharing":"Share your screen");vcFlag(el,"hand",!!c.hand,"hand",c.hand?"Lower hand":"Raise hand");
  const T=k=>el.querySelector(`[data-vt="${k}"]`),me1=T("me"),them=T("them"),scr=T("scr"),on=c.live,r=c.r,mine=!!c.sms,shared=on&&(mine||r.scr);
  el.classList.toggle("vmin",!!c.min);el.classList.toggle("solo",!on);el.classList.toggle("sharing",!!shared);el.dataset.corner=c.corner||"br";
  me1.classList.toggle("vid",!!c.cam&&!!c.ms&&c.ms.getVideoTracks().length>0);me1.classList.toggle("flipx",!c.back);vcVideo(me1.querySelector("video"),c.cam&&c.ms&&c.ms.getVideoTracks().length?c.ms:null);
  them.classList.toggle("vid",on&&r.cam);vcVideo(them.querySelector("video"),on&&r.cam&&c.rx[1]||null);
  vcShow(scr,shared);vcVideo(scr.querySelector("video"),shared?(mine?c.sms:c.rx[2]||null):null);if(shared)vcPut(scr.querySelector(".vname"),mine?"You're sharing your screen":esc(firstName(c.peer))+"'s screen");
  vcShow(me1.querySelector(".vmoff"),!c.mic);vcShow(them.querySelector(".vmoff"),on&&!r.mic);vcShow(me1.querySelector(".vhand"),!!c.hand);vcShow(them.querySelector(".vhand"),on&&r.hand);
  const nm=esc(firstName(c.peer));
  vcPut(el.querySelector(".vmsg"),on?(c.pc&&c.pc.connectionState==="disconnected"?"Reconnecting…":""):c.st==="mic"?"Getting your camera and microphone ready…":c.st==="ring"?(c.start?"Reconnecting…":c.re?"Rejoining…":`Calling ${nm}…`):c.st==="alone"?(c.why==="lost"?"Reconnecting…":`${nm} left the call. You're the only one here.`):`Joining…${c.pc?`<small class="vcdiag">${esc(vcDiag(c))}</small>`:""}`);
  vcTick()}
function vcTick(){const el=document.getElementById("vcall");if(!vc||!el||el.dataset.page!=="room")return;
  const t=el.querySelector("[data-vct]"),k=el.querySelector("[data-vclock]"),n=vc.start?vcDur(Date.now()-vc.start):"",h=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});if(t.textContent!==n)t.textContent=n;if(k.textContent!==h)k.textContent=h}
/* blue ring around whoever's talking, read straight off the line */
let vcLoud=0;setInterval(()=>{if(!vc||!vc.live)return;vcTick();const el=document.querySelector("#vcall .them");if(!el)return;
  try{const s=vc.tx&&vc.tx[0]&&vc.tx[0].receiver.getSynchronizationSources()[0];if(s&&s.audioLevel>.02&&vc.r.mic)vcLoud=Date.now()}catch(e){}el.classList.toggle("talk",Date.now()-vcLoud<900)},300);
function vcFloat(e,who){const b=document.querySelector("#vcall .vfloats");if(!b)return;const x=document.createElement("div");x.className="vfly";x.style.left=6+Math.random()*22+"%";x.innerHTML=`<span>${e}</span><small>${esc(who)}</small>`;b.appendChild(x);setTimeout(()=>x.remove(),3600)}

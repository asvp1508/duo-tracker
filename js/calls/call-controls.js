/* ---------- calls: what the buttons and keys do ---------- */
function vcPop(k){const el=document.getElementById("vcall");if(el)[".vreact",".vmore"].forEach(s=>{const p=el.querySelector(s);if(p)p.hidden=s!==k||!p.hidden})}
const vcSmall=on=>{if(!vc)return;vcPop("");vc.min=on;vcPaint()};
const VC_DO={
  acc:()=>vcAccept(),dec:()=>vcDecline(),end:()=>vcHang(),
  mic:()=>{if(vc)vcMicSet(!vc.mic)},cam:()=>{if(vc)vcCamGo(!vc.cam)},flip:()=>vcFlip(),
  share:()=>{if(vc&&!vc.live)toast("You can share your screen once "+firstName(vc.peer)+" joins.");else vcShare()},
  hand:()=>{if(!vc)return;vc.hand=!vc.hand;vcTell();vcPaint()},
  small:()=>vcSmall(true),big:()=>vcSmall(false),chat:()=>{vcSmall(true);goTo("chat");chatOpen()},
  again:()=>{const o=vcOver;if(o)vcCall(o.peer,!!o.dur)},home:()=>{vcOver=null;vcPaint()},
  key:()=>{vcOver=null;vcPaint();goTo("settings");setTimeout(()=>{const i=document.querySelector('[name="turnApp"]');if(i){i.closest("details").open=true;i.scrollIntoView({block:"center"})}},150)},
  meet:()=>{const o=vcOver;vcOver=null;vcPaint();if(o)ACT.callMeet(o.peer)}};
document.addEventListener("click",e=>{const el=e.target.closest("#vcall");if(!el)return;
  const re=e.target.closest("[data-vre]");if(re){if(vcPost({t:"re",e:re.dataset.vre}))vcFloat(re.dataset.vre,"You");vcPop("");return}
  const b=e.target.closest("[data-vc]"),k=b&&b.dataset.vc;
  if(k==="react"){vcPop(".vreact");return}
  if(k==="more"){vcMoreHtml().then(h=>{const p=el.querySelector(".vmore");if(!p)return;if(p.hidden)p.innerHTML=h;vcPop(".vmore")});return}
  if(k){vcPop("");VC_DO[k]&&VC_DO[k]();return}
  if(e.target.closest(".vpop"))return;
  vcPop("");if(!vc)return;
  if(vc.min){vcSmall(false);return}
  /* tap your own picture to send it to the next corner */
  if(vc.live&&e.target.closest('[data-vt="me"]')){const L=["br","bl","tl","tr"];vc.corner=L[(L.indexOf(vc.corner||"br")+1)%4];vcPaint()}});
document.addEventListener("change",e=>{const s=e.target.closest&&e.target.closest("[data-vpick]");if(s&&s.value){vcPick(s.dataset.vpick,s.value);vcPop("")}});
/* same keys as Meet: Ctrl or ⌘ with D for the microphone, E for the camera */
addEventListener("keydown",e=>{if(!vc){if(vcOver&&e.key==="Escape")VC_DO.home();return}
  const k=e.key.toLowerCase();if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&(k==="d"||k==="e")){e.preventDefault();VC_DO[k==="d"?"mic":"cam"]();return}
  if(vc.min||vc.st==="inc")return;
  if(e.key==="Escape"){vcPop("");e.stopPropagation()}
  if((k==="enter"||k===" ")&&e.target.matches&&e.target.matches('[data-vt="me"]')){e.preventDefault();e.target.click()}
  /* the app's own shortcuts wait while the call fills the screen */
  if(!e.ctrlKey&&!e.metaKey&&e.key!=="Tab")e.stopPropagation()},true);

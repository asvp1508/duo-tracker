/* ---------- wiring: copy text off anything ---------- */
/* The file box sits outside the page content, so nothing can redraw it away while the photo picker is open. */
const ctFile=document.createElement("input");
Object.assign(ctFile,{type:"file",accept:"image/*",hidden:true,id:"ctFile"});document.body.appendChild(ctFile);
const ctUse=async f=>{const X=CT;if(!f||!X)return;let im=null;try{im=await ctOpenPic(f)}catch(e){}if(CT===X)ctPhoto(im||{})};
ctFile.addEventListener("change",()=>{const f=ctFile.files[0];ctFile.value="";ctUse(f)});
const ctPicOf=d=>[...(d&&d.files||[])].find(f=>/^image\//.test(f.type));
document.addEventListener("paste",e=>{const f=CT&&rlOpen&&ctPicOf(e.clipboardData);if(f){e.preventDefault();e.stopImmediatePropagation();ctUse(f)}},true);
document.addEventListener("dragover",e=>{if(CT)e.preventDefault()});
document.addEventListener("drop",e=>{if(!CT)return;e.preventDefault();ctUse(ctPicOf(e.dataTransfer))});
async function ctCopy(b){const box=document.getElementById("ctText");let ok=false;try{await navigator.clipboard.writeText(box.value);ok=true}catch(e){box.focus();box.select();try{ok=document.execCommand("copy")}catch(x){}}
  if(!b.isConnected)return;const was=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=ok?"Copied ✓":"Couldn't copy. Hold the words to copy them";clearTimeout(ctCopy.t);ctCopy.t=setTimeout(()=>{b.textContent=was},1800)}
const CT_ACT={close:()=>ctClose(),file:()=>ctFile.click(),cam:()=>ctCamGo(),snap:()=>ctSnap(),again:()=>ctGo(),copy:b=>ctCopy(b),
  all:()=>{CT.from=CT.to=null;ctPicks();ctSay()},share:()=>{navigator.share({text:document.getElementById("ctText").value}).catch(()=>{})}};
document.addEventListener("click",e=>{const b=CT&&e.target.closest&&e.target.closest("#copytext [data-ct]");if(b)CT_ACT[b.dataset.ct](b)});
document.addEventListener("input",e=>{if(CT&&e.target.id==="ctText"&&CT.from==null)CT.edit=e.target.value});
/* tap a word or drag from one to another; tap an empty spot to let go */
document.addEventListener("pointerdown",e=>{const el=CT&&CT.st==="ok"&&e.target.closest&&e.target.closest("#ctPhoto");if(!el||e.button)return;e.preventDefault();
  const X=CT,box=el.getBoundingClientRect(),k=X.c.width/box.width,at=v=>[(v.clientX-box.left)*k,(v.clientY-box.top)*k],start=ctNear(at(e),18*k),pick=i=>{X.from=i<0?null:Math.min(start,i);X.to=i<0?null:Math.max(start,i);ctPicks()};
  pick(start);if(start<0){ctSay();return}try{el.setPointerCapture(e.pointerId)}catch(x){}
  const mv=v=>{const i=ctNear(at(v),1/0);if(i>=0)pick(i)},up=()=>{el.removeEventListener("pointermove",mv);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);if(CT===X&&X.st==="ok")ctSay()};
  el.addEventListener("pointermove",mv);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up)});
document.addEventListener("keydown",e=>{if(!CT||!rlOpen)return;e.stopPropagation(); /* the app's own shortcuts rest */if(e.key==="Escape"){e.preventDefault();ctClose()}},true);
/* phones switch the camera off while you're away, and the app may lock */
document.addEventListener("visibilitychange",()=>{if(CT&&CT.view==="cam"&&document.hidden)ctCamStop()});
setInterval(()=>{if(CT&&CT.view==="cam"&&rlOpen&&!ctCam&&!document.hidden&&!CT.camErr)ctCamGo()},1500);
/* an update's reload waits until you're done, and another account never sees your photo */
{const was=liveSafe;liveSafe=()=>!CT&&was()}
{const _r=render;let who="";render=function(){if(me!==who){who=me;ctClose()}_r.apply(this,arguments)}}
Object.assign(ACT,{copytext:()=>ctOpen()});
/* scncard: on a phone it shares a section with the page scanner */
const ctCard=()=>`<section class="card wide rpcard scncard"><div class="grow"><h2>Copy text off anything</h2><p class="mute">Point at a book, slide or whiteboard and paste the words anywhere.</p></div><button class="go" data-act="copytext">Point and copy</button></section>`;
for(const k of ["todo","study"]){const v=V[k];V[k]=()=>{const h=v();return peek?h:h+ctCard()}}

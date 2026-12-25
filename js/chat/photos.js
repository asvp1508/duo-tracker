/* ---------- chat photos ----------
   Back on Dec 19 (first try Dec 11 used a separate pics/ folder that needed a rules change). Now each photo is a doc in
   the sender's own parts folder, people/<uid>/parts/ph-<message id> {json:"[]", d:"data:image/jpeg;base64,…", w, h, t},
   exactly like voice notes, so the existing rules already cover it. The chat message only carries i:{w,h}. Photos are
   shrunk on the device first (≤1280px JPEG, ≤PIC_MAX) because the duo's app downloads the parts folder, and the
   sender's app deletes its photos after 30 days (vnClean). Firebase Storage would need the paid Blaze plan. */
const PIC={},PIC_MAX=400e3,PIC_SIDE=1280,PEND=[];
const picRef=(who,id)=>db.collection("people/"+who+"/parts").doc("ph-"+id);
function picGot(id,d){const old=PIC[id];if(d&&old&&old.st==="ok")return;PIC[id]=d&&typeof d.d==="string"&&/^data:image\/(jpeg|png|webp);base64,/.test(d.d)?{st:"ok",u:URL.createObjectURL(dataBlob(d.d)),...(d.g?{g:d.g}:{})}:{st:"gone"};picFill(id)}
const msgTxt=x=>x?(x.x||(x.g?"GIF":x.v?"🎤 Voice note":x.i?(x.i.g?"✨ Light drawing":"📷 Photo"):"")):"";
function dataBlob(d){const [h,b]=d.split(","),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/data:([^;]+)/)||[])[1]||"image/jpeg"})}
async function picShrink(file,maxSide=PIC_SIDE,maxLen=PIC_MAX){
  if(!file||(file.type&&!/^image\//.test(file.type)))throw new Error("type");
  let src;try{src=await createImageBitmap(file,{imageOrientation:"from-image"})}catch(e){src=await new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no(new Error("decode"))};im.src=u})}
  const W=src.naturalWidth||src.width,H=src.naturalHeight||src.height;if(!W||!H)throw new Error("decode");
  let side=maxSide,q=.82,d="",w=0,h=0;
  for(let k=0;k<12;k++){const sc=Math.min(1,side/Math.max(W,H));w=Math.max(1,Math.round(W*sc));h=Math.max(1,Math.round(H*sc));
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,w,h);g.imageSmoothingQuality="high";g.drawImage(src,0,0,w,h);
    d=c.toDataURL("image/jpeg",q);if(d.length<=maxLen)break;if(q>.62)q-=.1;else side=Math.round(side*.8)}
  try{src.close&&src.close()}catch(e){}
  if(d.length>maxLen)throw new Error("big");
  return {d,w,h};
}
async function picPick(file){
  if(!file)return;if(!buddyIds().length||chatOff())return;
  if(file.type&&!/^image\//.test(file.type))return toast("That's not a photo. Pick an image file.");
  const old=ui.pic;ui.pic={busy:true};chatRePaint();
  try{const r=await picShrink(file);if(old&&old.u)URL.revokeObjectURL(old.u);ui.pic={...r,u:URL.createObjectURL(dataBlob(r.d))};chatRePaint();const i=document.getElementById("chatIn");if(i)i.focus({preventScroll:true})}
  catch(e){ui.pic=old&&!old.busy?old:null;chatRePaint();toast(/heic|heif/i.test(file.type+file.name)?"This browser can't open HEIC photos. Send it from your phone, or save it as JPG first.":"Couldn't open that photo. Try a different one.")}
}
function picSend(msg,pic){
  PEND.push(msg);PIC[msg.id]={st:"ok",u:pic.u,...(pic.g?{g:pic.g}:{})};chatPaint(true);
  const drop=()=>{const k=PEND.indexOf(msg);if(k>=0)PEND.splice(k,1)};
  picRef(me,msg.id).set({json:"[]",d:pic.d,w:pic.w,h:pic.h,...(pic.g?{g:pic.g}:{}),t:msg.t}).then(()=>{const mine=CHAT[me]||(CHAT[me]={m:[],read:0});
    if(mine.server&&mine.m.length>=CHAT_MAX){mine.m=mine.m.concat(msg).slice(-(CHAT_MAX-200));chatRef().set({json:"[]",m:mine.m},{merge:true}).catch(chatFail)}
    else{mine.m=mine.m.concat(msg);chatRef().set({json:"[]",m:firebase.firestore.FieldValue.arrayUnion(msg)},{merge:true}).catch(chatFail)}
    mine.pending=true;drop();chatPaint();
  }).catch(e=>{drop();chatPaint();toast("Couldn't send that photo. Check your connection and try again.")});
  return true;
}
function picLoad(from,id){
  if(PIC[id]&&PIC[id].st!=="err")return;PIC[id]={st:"load"};
  picRef(from,id).get().then(s=>{PIC[id]=null;picGot(id,s.exists?s.data():null)})
    .catch(()=>{PIC[id]={st:"err"};picFill(id)});
}
function picInner(id){const p=PIC[id]||{};return p.st==="ok"?`<img src="${p.u}" alt="Photo" loading="lazy" decoding="async">`:p.st==="gone"?`<span class="picno">Photo deleted</span>`:p.st==="err"?`<span class="picno">Couldn't load photo · tap to retry</span>`:`<span class="picld" aria-label="Loading photo"></span>`}
function picFill(id){document.querySelectorAll(`[data-pic="${CSS.escape(id)}"]`).forEach(el=>{el.innerHTML=picInner(id)})}
function picHTML(x){const i=x.i||{},w=Math.max(1,+i.w||4),h=Math.max(1,+i.h||3),r=Math.max(.4,Math.min(2.5,w/h));if(!PIC[x.id]||PIC[x.id].st==="err")setTimeout(()=>picLoad(x.from,x.id),0);
  return `<button type="button" class="pic${i.g?" air3d":""}" data-act="picView" data-id="${esc(x.id)}" data-from="${esc(x.from)}" data-pic="${esc(x.id)}" style="aspect-ratio:${r.toFixed(3)}" aria-label="${i.g?"Open light drawing":"Open photo"}">${picInner(x.id)}</button>`}
function picBar(){const p=ui.pic;if(!p)return "";
  return `<div class="rbar picbar">${p.busy?`<span class="picld sm"></span><span class="grow"><b>Getting your photo ready…</b></span>`:`<img src="${p.u}" alt="Photo to send"><span class="grow"><b>Photo ready</b><span class="s">Add a caption if you want, then Send</span></span><button type="button" data-act="picX" aria-label="Remove photo" title="Remove photo">✕</button>`}</div>`}
function picView(id){const p=PIC[id];if(!p||p.st!=="ok")return;picClose();const x=chatAll().find(m=>m.id===id),el=document.createElement("div");el.className="picview";el.id="picView";el.setAttribute("role","dialog");el.setAttribute("aria-label","Photo");
  el.innerHTML=`<div class="pvbar"><span class="grow">${x?esc(chatWhoIs(x.from))+" · "+chatTime(x.t):""}</span><a href="${p.u}" download="duo-photo-${x?dk(new Date(x.t)):"img"}.jpg">Save</a><button type="button" data-act="picClose" aria-label="Close">✕</button></div><img src="${p.u}" alt="Photo">${x&&x.x?`<div class="pvcap">${chatText(x.x)}</div>`:""}`;
  el.addEventListener("click",e=>{if(e.target===el||e.target.tagName==="IMG")picClose()});document.body.appendChild(el);const c=el.querySelector("[data-act=picClose]");if(c)c.focus({preventScroll:true})}
function picClose(){const el=document.getElementById("picView");if(el)el.remove()}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.getElementById("picView")){e.preventDefault();e.stopPropagation();picClose()}},true);
document.addEventListener("change",e=>{if(e.target.id==="chatPic"){const f=e.target.files&&e.target.files[0];e.target.value="";picPick(f)}});
document.addEventListener("paste",e=>{if(e.target.id!=="chatIn")return;const f=[...(e.clipboardData&&e.clipboardData.files||[])].find(f=>/^image\//.test(f.type));if(f){e.preventDefault();picPick(f)}});
document.addEventListener("dragover",e=>{if(e.target.closest&&e.target.closest(".chat")&&document.getElementById("chatIn")&&[...(e.dataTransfer&&e.dataTransfer.types||[])].includes("Files"))e.preventDefault()});
document.addEventListener("drop",e=>{if(!(e.target.closest&&e.target.closest(".chat"))||!document.getElementById("chatIn"))return;const f=[...(e.dataTransfer&&e.dataTransfer.files||[])].find(f=>/^image\//.test(f.type));if(f){e.preventDefault();picPick(f)}});

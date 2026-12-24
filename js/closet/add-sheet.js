/* ---------- digital closet: adding clothes ----------
   Pick one photo or several. For each: the app cuts the piece out, you say what it is, Save, on to the next.
   Tapping the photo fixes the cut: outside the outline adds that part (the other shoe), inside starts over from there. */
let CLA=null;/* {files,i,cv,mask,by,k,busy,saved} */
const clFile=document.createElement("input");Object.assign(clFile,{type:"file",accept:"image/*",multiple:true,hidden:true,id:"clFile"});document.body.appendChild(clFile);
clFile.addEventListener("change",()=>{const L=[...clFile.files];clFile.value="";clAddOpen(L)});
const clKindChips=on=>CL_SLOTS.map(([s])=>Object.keys(CL_KINDS).filter(k=>CL_KINDS[k][1]===s).map(k=>`<button type="button" data-k="${k}" class="${k===on?"on":""}" aria-pressed="${k===on}">${CL_KINDS[k][0]}</button>`).join("")).join("");
const clPickKind=(el,k)=>el.querySelectorAll("[data-k]").forEach(b=>{const y=b.dataset.k===k;b.classList.toggle("on",y);b.setAttribute("aria-pressed",y)});
function clSheetClose(){document.getElementById("clSheet")?.remove();CLA=null}
function clSheet(label,html){clSheetClose();const el=document.createElement("div");el.className="sheet clsheet";el.id="clSheet";el.setAttribute("role","dialog");el.setAttribute("aria-label",label);el.innerHTML=html;document.body.appendChild(el);return el}

function clAddOpen(files){files=files.filter(f=>!f.type||/^image\//.test(f.type)).slice(0,20);if(!files.length||!me||!rlOpen)return;
  const el=clSheet("Add clothes",`<form autocomplete="off"><div class="row"><h2 class="grow" id="clAddH"></h2><button type="button" class="x" data-x aria-label="Close">✕</button></div>
   <div class="clphoto"><canvas id="clCv" aria-label="Your photo. Tap to fix the cut-out"></canvas><p id="clBusy" role="status"></p></div>
   <p class="mute" id="clTip"></p><h3>What is it?</h3><div class="fchips clkinds">${clKindChips("tee")}</div>
   <input name="n" maxlength="40" placeholder="Name (optional)" aria-label="Name">
   <div class="row clbtns"><button type="button" data-skip>Skip</button><button class="go grow" disabled>Save</button></div></form>`);
  const A=CLA={files,i:0,k:"tee",busy:true,saved:0},f=el.querySelector("form"),cv=el.querySelector("#clCv");
  f.addEventListener("click",e=>{if(e.target.closest("[data-x]"))return clAddDone();const k=e.target.closest("[data-k]");if(k){A.k=k.dataset.k;A.set=true;clPickKind(f,A.k)}if(e.target.closest("[data-skip]")&&!A.saving)clAddNext()});
  cv.addEventListener("click",e=>{const r=cv.getBoundingClientRect();clRecut((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)});
  f.addEventListener("submit",e=>{e.preventDefault();clAddSave(f)});clAddShow()}
function clAddDone(){const n=CLA?CLA.saved:0;clSheetClose();if(n){ui.clN=0;toast(`Added ${n} piece${n>1?"s":""} to your closet`)}render()}
function clAddNext(){if(!CLA)return;CLA.i++;if(CLA.i>=CLA.files.length)return clAddDone();clAddShow()}
const clAddSay=t=>{const b=document.getElementById("clBusy"),s=document.querySelector("#clSheet .go");if(b){b.textContent=t||"";b.hidden=!t}if(s)s.disabled=!!t};
async function clAddShow(){const A=CLA,f=document.querySelector("#clSheet form");if(!A||!f)return;f.n.value="";A.mask=A.cv=null;A.busy=true;A.set=false;
  document.getElementById("clAddH").textContent=A.files.length>1?`Add clothes (${A.i+1} of ${A.files.length})`:"Add clothes";f.querySelector("[data-skip]").hidden=A.files.length<2;
  let slow=null;try{caches.has("duo-cutout").then(h=>{if(!h&&!clToolJob)slow=setTimeout(()=>{if(CLA===A&&A.busy&&A.i===0)clAddSay("Getting the cut-out tool. Only the first time, about 9 MB…")},1500)})}catch(e){}
  clAddSay("Cutting it out…");const i=A.i,here=()=>CLA===A&&A.i===i;
  try{const cv=await clOpenPhoto(A.files[i]);if(!here())return;A.cv=cv;clAddPaint();await new Promise(r=>setTimeout(r,40));const r=await clCutFirst(cv);if(!here())return;A.mask=r.a;A.by=r.by}
  catch(e){if(!here())return;A.busy=false;clAddSay("");toast("Couldn't open that photo. Try a different one.");return clAddNext()}
  finally{clearTimeout(slow)}
  A.busy=false;clAddSay("");clAddPaint();const p=clPiece(A.cv,A.mask);if(p&&!A.set){A.k=clGuess(p.r);clPickKind(f,A.k)}
  document.getElementById("clTip").textContent=A.by==="tool"?"Missing a part, like the other shoe? Tap it. Got too much? Tap the middle of the clothes.":A.by==="plain"?"Cut out the simple way, since the better tool couldn't load. A plain background works best.":"Couldn't find the edges, so it'll be saved as the whole photo. Try it on a plain background."}
/* the photo, with everything outside the outline faded */
function clAddPaint(){const A=CLA,c=document.getElementById("clCv");if(!A||!A.cv||!c)return;c.width=A.cv.width;c.height=A.cv.height;const g=c.getContext("2d");g.drawImage(A.cv,0,0);if(!A.mask)return;
  const d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<A.mask.length;i++){const k=.16+.84*A.mask[i]/255,v=236*(1-k);p[i*4]=p[i*4]*k+v;p[i*4+1]=p[i*4+1]*k+v*.98;p[i*4+2]=p[i*4+2]*k+v*.94}g.putImageData(d,0,0)}
async function clRecut(x,y){const A=CLA;if(!A||!A.mask||A.busy||A.saving)return;if(A.by!=="tool")return;const i=A.i;A.busy=true;clAddSay("Cutting it out…");await new Promise(r=>setTimeout(r,40));
  try{const inside=A.mask[Math.floor(y*A.cv.height)*A.cv.width+Math.floor(x*A.cv.width)]>127,m=await clCutAt(A.cv,x,y);if(CLA!==A||A.i!==i)return;A.mask=inside?m:clJoin(A.mask,m)}catch(e){}
  if(CLA!==A||A.i!==i)return;A.busy=false;clAddSay("");clAddPaint()}
async function clAddSave(f){const A=CLA;if(!A||!A.mask||A.busy||A.saving)return;const p=clPiece(A.cv,A.mask);if(!p)return toast("There's nothing in the outline. Tap the clothes in the photo.");
  A.saving=true;clAddSay("Saving…");try{await clAdd({k:A.k,c:p.c,...(f.n.value.trim()?{n:f.n.value.trim().replace(/\s+/g," ")}:{})},p.pic);A.saved++;A.saving=false;if(CLA===A)clAddNext()}
  catch(e){A.saving=false;if(CLA===A){clAddSay("");toast(typeof e==="string"?e:"Couldn't save that one. Try again.")}}}

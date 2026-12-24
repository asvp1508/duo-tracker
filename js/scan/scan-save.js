/* ---------- page scanner: making the PDF ----------
   Laptops download it straight away; phones get the share sheet (Save to Files, Canvas Student, Mail…), because an app on
   the iPhone Home Screen can't download files. */
const scnAuto=()=>{const e=evOf(S,SCN.ev);return e?String(e.title||"Assignment").slice(0,80):"Scan "+parseD(today()).toLocaleDateString(undefined,{month:"short",day:"numeric"})};
const scnFileName=n=>(n.replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().replace(/^\.+|\.+$/g,"").slice(0,90)||"Scan")+".pdf";
function scnNameForm(){const L=evPickList(SCN.ev);return `<form id="scnForm" autocomplete="off">${L.length?`<label class="scnfor">For<select name="ev">${evOpts(SCN.ev)}</select></label>`:""}<label class="scnname">File name<input name="name" maxlength="90" value="${esc(SCN.name||scnAuto())}"></label><button class="go"${SCN.busy?" disabled":""}>Make PDF</button></form>`}
async function scnText(blob){const u=new Uint8Array(await blob.arrayBuffer()),P=[];for(let i=0;i<u.length;i+=8192)P.push(String.fromCharCode.apply(null,u.subarray(i,i+8192)));return P.join("")}
function scnFileFree(){if(SCN&&SCN.fileU){URL.revokeObjectURL(SCN.fileU);SCN.fileU=""}}
async function scnPdf(){const X=SCN;if(!X||X.busy||!X.pages.length)return;const title=(X.name||scnAuto()).trim();X.busy="Making your PDF…";X.msg="";scnPaint();await scnBreath();
  try{const P=pdfNew();for(const p of X.pages){P.page(p.w>p.h);P.photo(await scnText(p.out),p.w,p.h)}
    const blob=P.blob(title);if(SCN!==X)return;scnFileFree();X.file=blob;X.fname=scnFileName(title);X.fileU=URL.createObjectURL(blob);X.busy="";X.view="done";scnPaint();
    if(!scnShareFile())document.querySelector("#scan .scnsave a").click(),X.saved=true}
  catch(e){if(SCN!==X)return;X.busy="";X.msg="Couldn't make the PDF. Try again.";console.warn("scan",e);scnPaint()}}
/* the file, if this is a phone that can share files */
function scnShareFile(){if(!matchMedia("(pointer:coarse)").matches)return null;try{const f=new File([SCN.file],SCN.fname,{type:"application/pdf"});return navigator.canShare&&navigator.canShare({files:[f]})?f:null}catch(e){return null}}
const scnKb=b=>b<1e6?Math.max(1,Math.round(b/1e3))+" KB":(b/1e6).toFixed(1)+" MB";
function scnDoneView(){const f=scnShareFile(),X=SCN;
  return `<div class="scntop"><button type="button" data-sc="list">‹ Pages</button><span class="grow"></span><button type="button" data-sc="close">Close</button></div>
  <div class="scndone"><div class="scnstack" aria-hidden="true">${X.pages.slice(0,3).reverse().map(p=>`<img src="${p.u}" alt="">`).join("")}</div><h2 role="status">Your PDF is ready</h2><p><b>${esc(X.fname)}</b><br><span class="mute">${scnPl(X.pages.length)} · ${scnKb(X.file.size)}</span></p>
   <div class="scnsave">${f?`<button type="button" class="go" data-sc="share">Save or share</button>`:""}<a class="rpdl${f?"":" go"}" href="${X.fileU}" download="${esc(X.fname)}" data-sc="got">${f?"Download":"Download again"}</a></div>
   <p class="mute">To turn it in, open the assignment on Canvas and upload this file.</p></div>`}
function scnShare(){const X=SCN,f=scnShareFile();if(f)navigator.share({files:[f],title:X.fname}).then(()=>{X.saved=true},e=>{if(SCN===X&&!(e&&e.name==="AbortError")){const p=document.querySelector("#scan .scndone>p:last-child");if(p)p.textContent="Couldn't open the share menu. Try Download."}})}

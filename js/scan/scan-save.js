/* ---------- page scanner: making the PDF ----------
   Laptops download it straight away; phones get the share sheet (Save to Files, Canvas Student, Mail…), because an app on
   the iPhone Home Screen can't download files. */
const scAuto=()=>{const e=evOf(S,SC.ev);return e?String(e.title||"Assignment").slice(0,80):"Scan "+parseD(today()).toLocaleDateString(undefined,{month:"short",day:"numeric"})};
const scFileName=n=>(n.replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").replace(/\s+/g," ").trim().replace(/^\.+|\.+$/g,"").slice(0,90)||"Scan")+".pdf";
function scNameForm(){const L=evPickList(SC.ev);return `<form id="scForm" autocomplete="off">${L.length?`<label class="scfor">For<select name="ev">${evOpts(SC.ev)}</select></label>`:""}<label class="scname">File name<input name="name" maxlength="90" value="${esc(SC.name||scAuto())}"></label><button class="go"${SC.busy?" disabled":""}>Make PDF</button></form>`}
async function scText(blob){const u=new Uint8Array(await blob.arrayBuffer()),P=[];for(let i=0;i<u.length;i+=8192)P.push(String.fromCharCode.apply(null,u.subarray(i,i+8192)));return P.join("")}
function scFileFree(){if(SC&&SC.fileU){URL.revokeObjectURL(SC.fileU);SC.fileU=""}}
async function scPdf(){const X=SC;if(!X||X.busy||!X.pages.length)return;const title=(X.name||scAuto()).trim();X.busy="Making your PDF…";X.msg="";scPaint();await scBreath();
  try{const P=pdfNew();for(const p of X.pages){P.page(p.w>p.h);P.photo(await scText(p.out),p.w,p.h)}
    const blob=P.blob(title);if(SC!==X)return;scFileFree();X.file=blob;X.fname=scFileName(title);X.fileU=URL.createObjectURL(blob);X.busy="";X.view="done";scPaint();
    if(!scShareFile())document.querySelector("#scan .scsave a").click(),X.saved=true}
  catch(e){if(SC!==X)return;X.busy="";X.msg="Couldn't make the PDF. Try again.";console.warn("scan",e);scPaint()}}
/* the file, if this is a phone that can share files */
function scShareFile(){if(!matchMedia("(pointer:coarse)").matches)return null;try{const f=new File([SC.file],SC.fname,{type:"application/pdf"});return navigator.canShare&&navigator.canShare({files:[f]})?f:null}catch(e){return null}}
const scKb=b=>b<1e6?Math.max(1,Math.round(b/1e3))+" KB":(b/1e6).toFixed(1)+" MB";
function scDoneView(){const f=scShareFile(),X=SC;
  return `<div class="sctop"><button type="button" data-sc="list">‹ Pages</button><span class="grow"></span><button type="button" data-sc="close">Close</button></div>
  <div class="scdone"><div class="scstack" aria-hidden="true">${X.pages.slice(0,3).reverse().map(p=>`<img src="${p.u}" alt="">`).join("")}</div><h2 role="status">Your PDF is ready</h2><p><b>${esc(X.fname)}</b><br><span class="mute">${scPl(X.pages.length)} · ${scKb(X.file.size)}</span></p>
   <div class="scsave">${f?`<button type="button" class="go" data-sc="share">Save or share</button>`:""}<a class="rpdl${f?"":" go"}" href="${X.fileU}" download="${esc(X.fname)}" data-sc="got">${f?"Download":"Download again"}</a></div>
   <p class="mute">To turn it in, open the assignment on Canvas and upload this file.</p></div>`}
function scShare(){const X=SC,f=scShareFile();if(f)navigator.share({files:[f],title:X.fname}).then(()=>{X.saved=true},e=>{if(SC===X&&!(e&&e.name==="AbortError")){const p=document.querySelector("#scan .scdone>p:last-child");if(p)p.textContent="Couldn't open the share menu. Try Download."}})}

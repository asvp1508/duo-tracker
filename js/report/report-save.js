/* ---------- PDF report: getting the file ----------
   Laptops download it straight away. Phones get the share sheet instead (Save to Files, Messages, Mail…), because an app
   opened from the iPhone Home Screen can't download files. */
function rpDone(box,r,o){
  const name=o.file||"duo-report-"+(o.from===o.to?o.from:o.from+"-to-"+o.to)+".pdf";rpUrl=URL.createObjectURL(r.blob);
  let file=null;try{file=new File([r.blob],name,{type:"application/pdf"});if(!(navigator.canShare&&navigator.canShare({files:[file]})))file=null}catch(e){file=null}
  const phone=matchMedia("(pointer:coarse)").matches,share=file&&phone;
  box.innerHTML=`<p class="rpok" role="status"><b>Your PDF is ready</b> <span class="mute">${rpPl(r.pages,"page")}</span></p><div class="row">${share?`<button type="button" class="go" data-share>Save or share</button>`:""}<a class="rpdl${share?"":" go"}" href="${rpUrl}" download="${esc(name)}">${share?"Download":"Download again"}</a></div>`;
  const s=box.querySelector("[data-share]");
  if(s)s.addEventListener("click",()=>navigator.share({files:[file],title:name}).catch(e=>{if(e&&e.name!=="AbortError")toast("Couldn't open the share menu. Try Download.")}));
  else box.querySelector("a").click();
  if(!share&&phone)box.querySelector("a").textContent="Download"}

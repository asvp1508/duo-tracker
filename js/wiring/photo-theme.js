/* ---------- wiring: theme from a photo (Dec 24) ---------- */
/* The file box sits outside the page content, so a redraw while the photo picker is open can't lose the pick. */
const ptFile=document.createElement("input");
Object.assign(ptFile,{type:"file",accept:"image/*",hidden:true,id:"ptFile"});document.body.appendChild(ptFile);
ptFile.addEventListener("change",()=>{const f=ptFile.files[0];ptFile.value="";photoThemePick(f)});
Object.assign(ACT,{
  ptPick:()=>ptFile.click(),
  ptMix:i=>{const d=ui.themeDraft,m=d&&d.photo&&d.photo.mixes[i];if(m){ui.themeDraft={...m,photo:{...d.photo,i:+i}};render()}},
});

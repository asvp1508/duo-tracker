/* ---------- wiring: next set suggestion (Dec 24) ---------- */
/* fills in the weight and reps; you still press Log set, after you've done it */
ACT.nsUse=(id,b)=>{const f=document.querySelector('[data-form="set"]');if(!f)return;
  for(const k of ["w","r"]){f.elements[k].value=b.dataset[k];f.elements[k].dispatchEvent(new Event("input",{bubbles:true}))}};
/* typing a different exercise changes the suggestion */
document.addEventListener("input",e=>{const i=e.target;if(i.name!=="ex"||!i.closest('[data-form="set"]'))return;const b=document.getElementById("nextSet");if(b)b.innerHTML=nextSetBox(i.value)});

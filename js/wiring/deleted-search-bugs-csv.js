/* ---------- wiring ---------- */
{const _se=V.settings;V.settings=()=>_se()+trashCard()+sizeCard()+csvCard()+bugCard()}
{const _cal=V.calendar;V.calendar=()=>{const h=_cal();return peek?h:canvasHealth()+h}}
Object.assign(ACT,{
  trashBack:i=>{const L=trashGet(),t=L[+i];if(!t)return;if(!Array.isArray(S[t.k]))S[t.k]=[];if(!S[t.k].some(x=>x.id===t.x.id))S[t.k].push(t.x);L.splice(+i,1);lsSet(".trash",L);save();render();toast("Restored: "+trashName(t))},
  trashAll:()=>{ui.trashAll=true;render()},search:()=>srchOpen(),
  cvRetry:()=>{canvasErr="";if(helperOk(S.canvasHelper)){canvasImport(true);try{gradesSync(false)}catch(e){}}else canvasImport(true)},
  bugCopy:async()=>{const r=bugReport();try{await navigator.clipboard.writeText(r);toast("Report copied. Paste it to Claude")}catch(e){ACT.bugSave()}},
  bugSave:()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([bugReport()],{type:"text/plain"}));a.download="duo-report-"+today()+".txt";a.click();toast("Report downloaded")},
  csv:k=>csvDl(k),
});
setTimeout(()=>{try{gTokLoad()}catch(e){}},1500);setInterval(()=>{try{sizeCheck()}catch(e){}},5*6e4);setTimeout(()=>{try{sizeCheck()}catch(e){}},8e3);

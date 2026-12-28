/* ---------- CSV export ---------- */
const csvCell=v=>{v=v==null?"":String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const CSVS={study:["Study & time sessions",()=>[["date","start","end","minutes","category","subject","note","assignment"],...S.time.map(e=>[dayOf(e.start),new Date(e.start).toLocaleTimeString(),e.end?new Date(e.end).toLocaleTimeString():"",Math.round(entryMs(e)/6e4),e.cat,(subj(e.subjectId)||skillOf(S,e)||{}).name||"",e.note||"",(evOf(S,e.ev)||{}).title||""])]],
  sleep:["Sleep",()=>[["night of","bed","wake","hours","quality"],...S.sleep.map(e=>{let h="";try{h=sleepHrs(e).toFixed(2)}catch(x){}return [e.date,e.bed,e.wake,h,e.q||""]})]],
  food:["Food",()=>[["date","name","calories","protein"],...S.food.map(f=>[f.date,f.name,f.kcal||"",f.p||""])]],
  water:["Water",()=>[["date","glasses"],...Object.entries(S.water).sort()]],
  gym:["Gym sets",()=>[["date","exercise","weight","reps"],...S.sets.map(s=>[s.date,s.ex||s.name||"",s.w||"",s.r||""])]],
  todos:["To-dos",()=>[["text","due","done","done on","subject"],...S.todos.map(t=>[t.text,t.due||"",t.done?"yes":"no",t.doneOn||"",(subj(todoSubj(t))||{}).name||""])]],
  events:["Calendar",()=>[["date","time","title","type","subject"],...S.events.map(e=>[e.date,e.time||"",e.title,e.type||"",(subj(e.subjectId)||{}).name||""])]],
  money:["Money",()=>[["date","in/out","amount","category","note"],...(S.money||[]).map(m=>[m.date,m.in?"in":"out",m.amt,m.cat,m.note||""])]]};
function csvDl(k){const c=CSVS[k];if(!c)return;const rows=c[1](),blob=new Blob(["\ufeff"+rows.map(r=>r.map(csvCell).join(",")).join("\r\n")],{type:"text/csv"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="duo-"+k+"-"+today()+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);toast("Downloaded "+(rows.length-1)+" rows")}
const csvCard=()=>`<section class="card"><h2>Export as spreadsheet</h2><p class="mute" style="margin-top:-6px">CSV files open in Google Sheets or Excel.</p><div class="shorts csvb">${Object.entries(CSVS).map(([k,[l]])=>`<button data-act="csv" data-id="${k}">${esc(l)}</button>`).join("")}</div></section>`;

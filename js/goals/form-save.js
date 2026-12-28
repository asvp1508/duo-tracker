/* ---------- goals: the form's buttons and saving ---------- */
/* keep ui.gf in step with the boxes */
function golRead(){const fm=document.querySelector('#main form[data-form="goal"]');if(!fm||!ui.gf||ui.gf.pick)return;for(const [k,v] of new FormData(fm))if(k!=="gid")ui.gf[k]=v}
const golTidy=f=>{if((golLevel(f)||f.how==="steps")&&(f.when==="week"||f.when==="month"))f.when="due"};
document.addEventListener("input",e=>{if(!ui.gf||!e.target.closest||!e.target.closest('form[data-form="goal"]')||e.target.matches("select"))return;golRead();const p=document.getElementById("golSay");if(p)p.textContent=golSay(ui.gf)});
/* a different way of counting shows different boxes */
document.addEventListener("change",e=>{if(!ui.gf||!e.target.matches||!e.target.matches("[data-gf]"))return;const was=ui.gf.how;golRead();if(ui.gf.how!==was)ui.gf.sub="";golTidy(ui.gf);
  setTimeout(()=>{const n=e.target.name;render();document.querySelector(`form[data-form="goal"] [name="${n}"]`)?.focus({preventScroll:true})},0)});
function golOpenForm(d){ui.gf=d;render();const el=document.querySelector(".gl-new");if(!el)return;el.scrollIntoView({block:"start"});
  if(!d.pick&&!d.title&&matchMedia("(hover:hover)").matches)el.querySelector("[name=title]")?.focus({preventScroll:true})}
function golSave(){golRead();const f=ui.gf;if(!f||f.pick)return;
  const bad=!String(f.title||"").trim()?"Give your goal a name":golWrong(f);if(bad)return toast(bad);
  const n=golFromForm(f);ui.gf=null;
  if(!f.id){n.id=uid();n.at=Date.now();if(n.mode==="set"){n.cur=+n.from;n.log=[{id:uid(),d:today(),n:+n.from}]}else if(!n.src&&!n.kind){n.base=n.every?0:+f.have||0;n.cur=n.base;n.log=[]}
    else if((golSrc(n)||{}).level)n.from=golIn(n,S,golSpan(n,S))||0;
    if(n.from!=null&&n.src&&n.from>=n.target)delete n.from;
    change(()=>S.goals.push(n),"Goal started");ui.golOpen=n.id;render();document.querySelector(`[data-goal="${n.id}"]`)?.scrollIntoView({block:"nearest"});return}
  const g=find("goals",f.id);if(!g)return render();
  change(()=>{const g=find("goals",f.id),steps=g.steps,date=f.start&&f.start!==golBegan(g);
    if(!n.src&&!n.kind){golSetMode(g,n.mode);if(g.mode==="set")g.from=+f.from;else if(!n.every&&f.have!==""){if(Array.isArray(g.log))g.base=+f.have||0;else g.cur=+f.have||0}}
    if(n.kind&&!g.kind)g.steps=golSteps(g);
    Object.assign(g,{title:n.title,target:n.kind?golSteps(g).length:n.target,unit:n.unit,due:n.due});
    for(const k of ["src","sub","every","kind","why"])if(n[k])g[k]=n[k];else delete g[k];
    if(n.src){if(date||!golBegan(g))g.start=n.start;if(!(golSrc(g)||{}).level)delete g.from;delete g.mode}
    if(steps)g.steps=steps},"Goal saved")}

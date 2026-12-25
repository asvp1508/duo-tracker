/* ---------- clean layout: folded rows (Dec 25) ----------
   After a tab is drawn, its extra cards move into rows at the bottom; tapping a row opens it right there. The cards stay on the page the
   whole time, so search, reminders and edit buttons still find them, and jumping to one opens its row. */
let lyOpen=new Set(),lyOpenTab="";
const lyFoldOn=()=>lookClean()&&!!me&&rlOpen&&!peek&&!["today","me","chat","coach"].includes(tab);
const lyFolds=()=>tab==="settings"?LY_SETTINGS:!PHONE.matches?LY_WIDE[tab]||[]:LY_WIDE[tab]?[LY_WIDE[tab][0],...(LY_PHONE[tab]||[]),...LY_WIDE[tab].slice(1)]:PH_SECTIONS[tab]||[];
function lyFold(){
  const m=document.getElementById("main");if(lookClean()&&me&&rlOpen&&!peek)featHide(m);if(!lyFoldOn()||!m||m.querySelector(".ly-folds"))return;
  if(lyOpenTab!==tab){lyOpen=new Set();lyOpenTab=tab}
  const L=lyFolds();if(!L.length)return;
  const rest=Math.max(0,L.findIndex(s=>!s[1])),stay=tab==="settings"?-1:rest,B=L.map(()=>[]);
  [...m.children].filter(el=>!el.matches(".nbig")).flatMap(phCards).forEach(el=>{const n=phName(el),i=L.findIndex(s=>s[1]&&s[1].test(n));B[i<0?rest:i].push(el)});
  if(stay>=0&&!B[stay].length)return;
  const ae=document.activeElement,at=ae&&m.contains(ae)?[ae,ae.selectionStart,ae.selectionEnd]:null;
  const box=document.createElement("section");box.className="ly-folds wide";
  B.forEach((C,i)=>{if(i===stay||!C.length)return;const on=lyOpen.has(i),r=document.createElement("div");r.className="ly-fold"+(on?" on":"");r.dataset.fold=i;
    r.innerHTML=`<button type="button" aria-expanded="${on}"><span class="grow">${esc(LY_LABEL[L[i][0]]||L[i][0])}</span>${icon("lygo")}</button><div class="ly-body"${on?"":" hidden"}></div>`;
    r.lastChild.append(...C);box.append(r)});
  if(!box.children.length)return;m.append(box);
  const pond=m.querySelector(".pond");if(pond)m.append(pond); /* the bond picture stays last, under the rows */
  /* grids whose cards all moved away leave no gap */
  m.querySelectorAll(".dash,.stack,.q-grid").forEach(g=>{if(!g.closest(".ly-folds")&&!g.children.length)g.remove()});
  if(at&&document.activeElement!==at[0]){at[0].focus({preventScroll:true});try{if(at[1]!=null)at[0].setSelectionRange(at[1],at[2])}catch(e){}}}
function lyFoldOpen(i,on=true){const r=document.querySelector(`#main [data-fold="${i}"]`);if(!r)return;lyOpen[on?"add":"delete"](i);
  r.classList.toggle("on",on);r.firstChild.setAttribute("aria-expanded",on);r.lastChild.hidden=!on;if(on)dispatchEvent(new Event("resize"))}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".ly-fold>button");if(b)lyFoldOpen(+b.parentElement.dataset.fold,b.getAttribute("aria-expanded")!=="true")});
{const was=phReveal;phReveal=function(el){const f=el.closest&&el.closest(".ly-fold:not(.on)");if(f&&el!==f&&!el.matches(".ly-fold>button"))lyFoldOpen(+f.dataset.fold);return was(el)}}
/* the phone's own section buttons give way to the rows */
{const was=phBuild;phBuild=function(){return lookClean()?lyFold():was()}}

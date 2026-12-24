/* Hooks Ask Duo into Search (the answer sits above the results), Today, and the Coach. */
{const _so=srchOpen;srchOpen=q=>{_so();const el=document.getElementById("srch");if(!el||el.querySelector("#askOut"))return;
  const inp=el.querySelector("#srchIn"),out=el.querySelector("#srchOut"),box=document.createElement("div");box.id="askOut";box.setAttribute("aria-live","polite");out.before(box);
  inp.placeholder="Search, or ask about you…";inp.setAttribute("aria-label","Search, or ask a question about yourself");
  let t=0,shown="";const paint=()=>{const q=inp.value,ask=/\?\s*$/.test(q);let r=q.trim()?askSafe(q):null;
    /* half-typed, or it looks like a normal search that found something: don't say "I can't" */
    if(r&&r.cant&&!ask&&(q.trim().split(/\s+/).length<5||out.querySelector(".sres")))r=null;const h=q.trim()?askHTML(r,q):`<p class="mute asktip">Ask about anything you've logged:</p>`+askChips(5);if(h!==shown){shown=h;box.innerHTML=h}el.classList.toggle("asked",askIs(q))};
  inp.addEventListener("input",()=>{clearTimeout(t);t=setTimeout(paint,120)});
  el.addEventListener("click",e=>{const b=e.target.closest("[data-ask],[data-ask-tab],[data-ask-coach]");if(!b)return;e.stopPropagation();
    if(b.dataset.ask){inp.value=b.dataset.ask;inp.dispatchEvent(new Event("input"));clearTimeout(t);paint();return}
    const text=inp.value.trim();el.querySelector("[data-x]").click();
    if(b.dataset.askTab)return goTo(b.dataset.askTab);
    goTo("coach");if(CO_.key&&!CO_.busy)coSendText(text);else{ui.coDraft=text;coRender()}});
  if(q){inp.value=q;inp.dispatchEvent(new Event("input"));clearTimeout(t)}paint()}}
/* a question that trips the reader should never break Search */
const askSafe=q=>{try{return askRun(q)}catch(e){console.warn("Ask Duo:",e);return {cant:true}}};
ACT.ask=()=>srchOpen();
document.addEventListener("click",e=>{const b=e.target.closest("#main [data-ask]");if(b)srchOpen(b.dataset.ask)});
{const _lo=lowToday;lowToday=()=>askRow()+_lo()}

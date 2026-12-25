/* Phone sections: puts the buttons from section-list.js on top of a long tab and shows one section's cards at a time.
   The other cards stay on the page, just hidden, so anything that jumps to a card (search, reminders, edit) still finds it. */
const phSel={};
const phOn=()=>PHONE.matches&&!!me&&!peek&&!!PH_SECTIONS[tab];
const phName=el=>{const h=el.querySelector("h2,h3,.q-k,.kqk,b");return el.className+" "+(h?h.textContent:el.textContent).trim().slice(0,60)};
const phCards=el=>el.matches(".q-grid,.dash,.stack")?[...el.children].flatMap(phCards):[el];
function phBuild(){
  const m=document.getElementById("main");if(!phOn()||!m||m.querySelector(".phtabs"))return;
  const L=PH_SECTIONS[tab],rest=Math.max(0,L.findIndex(s=>!s[1])),used=new Set();
  [...m.children].filter(el=>!el.matches(".nbig")).flatMap(phCards).forEach(el=>{
    const n=phName(el),i=L.findIndex(s=>s[1]&&s[1].test(n)),g=i<0?rest:i;el.dataset.phg=g;used.add(g)});
  if(used.size<2)return;
  if(!used.has(phSel[tab]))phSel[tab]=Math.min(...used);
  const bar=document.createElement("div");bar.className="phtabs";bar.setAttribute("role","group");bar.setAttribute("aria-label","Sections");
  bar.innerHTML=L.map(([n],i)=>used.has(i)?`<button type="button" data-ph="${i}">${esc(n)}</button>`:"").join("");
  const top=m.querySelector(":scope>.nbig");if(top)top.after(bar);else m.prepend(bar);
  phShow()}
function phShow(){const on=phSel[tab];
  document.querySelectorAll("#main [data-phg]").forEach(el=>el.classList.toggle("ph-off",+el.dataset.phg!==on));
  document.querySelectorAll(".phtabs button").forEach(b=>{const y=+b.dataset.ph===on;b.classList.toggle("on",y);b.setAttribute("aria-pressed",y)})}
function phPick(i){phSel[tab]=i;phShow();const b=document.querySelector(`.phtabs [data-ph="${i}"]`),bar=b&&b.parentElement;
  if(bar)bar.scrollLeft=b.offsetLeft-bar.clientWidth/2+b.offsetWidth/2;scrollTo(0,0)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".phtabs [data-ph]");if(b)phPick(+b.dataset.ph)});

/* Long lists: show the first few rows and a "Show all" button. Remembered until you leave the tab. */
let phAll=new Set();
const PH_TRIM=[[".q-side:not(.ly-day)",":scope>.q-row",6],[".plancard",":scope>.plan",4],[".card>.list",":scope>li",8],[".card",":scope>.gday,:scope>.list",6]];
function phTrim(){if(!phOn())return;
  PH_TRIM.forEach(([box,rows,max],t)=>document.querySelectorAll("#main "+box).forEach((el,n)=>{
    const L=[...el.querySelectorAll(rows)],k=t+"."+n;if(L.length<max+3||phAll.has(k)||el.querySelector(":scope>.ph-cut"))return;
    L.slice(max).forEach(r=>r.classList.add("ph-cut"));
    const li=el.tagName==="UL",b=document.createElement(li?"li":"div");b.className="ph-more";b.innerHTML=`<button type="button" data-phall="${k}">Show all ${L.length}</button>`;L[L.length-1].after(b)}))}
function phOpen(box,k){phAll.add(k);box.querySelectorAll(":scope>.ph-cut").forEach(r=>r.classList.remove("ph-cut"));const b=box.querySelector(":scope>.ph-more");if(b)b.remove()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-phall]");if(b){e.stopPropagation();phOpen(b.parentElement.parentElement,b.dataset.phall)}});

/* Anything that scrolls to (or types into) a hidden card opens its section first. */
function phReveal(el){if(!phOn()||!el.closest)return;const c=el.closest(".ph-cut"),s=el.closest(".ph-off");
  if(c){const b=c.parentElement.querySelector("[data-phall]");if(b)phOpen(c.parentElement,b.dataset.phall)}
  if(s){phSel[tab]=+s.dataset.phg;phShow()}}
for(const k of ["scrollIntoView","focus"]){const P=k==="focus"?HTMLElement.prototype:Element.prototype,was=P[k];P[k]=function(o){phReveal(this);return was.call(this,o)}}

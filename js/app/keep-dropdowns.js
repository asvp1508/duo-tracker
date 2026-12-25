/* Sections you opened (or closed) stay that way when the page redraws, which happens whenever your duo's app syncs.
   Runs around every other render wrapper. The page still wins when it changes what's open by itself, and saving a form closes its section. */
const kdAll=()=>{const n={};return [...document.querySelectorAll("#main details:not([data-keep])")].map(d=>{
  const s=d.querySelector("summary"),t=d.className+"|"+(s?s.textContent.replace(/\d+/g,""):"");n[t]=(n[t]||0)+1;return [t+"|"+n[t],d]})};
let kdAt="";
const kdPage=()=>tab+"|"+(peek?peek.id+peek.tab:"");
document.addEventListener("submit",e=>{const d=e.target.closest("#main details");if(d)d.kdSaved=true},true);
{const _r=render;render=function(){
  const was=new Map(kdAt===kdPage()?kdAll():[]);
  _r.apply(this,arguments);kdAt=kdPage();
  for(const [k,d] of kdAll()){if(d.kdDef!==undefined)continue;d.kdDef=d.open;
    const o=was.get(k);if(o&&o!==d&&o.kdDef===d.kdDef&&!o.kdSaved&&o.open!==d.open)d.open=o.open}}}

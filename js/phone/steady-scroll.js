/* Phone: runs after every redraw. Builds the sections, and keeps the card you're looking at exactly where it was.
   A redraw (new message, a synced log, the once-a-minute totals) can add or remove a card above you, which used to make the
   page jump by itself. */
let phLast="";
{const _r=render;render=function(){
  const same=phLast===tab&&PHONE.matches&&scrollY>0,at=same?phAnchor():null,bar=document.querySelector(".phtabs"),left=bar?bar.scrollLeft:0;
  if(phLast!==tab){delete phSel[tab];phAll=new Set();phLast=tab;phLow=true}
  _r.apply(this,arguments);
  if(!PHONE.matches){phFit();return}
  phBuild();phTrim();phFit();
  const nb=document.querySelector(".phtabs");if(nb)nb.scrollLeft=left;
  if(at){const el=[...document.querySelectorAll("#main .card")].find(c=>phName(c)===at.n&&c.getClientRects().length);if(el){const d=el.getBoundingClientRect().top-at.y;if(Math.abs(d)>1)scrollBy({top:d,behavior:"instant"})}}
}}
function phAnchor(){const c=[...document.querySelectorAll("#main .card")].find(c=>{const r=c.getBoundingClientRect();return r.height&&r.bottom>70});return c?{n:phName(c),y:c.getBoundingClientRect().top}:null}
PHONE.addEventListener("change",()=>{if(me)render()});

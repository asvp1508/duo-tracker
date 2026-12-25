/* Nothing redraws the page under you while you type. A redraw replaces every box, which closed the keyboard and dropped the text
   (your duo's app syncing was enough to do it on the Duo tab). Redraws that come from the background wait until you leave the box;
   anything you do yourself (a tap, sending, picking an option) still redraws at once. Runs around every other render wrapper. */
const TG={act:0,typed:0,wait:false,tab:"",down:false};
const tgBox=el=>!!el&&el.matches("textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]):not([type=button]):not([type=color])")&&!!el.closest("#main");
/* a dropdown you have open: a redraw would shut it before you pick */
const tgSel=el=>!!el&&el.matches("select")&&!!el.closest("#main");
const tgDid=()=>{TG.act=Date.now()};
document.addEventListener("pointerdown",()=>{TG.down=true},{passive:true,capture:true});
for(const k of ["pointerup","pointercancel"])document.addEventListener(k,()=>{TG.down=false},{passive:true,capture:true});
document.addEventListener("click",e=>{if(tgSel(e.target))TG.typed=Date.now();else if(!tgBox(e.target))tgDid()},true);
document.addEventListener("submit",tgDid,true);
document.addEventListener("change",e=>{if(tgSel(e.target))TG.typed=0;if(!tgBox(e.target))tgDid()},true);
document.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key==="Escape")tgDid()},true);
document.addEventListener("input",e=>{if(tgBox(e.target))TG.typed=Date.now()},true);
document.addEventListener("focusin",e=>{if(tgBox(e.target)||tgSel(e.target))TG.typed=Date.now()});
/* in a box with unsent text, or one you were in less than 45 s ago */
function tgTyping(){const a=document.activeElement;return tgSel(a)&&Date.now()-TG.typed<45e3||tgBox(a)&&((a.value!==a.defaultValue)||!!DR.m[drKey(a)]||Date.now()-TG.typed<45e3)}
{const _r=render;render=function(){
  if(me&&rlOpen&&!peek&&!denied&&TG.tab===tab&&Date.now()-TG.act>700&&tgTyping()){TG.wait=true;return}
  TG.wait=false;const a=document.activeElement,k=drKey(a),same=TG.tab===tab,s=k?[a.selectionStart,a.selectionEnd]:0;
  if(!same)drLeave(TG.tab);
  _r.apply(this,arguments);TG.tab=tab;drPut();
  /* still mid-message after a redraw: back into the same box, same spot */
  if(k&&same&&DR.m[k]&&!tgBox(document.activeElement)){const el=[...document.querySelectorAll("#main form[data-form] "+a.tagName)].find(x=>drKey(x)===k);
    if(el){el.focus({preventScroll:true});try{el.setSelectionRange(s[0],s[1])}catch(e){}}}
}}
/* catch up on what waited, once you're out of the box (never between pressing and letting go of a button) */
function tgFlush(){if(TG.wait&&!TG.down&&!tgTyping())render()}
document.addEventListener("focusout",()=>setTimeout(tgFlush,500));setInterval(tgFlush,3e3);

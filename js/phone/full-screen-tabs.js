/* Chat and Coach on a phone fill the screen exactly: messages scroll, the message box stays right above the keyboard (or the
   bottom menu), and the page itself never scrolls. The browser reports the space left over the keyboard as visualViewport. */
const PH_FULL=["chat","coach"];
const phTyping=()=>{const a=document.activeElement;return !!a&&a.matches("textarea,input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color]):not([type=range]):not([type=date]):not([type=time])")};
let phTall={w:0,h:0},phLow=true; /* phLow: you're at the newest message, so stay there when the space changes */
const phLog=()=>document.querySelector("#chatLog,#coLog");
document.addEventListener("scroll",e=>{const l=e.target;if(l.id==="chatLog"||l.id==="coLog")phLow=l.scrollHeight-l.scrollTop-l.clientHeight<60},{passive:true,capture:true});
document.addEventListener("input",e=>{if(e.target.id==="chatIn"||e.target.id==="coIn")setTimeout(phFit,0)});
function phFit(){
  const vv=window.visualViewport,B=document.body,h=vv?vv.height*vv.scale:innerHeight,H=document.documentElement;
  if(phTall.w!==innerWidth)phTall={w:innerWidth,h:0};phTall.h=Math.max(phTall.h,h,innerHeight);
  const kb=PHONE.matches&&phTyping()&&phTall.h-h>120,full=PHONE.matches&&!!me&&!peek&&rlOpen&&PH_FULL.includes(tab);
  H.style.setProperty("--vvh",Math.round(h)+"px");H.style.setProperty("--vvt",Math.round(vv?vv.offsetTop:0)+"px");
  B.classList.toggle("ph-kb",kb);H.classList.toggle("ph-full",full);
  const log=phLog();if(log&&phLow&&full)log.scrollTop=log.scrollHeight}
if(window.visualViewport){visualViewport.addEventListener("resize",phFit);visualViewport.addEventListener("scroll",phFit)}
addEventListener("resize",phFit);
document.addEventListener("focusin",()=>setTimeout(phFit,0));document.addEventListener("focusout",()=>setTimeout(phFit,0));
/* Tapping Send must not take the cursor out of the box: that closes the keyboard, the button moves away and the tap misses. */
document.addEventListener("mousedown",e=>{if(PHONE.matches&&e.target.closest&&e.target.closest(".chatbar button,.chatbar .impbtn,.coform button"))e.preventDefault()});

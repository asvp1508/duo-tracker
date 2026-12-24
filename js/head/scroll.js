/* Head control: moving the page. Whatever is in the middle of the screen moves: an open sheet or the chat if there is one, else the page. */
function nodScroller(){
  let e=document.elementFromPoint(innerWidth/2,innerHeight/2);
  for(;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement)
    if(e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY))return e;
  return document.scrollingElement}
/* speed -1 to 1, secs since the last frame. Leftover part-pixels are kept, or a slow scroll would never move. */
let nodPart=0,nodBox=null,nodBoxAt=0;
function nodScroll(speed,secs){
  if(!speed){nodPart=0;nodBox=null;return}
  const now=performance.now();if(!nodBox||!nodBox.isConnected||now-nodBoxAt>500){nodBox=nodScroller();nodBoxAt=now}
  nodPart+=Math.sign(speed)*(60+840*Math.abs(speed)**1.6)*Math.min(.1,secs);
  const px=Math.trunc(nodPart);if(!px)return;nodPart-=px;nodBox.scrollBy({top:px,behavior:"instant"})}

/* How often and how sharp the shader backgrounds draw. They never stop while you scroll or tap (that looked like the whole screen freezing):
   they only ease down to about 30 frames a second. Sharpness comes first: the picture gets as many pixels as the graphics chip can draw in
   about GL_MS milliseconds (shader-timer.js measures it), up to every pixel the screen has. A theme that is cheap at that size also gets
   60 frames a second on a laptop, the rest stay at 30. */
const GL_MS=11;
/* px = pixels to draw. base = the size it starts at, and never goes under unless the page is really struggling. */
const glPaceStart=coarse=>({coarse,step:31,last:0,prev:0,page:17,slow:0,fast:0,drops:0,ms:0,seen:0,cap:1/0,top:1/0,px:coarse?330000:600000,base:coarse?330000:600000});
/* Called on every screen refresh. Returns how many milliseconds the scene should move on, or 0 to skip this one. size() applies GLX.px. */
function glPace(ts,size){const gap=GLX.prev?ts-GLX.prev:0;GLX.prev=ts;const busy=uiBusy();
  /* How often the page itself gets a frame, counted only while the window is focused and frames come steadily (a throttled background
     window says nothing about the graphics chip). */
  if(gap&&gap<250&&document.hasFocus()){GLX.page=GLX.page*.95+gap*.05;glTune(busy,size)}
  const step=busy?(GLX.page>24?62:31):GLX.step;if(GLX.last&&ts-GLX.last<step)return 0;
  const dt=GLX.last?Math.min(100,ts-GLX.last):16;GLX.last=ts;return dt}
/* The safety net, from how the page feels. Page falling behind: back to 30 a second, then fewer pixels, and remember that size as the top
   so it can't keep flipping. If the timer says the picture is cheap, the picture isn't the problem (a battery saver screen, a busy page),
   so it stays sharp. Page smooth and no timer in this browser: sharpen step by step. Never resized mid-scroll, since that costs a frame. */
function glTune(busy,size){const p=GLX.page,set=v=>{GLX.px=v;size()};
  if(p>21){GLX.fast=0;if(++GLX.slow<45)return;
    if(GLX.step<31){GLX.step=31;GLX.drops++;GLX.slow=0}
    else if(busy||GLX.ms&&GLX.ms<8)return;
    else if(GLX.px>GLX.base){GLX.slow=0;set(GLX.top=Math.max(GLX.base,GLX.px/1.4))}
    else if(p>45&&GLX.px>GLX.base/4){GLX.slow=0;set(GLX.top=Math.max(GLX.base/4,GLX.px/1.6))}}
  else{GLX.slow=0;if(busy||++GLX.fast<120)return;GLX.fast=0;
    if(GLX.px<GLX.base)set(GLX.top=Math.min(GLX.base,GLX.px*1.4));
    else if(!GLX.ms&&GLX.px<Math.min(GLX.top,GLX.cap,GLX.coarse?1e6:2.6e6))set(Math.min(GLX.top,GLX.px*1.4));
    else if(!GLX.coarse&&GLX.step>15&&GLX.drops<2&&(!GLX.ms||GLX.ms<7))GLX.step=15}}

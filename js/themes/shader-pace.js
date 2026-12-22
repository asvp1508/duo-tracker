/* How often the shader backgrounds draw. They never stop while you scroll or tap (that looked like the whole screen freezing): they only
   ease down to about 30 frames a second, and a laptop that keeps up gets 60 the rest of the time. */
const glPaceStart=coarse=>({coarse,step:31,max:1.25,last:0,prev:0,page:17,slow:0,fast:0,drops:0});
/* Called on every screen refresh. Returns how many milliseconds the scene should move on, or 0 to skip this one. size() applies a new scale. */
function glPace(ts,size){const gap=GLX.prev?ts-GLX.prev:0;GLX.prev=ts;const busy=uiBusy();
  /* How often the page itself gets a frame, counted only while the window is focused and frames come steadily (a throttled background
     window says nothing about the graphics chip). */
  if(gap&&gap<250&&document.hasFocus()){GLX.page=GLX.page*.95+gap*.05;glTune(busy,size)}
  const step=busy?(GLX.page>24?62:31):GLX.step;if(GLX.last&&ts-GLX.last<step)return 0;
  const dt=GLX.last?Math.min(100,ts-GLX.last):16;GLX.last=ts;return dt}
/* Page falling behind: first go back to 30 a second, then give up extra sharpness, and only when it is really struggling (under ~22 a
   second) go below normal sharpness, never under half. Page smooth: sharpen step by step, then try 60 a second. After two failed tries
   it stays at 30, so it can't keep flipping. Sharpness never changes mid-scroll, since resizing the picture costs a frame. */
function glTune(busy,size){const p=GLX.page,set=v=>{GLX.scale=v;size()};
  if(p>21){GLX.fast=0;if(++GLX.slow<45)return;
    if(GLX.step<31){GLX.step=31;GLX.drops++;GLX.slow=0}
    else if(busy)return;
    else if(GLX.scale>1){GLX.slow=0;set(Math.max(1,GLX.scale/1.2))}
    else if(p>45&&GLX.scale>.5){GLX.slow=0;set(Math.max(.5,GLX.scale*.8))}}
  else{GLX.slow=0;if(busy||++GLX.fast<120)return;GLX.fast=0;
    if(GLX.scale<1)set(Math.min(1,GLX.scale*1.2));
    else if(!GLX.coarse&&GLX.step>15&&GLX.drops<2)GLX.step=15;
    else if(GLX.scale<GLX.max)set(Math.min(GLX.max,GLX.scale*1.2))}}

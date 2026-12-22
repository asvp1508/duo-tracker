/* Times the shader backgrounds on the graphics chip itself and picks the sharpest size that still leaves room for scrolling.
   Browsers without the timer (Safari, Firefox) leave GLX.ms at 0 and sharpen step by step instead (glTune in shader-pace.js). */
function glTimed(G,t,size){const gl=G.gl,x=GLX.time;if(!x)return glDraw(G,t);
  if(GLX.q){if(x.getQueryObjectEXT(GLX.q,x.QUERY_RESULT_AVAILABLE_EXT)){const ns=x.getQueryObjectEXT(GLX.q,x.QUERY_RESULT_EXT),bad=gl.getParameter(x.GPU_DISJOINT_EXT);x.deleteQueryEXT(GLX.q);GLX.q=null;if(!bad&&ns>0)glFit(ns/1e6,size)}
    return glDraw(G,t)}
  GLX.q=x.createQueryEXT();x.beginQueryEXT(x.TIME_ELAPSED_EXT,GLX.q);glDraw(G,t);x.endQueryEXT(x.TIME_ELAPSED_EXT)}
/* One measured frame. Three in a row at the same size settle it, by the middle one, so a single odd frame changes nothing. It only resizes
   for a clear difference, and not while you scroll. */
function glFit(ms,size){(GLX.runs=GLX.runs||[]).push(ms);if(GLX.runs.length<3)return;ms=GLX.runs.sort((a,b)=>a-b)[1];GLX.runs=[];GLX.ms=ms;if(uiBusy())return;
  const now=Math.min(GLX.px,GLX.cap),most=Math.min(GLX.cap,GLX.top),want=Math.max(GLX.base,Math.min(most,now*GL_MS/ms,now*4));
  if(want>now*1.2||want===most&&want>now*1.02||ms>GL_MS*1.5&&want<now*.85){GLX.px=want;GLX.ms=ms*want/now;size()}
  if(GLX.ms>9&&GLX.step<31)GLX.step=31}

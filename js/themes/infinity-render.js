const GLX={};
function glStop(){if(GLX.raf)cancelAnimationFrame(GLX.raf);GLX.raf=0;clearTimeout(GLX.retry);if(GLX.gl&&!GLX.gl.isContextLost())try{GLX.gl.getExtension("WEBGL_lose_context")?.loseContext()}catch(e){}if(GLX.cv)GLX.cv.remove();for(const k in GLX)delete GLX[k]}
function glMake(cv,src){const gl=cv.getContext("webgl",{antialias:false,alpha:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:"low-power"});if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn("shader",gl.getShaderInfoLog(o));return null}return o};
  const v=sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"),f=sh(gl.FRAGMENT_SHADER,GLH+src);if(!v||!f)return null;
  const pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  return {gl,uR:gl.getUniformLocation(pr,"R"),uT:gl.getUniformLocation(pr,"T")}}
function glDraw(G,t){const gl=G.gl,c=gl.canvas;gl.viewport(0,0,c.width,c.height);gl.uniform2f(G.uR,c.width,c.height);gl.uniform1f(G.uT,t);gl.drawArrays(gl.TRIANGLES,0,3)}
function glStart(fx,L){const def=GLS[fx],cv=document.createElement("canvas");L.appendChild(cv);const G=glMake(cv,def.f);if(!G){cv.remove();L.style.background=def.bg;return}
  const coarse=matchMedia("(pointer:coarse)").matches,still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  Object.assign(GLX,G,{cv,fx,scale:1,budget:coarse?150000:380000,max:coarse?1.25:1.55,last:0,avg:33,slow:0,fast:0});
  const size=()=>{const w=innerWidth,h=innerHeight,s=Math.min(1,Math.sqrt(GLX.budget/(w*h))*GLX.scale);cv.width=Math.max(32,Math.round(w*s));cv.height=Math.max(32,Math.round(h*s))};
  const now=()=>40+(performance.now()/1000)%2000;
  size();glDraw(G,now());cv.classList.add("on");L.style.background="";
  /* The browser can take the GPU context away (driver reset, sleep, too many 3D canvases). Show the gradient meanwhile and start again,
     either when the browser hands it back or after a few seconds. */
  const again=()=>{if(GLX.cv!==cv)return;const el=document.getElementById("fx");glStop();if(el&&document.documentElement.dataset.fx===fx)glStart(fx,el)};
  cv.addEventListener("webglcontextlost",e=>{e.preventDefault();if(GLX.cv!==cv)return;cancelAnimationFrame(GLX.raf);GLX.raf=0;L.style.background=def.bg;cv.classList.remove("on");clearTimeout(GLX.retry);GLX.retry=setTimeout(again,3000)});
  cv.addEventListener("webglcontextrestored",()=>{clearTimeout(GLX.retry);again()});
  GLX.resize=()=>{if(GLX.cv!==cv)return;size();if(!GLX.raf)glDraw(G,now())};
  if(still)return;
  const frame=ts=>{GLX.raf=requestAnimationFrame(frame);if(document.hidden||document.getElementById("focus")){GLX.last=GLX.prev=0;return}
    /* how often the page itself gets a frame (not just this picture): if buttons and scrolling are below ~40 a second, extra sharpness goes first */
    const gap=GLX.prev?ts-GLX.prev:0;GLX.prev=ts;if(gap&&gap<100)GLX.page=(GLX.page||17)*.97+gap*.03;
    if(GLX.last&&ts-GLX.last<31)return;const dt=GLX.last?ts-GLX.last:33;GLX.last=ts;
    /* Slow-frame guard, only while the window is focused and frames come in steadily (a busy page or a throttled background window
       says nothing about the GPU). Sustained slow frames draw fewer pixels, never below half size; fast frames climb back and keep sharpening, up to about 900k pixels on a laptop (starting there would bog down a weak chip). */
    if(document.hasFocus()&&dt<250){GLX.avg=GLX.avg*.95+dt*.05;
      if(GLX.avg>65){GLX.fast=0;if(++GLX.slow>90&&GLX.scale>.5){GLX.slow=0;GLX.avg=40;GLX.scale=Math.max(.5,GLX.scale*.8);size()}}
      else if(GLX.page>24&&GLX.scale>1){GLX.fast=0;if(++GLX.slow>45){GLX.slow=0;GLX.page=17;GLX.scale=Math.max(1,GLX.scale/1.2);size()}}
      else if(GLX.avg<42&&!(GLX.page>20)){GLX.slow=0;if(++GLX.fast>90&&GLX.scale<GLX.max){GLX.fast=0;GLX.scale=Math.min(GLX.max,GLX.scale*1.2);size()}}}
    glDraw(G,now())};
  GLX.raf=requestAnimationFrame(frame)}
addEventListener("resize",()=>{clearTimeout(glStart.rt);glStart.rt=setTimeout(()=>GLX.resize&&GLX.resize(),150)});
/* Settings tiles for these themes show a real frame of each shader, drawn once on a small hidden canvas. */
const GLTHUMB={};
function glThumbs(){const tiles=[...document.querySelectorAll(".shtiles [data-act=theme]")];if(!tiles.length)return;
  const paint=()=>document.querySelectorAll(".shtiles [data-act=theme]").forEach(b=>{const u=GLTHUMB[b.dataset.id];if(u)b.style.backgroundImage=`linear-gradient(180deg,transparent 35%,rgba(0,0,0,.55)),url(${u})`,b.style.backgroundSize="cover",b.style.backgroundPosition="center"});
  paint();const todo=tiles.map(b=>b.dataset.id).filter(k=>GLS[k]&&!(k in GLTHUMB));if(!todo.length)return;
  /* One small canvas (one GPU context) for all ten pictures: making a context per picture used to push the live background's context out. */
  setTimeout(()=>{const cv=document.createElement("canvas");cv.width=320;cv.height=200;let gl=null;for(const k of todo){GLTHUMB[k]="";const G=glMake(cv,GLS[k].f);if(!G)break;gl=G.gl;glDraw(G,40+[...k].length*3.7);GLTHUMB[k]=cv.toDataURL("image/jpeg",.82)}
    try{gl&&gl.getExtension("WEBGL_lose_context")?.loseContext()}catch(e){}paint()},60)}
for(const k in GLS)if(THEMES[k])THEMES[k].tile=GLS[k].bg;
function applyTheme(k,cust){const T=themeOf(k,cust),r=document.documentElement.style;r.removeProperty("--grad");document.documentElement.classList.toggle("gold",!!(T.gold||T.metal));fxLayer(T.fx);for(const [n,v] of Object.entries(T))if(typeof v==="string"&&n!=="name"&&n!=="fx"&&n!=="tile"&&n!=="row"&&n!=="font")r.setProperty("--"+n,v);r.setProperty("color-scheme",T.dark?"dark":"light");document.querySelector('meta[name=theme-color]')?.setAttribute("content",T.bg);if(!cust)try{localStorage.setItem("duoTracker.theme",k);if(k==="custom"&&S&&S.customTheme)localStorage.setItem("duoTracker.themeCustom",JSON.stringify(S.customTheme))}catch(e){}}
try{applyTheme(localStorage.getItem("duoTracker.theme")||"ocean")}catch(e){}

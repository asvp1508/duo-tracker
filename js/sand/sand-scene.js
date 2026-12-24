/* Day in sand: loads the pictures and draws the hourglass on a canvas (WebGL 2).
   sandScene(canvas) gives {show(day, hours gone 0..1, falling), pick(x, y), size(), free()}. */
const SAND_DIR="img/sand/",SAND_BOX=[.34,.05,.32,.90],SAND_ART=1.6,SAND_RAYS=[410,720];
async function sandScene(cv){
  const gl=cv.getContext("webgl2",{alpha:false,antialias:false,depth:false,powerPreference:"high-performance"});if(!gl)return null;
  let dead=false,frame=[0,0,1];const u={},par=gl.getExtension("KHR_parallel_shader_compile"),sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,"#version 300 es\nprecision highp float;precision highp int;\n"+s);gl.compileShader(o);return o};
  const v=sh(gl.VERTEX_SHADER,"void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}"),f=sh(gl.FRAGMENT_SHADER,SAND_FS),p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
  const tex=(unit,name,put,near)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);put();const m=near?gl.NEAREST:gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,m);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,m);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);u[name]=unit};
  const get=async n=>{const r=await fetch(SAND_DIR+n);if(!r.ok)throw new Error(n);return r};
  const pic=async n=>createImageBitmap(await (await get(n)).blob());
  const [A,B,C,rays]=await Promise.all([pic("empty.webp"),pic("shine.webp"),pic("clear.webp"),get("rays.bin").then(async r=>sandUnpack(new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())))]);
  /* asking about a program before it's built freezes the page, so wait for the browser to say it's done */
  while(par&&!gl.getProgramParameter(p,par.COMPLETION_STATUS_KHR))await new Promise(r=>setTimeout(r,25));
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){console.warn("sand",gl.getShaderInfoLog(f),gl.getProgramInfoLog(p));return null}
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  [[0,"uEmpty",A],[1,"uShine",B],[2,"uClear",C]].forEach(([i,n,im])=>{tex(i,n,()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,im));im.close()});
  tex(3,"uRays",()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,rays.w,rays.h,0,gl.RGBA,gl.FLOAT,rays.px));
  tex(4,"uGlass",()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,129,1,0,gl.RG,gl.FLOAT,sandGlass()));
  const L={},at=n=>n in L?L[n]:(L[n]=gl.getUniformLocation(p,n));let strip=null;gl.useProgram(p);
  /* the hourglass fills the space it's given: x, y, w, h in screen points */
  const size=(x,y,w,h,q=1)=>{const d=Math.min(2,devicePixelRatio||1)*q;cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);const k=Math.min(h/.93,w/.45);frame=[(x+w/2)*d,(innerHeight-(y+h/2))*d,k*d]};
  const draw=(D,at01,fall,t,pick)=>{if(dead)return;gl.viewport(0,0,cv.width,cv.height);
    if(strip!==D){strip=D;const s=sandStrip(D);tex(5,"uStrip",()=>gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,2048,1,0,gl.RGBA,gl.UNSIGNED_BYTE,s),true)}
    for(const n in u)gl.uniform1i(at(n),u[n]);const top=sandTop(at01),run=D.runs.find(r=>at01*D.span<=r.b)||D.runs[D.runs.length-1];
    gl.uniform2f(at("uAt"),frame[0],frame[1]);gl.uniform1f(at("uPick"),pick?1:0);gl.uniform4fv(at("uBox"),SAND_BOX);gl.uniform2f(at("uPic"),frame[2]*SAND_ART,frame[2]);
    gl.uniform1f(at("uT"),t);gl.uniform1f(at("uTip"),sandTip(at01));gl.uniform1f(at("uTopH"),top.h);gl.uniform1f(at("uTopS"),top.s);gl.uniform1f(at("uFall"),fall);gl.uniform3fv(at("uNow"),sandCol(run.k));gl.uniform3fv(at("uPlain"),SAND_PLAIN);
    gl.drawArrays(gl.TRIANGLES,0,3)};
  return {draw,size,
    /* which stretch of the day is under this point (screen points), or null */
    pick(D,at01,x,y){draw(D,at01,0,0,true);const d=cv.width/innerWidth,b=new Uint8Array(4);gl.readPixels(Math.round(x*d),cv.height-Math.round(y*d),1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);return b[0]?D.runs[b[0]-1]||null:null},
    free(){dead=true;try{gl.getExtension("WEBGL_lose_context")?.loseContext()}catch(e){}}}}
/* rays.bin: four numbers per dot, each saved as the step from the dot to its left, high bytes first and then low bytes */
function sandUnpack(b){const w=SAND_RAYS[0],h=SAND_RAYS[1],n=w*h,px=new Float32Array(n*4);for(let c=0;c<4;c++)for(let y=0;y<h;y++){let v=0;for(let x=0;x<w;x++){const i=c*n+y*w+x;v=(v+(b[i]<<8)+b[i+n*4])&65535;px[(y*w+x)*4+c]=v/65535}}return {w,h,px}}

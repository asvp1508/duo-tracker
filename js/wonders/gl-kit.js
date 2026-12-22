/* ---------- Wonders: the drawing kit both full-screen scenes share (WebGL 2) ----------
   Draws at the screen's own sharpness (up to 2x). If frames keep coming late it gives up a little sharpness, one step at a time,
   and never less than one picture dot per screen point. Programs are built in the background and nothing asks about them until the
   browser says they're done, since asking early freezes the page (see js/themes/infinity-render.js). */
function wgKit(cv){
  const gl=cv.getContext("webgl2",{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:"high-performance"});if(!gl)return null;
  const par=gl.getExtension("KHR_parallel_shader_compile"),aniso=gl.getExtension("EXT_texture_filter_anisotropic"),progs=[];
  const K={gl,dead:false,W:0,H:0,d:1,q:1,late:0};
  K.prog=(vs,fs)=>{const head="#version 300 es\nprecision highp float;precision highp int;\n",p=gl.createProgram(),sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,head+s);gl.compileShader(o);gl.attachShader(p,o);return o};
    const v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs),loc={};gl.linkProgram(p);const P={p,v,f,u:n=>n in loc?loc[n]:(loc[n]=gl.getUniformLocation(p,n))};progs.push(P);return P};
  /* resolves once every program is built; false if one can't be */
  K.ready=async()=>{for(const P of progs){const t0=performance.now();while(par&&!K.dead&&!gl.getProgramParameter(P.p,par.COMPLETION_STATUS_KHR)&&performance.now()-t0<2e4)await new Promise(r=>setTimeout(r,25));
      if(K.dead)return false;if(!gl.getProgramParameter(P.p,gl.LINK_STATUS)){console.warn("wonder",gl.getShaderInfoLog(P.v)||"",gl.getShaderInfoLog(P.f)||"",gl.getProgramInfoLog(P.p)||"");return false}}return true};
  /* decoded off the main thread, so opening a scene doesn't hitch */
  K.tex=async src=>{const r=await fetch(src);if(!r.ok)throw new Error(src);const b=await createImageBitmap(await r.blob(),{premultiplyAlpha:"premultiply"});if(K.dead)return null;
    const t=gl.createTexture(),max=gl.getParameter(gl.MAX_TEXTURE_SIZE);gl.bindTexture(gl.TEXTURE_2D,t);let im=b;
    if(Math.max(b.width,b.height)>max){const k=max/Math.max(b.width,b.height);im=await createImageBitmap(b,{resizeWidth:Math.floor(b.width*k),resizeHeight:Math.floor(b.height*k),resizeQuality:"high",premultiplyAlpha:"premultiply"});if(K.dead)return null;gl.bindTexture(gl.TEXTURE_2D,t)}
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
    if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);const o={t,w:b.width,h:b.height};b.close();return o};
  K.bind=(P,name,tex,unit)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex.t);gl.uniform1i(P.u(name),unit)};
  /* a buffer of floats plus how to read it: attrs = [[place, how many, offset]], div = 1 for once per copy */
  K.vao=sets=>{const a=gl.createVertexArray();gl.bindVertexArray(a);for(const {buf,stride,attrs,div} of sets){gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(const [i,n,off] of attrs){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride*4,off*4);if(div)gl.vertexAttribDivisor(i,1)}}gl.bindVertexArray(null);return a};
  K.buf=(data,use)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,use||gl.DYNAMIC_DRAW);return b};
  K.size=()=>{K.W=innerWidth;K.H=innerHeight;K.d=Math.max(1,Math.min(2,devicePixelRatio||1)*K.q);cv.width=Math.round(K.W*K.d);cv.height=Math.round(K.H*K.d);gl.viewport(0,0,cv.width,cv.height)};
  K.pace=dt=>{if(dt>24&&dt<200)K.late+=1;else K.late=Math.max(0,K.late-.5);if(K.late>50&&K.d>1){K.late=0;K.q*=.85;K.size()}};
  K.free=()=>{K.dead=true;try{gl.getExtension("WEBGL_lose_context")?.loseContext()}catch(e){}};
  return K}
const WG_FULL="void main(){gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);}";

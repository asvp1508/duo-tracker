/* Drawing on the graphics chip, for the older looks: a full-screen shader in one call, pictures, and surfaces to draw into.
   draw(values) takes numbers, arrays or textures. */
const VS300=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
function glOf(K,o={}){const gl=K.gl||(K.gl=K.cv.getContext("webgl2",{alpha:false,antialias:false,powerPreference:"high-performance",...o}));K.bye=()=>gl?.getExtension("WEBGL_lose_context")?.loseContext();return gl}
function shader(gl,frag,vert=VS300){const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram(),f=mk(gl.FRAGMENT_SHADER,"#version 300 es\nprecision highp float;out vec4 o;\n"+frag),v=mk(gl.VERTEX_SHADER,vert);
  gl.attachShader(pr,v);gl.attachShader(pr,f);gl.bindAttribLocation(pr,0,"p");gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getShaderInfoLog(f)||gl.getShaderInfoLog(v)||gl.getProgramInfoLog(pr));return null}
  const u={};for(let i=0;i<gl.getProgramParameter(pr,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(pr,i);u[a.name.replace("[0]","")]=[gl.getUniformLocation(pr,a.name),a.type]}
  const set=v=>{let n=0;gl.useProgram(pr);for(const k in v){const c=u[k];if(!c)continue;const [l,t]=c,x=v[k];
      if(t===gl.SAMPLER_2D){gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,x);gl.uniform1i(l,n++)}else if(t===gl.FLOAT)x.length?gl.uniform1fv(l,x):gl.uniform1f(l,x);
      else if(t===gl.FLOAT_VEC2)gl.uniform2fv(l,x);else if(t===gl.FLOAT_VEC3)gl.uniform3fv(l,x);else if(t===gl.FLOAT_VEC4)gl.uniform4fv(l,x);else gl.uniformMatrix4fv(l,false,x)}};
  return{pr,set,draw(v){set(v);quadOn(gl);gl.drawArrays(gl.TRIANGLES,0,3)}}}
function quadOn(gl){if(!gl._q){gl._q=gl.createVertexArray();gl.bindVertexArray(gl._q);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)}else gl.bindVertexArray(gl._q)}
function tex(gl,src,mip){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);if(src)up(gl,t,src,mip);return t}
function up(gl,t,src,mip){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D)}
function paper2d(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return[c,c.getContext("2d")]}
/* A drawing surface on the graphics chip, optionally a pair to read one while writing the other. */
function fbo(gl,w,h,half=true){const mk=()=>{const t=tex(gl);half?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f}};
  gl.getExtension("EXT_color_buffer_float")||gl.getExtension("EXT_color_buffer_half_float");let a=mk(),b=mk();return{w,h,get t(){return a.t},to(){gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,w,h)},swap(){[a,b]=[b,a]}}}
const toScreen=(gl,K)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,K.cv.width,K.cv.height)};
const NOISE=`float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}\n`;

/* Paints one picture through a small shader, fitted to the screen like background-size: cover. (fx,fy) is the point that stays in view. */
function lwGlaze(K,cv,img,frag,o={}){const gl=cv.getContext("webgl",{alpha:!!o.alpha,antialias:false,powerPreference:"high-performance"});if(!gl)return null;
  const mk=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x},p=gl.createProgram();
  gl.attachShader(p,mk(gl.VERTEX_SHADER,"attribute vec2 a;varying vec2 q;void main(){q=a*.5+.5;q.y=1.-q.y;gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(p,mk(gl.FRAGMENT_SHADER,`precision highp float;varying vec2 q;uniform sampler2D I,J;uniform vec4 C;uniform vec2 R;uniform float T;
float h(vec2 p){vec3 r=fract(vec3(p.xyx)*.1031);r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 uv(){return C.xy+q*C.zw;}
`+frag));gl.linkProgram(p);gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,"a");gl.vertexAttribPointer(gl.getAttribLocation(p,"a"),2,gl.FLOAT,false,0,0);
  const u={},L=k=>k in u?u[k]:u[k]=gl.getUniformLocation(p,k),max=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  [img].concat(o.img2||[]).forEach((im,i)=>{let s=im;if(im.width>max||im.height>max){const k=max/Math.max(im.width,im.height);s=document.createElement("canvas");s.width=im.width*k;s.height=im.height*k;s.getContext("2d").drawImage(im,0,0,s.width,s.height)}
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);for(const [k,x] of [[10242,33071],[10243,33071],[10241,9729],[10240,9729]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.uniform1i(L(i?"J":"I"),i)});
  const G={fx:.5,fy:.5,zoom:1,...o,gl,q:1,size(){const r={width:cv.clientWidth||1,height:cv.clientHeight||1},d=Math.min(o.dpr||2,devicePixelRatio||1),k=Math.min(d,Math.sqrt((o.cap||2.2e6)*G.q/(r.width*r.height)));G.w=r.width;G.h=r.height;cv.width=Math.round(r.width*k);cv.height=Math.round(r.height*k);gl.viewport(0,0,cv.width,cv.height)},
    draw(v={}){const A=G.w/G.h,B=img.width/img.height;let w=1,h=1;if(A>B)h=B/A;else w=A/B;w/=G.zoom;h/=G.zoom;const x=w>1?(1-w)/2:Math.max(0,Math.min(1-w,G.fx-w/2)),y=h>1?(1-h)*(G.top??.5):Math.max(0,Math.min(1-h,G.fy-h/2));gl.uniform4f(L("C"),x,y,w,h);gl.uniform2f(L("R"),cv.width,cv.height);gl.uniform1f(L("T"),K.t);for(const k in v){const z=v[k];z.length?gl["uniform"+z.length+"fv"](L(k),z):gl.uniform1f(L(k),z)}gl.drawArrays(gl.TRIANGLES,0,3)}};
  G.size();let avg=16,slow=0;K.frame((t,dt)=>{avg=avg*.94+dt*60;if(t>1.5&&avg>21){if(++slow>30&&G.q>.3){G.q*=.7;slow=0;avg=16;G.size()}}else slow=0});
  K.bye=(f=>()=>{f?.();gl.getExtension("WEBGL_lose_context")?.loseContext()})(K.bye);return G}


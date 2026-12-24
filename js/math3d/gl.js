/* See the math: the small WebGL 2 toolkit the picture is drawn with. */
function m3Kit(cv){
  const gl=cv.getContext("webgl2",{antialias:true,alpha:false,powerPreference:"high-performance"});if(!gl)return null;
  const prog=(v,f)=>{const pr=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(pr,o);
      if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error("math shader",gl.getShaderInfoLog(o))}
    gl.linkProgram(pr);const at={};return {pr,u:k=>k in at?at[k]:at[k]=gl.getUniformLocation(pr,k)}};
  /* set("name", number | [2,3,4 or 16 numbers]) on the program in use */
  let cur=null;const use=p=>{cur=p;gl.useProgram(p.pr)},set=(k,v)=>{const l=cur.u(k);if(!l)return;typeof v==="number"?gl.uniform1f(l,v):v.length===16?gl.uniformMatrix4fv(l,false,v):gl["uniform"+v.length+"fv"](l,v)};
  /* mesh(program, {name:[data,size]}, indices): keeps its buffers so new data can be poured in */
  const mesh=(p,parts,index)=>{const va=gl.createVertexArray(),B={};let count=0;gl.bindVertexArray(va);
    for(const k in parts){const l=gl.getAttribLocation(p.pr,k);B[k]=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,B[k]);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,parts[k],gl.FLOAT,false,0,0)}}
    const ib=index?gl.createBuffer():null;if(ib)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bindVertexArray(null);
    return {fill(data,idx){gl.bindVertexArray(va);for(const k in data){gl.bindBuffer(gl.ARRAY_BUFFER,B[k]);gl.bufferData(gl.ARRAY_BUFFER,data[k],gl.DYNAMIC_DRAW);if(!idx&&!index)count=data[k].length/parts[k]}
        if(idx){gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.DYNAMIC_DRAW);count=idx.length}gl.bindVertexArray(null)},
      draw(mode=gl.TRIANGLES){if(!count)return;gl.bindVertexArray(va);ib?gl.drawElements(mode,count,gl.UNSIGNED_INT,0):gl.drawArrays(mode,0,count);gl.bindVertexArray(null)}}};
  const tex=()=>{const t=gl.createTexture();return {fill(n,data,float){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,float?gl.R16F:gl.R8,n,n,0,gl.RED,float?gl.FLOAT:gl.UNSIGNED_BYTE,data);
      for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)},bind(){gl.bindTexture(gl.TEXTURE_2D,t)}}};
  return {gl,cv,prog,use,set,mesh,tex,free(){try{gl.getExtension("WEBGL_lose_context").loseContext()}catch(e){}}}}
/* the camera: turned by yaw, tipped by pitch, looking at `to` from `far` away. mid shifts the picture so it sits between the bars. */
function m3Camera({yaw,pitch,far,to,asp,fov,mid}){
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),fwd=[-cy*cp,-sy*cp,-sp],right=[-sy,cy,0],up=[-cy*sp,-sy*sp,cp],eye=to.map((t,i)=>t-fwd[i]*far);
  const f=1/Math.tan(fov/2),n=far*.05,z=far*8,d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],A=(z+n)/(n-z),B=2*z*n/(n-z),M=new Float32Array(16);
  for(let i=0;i<3;i++){M[i*4]=right[i]*f/asp+fwd[i]*mid[0];M[i*4+1]=up[i]*f+fwd[i]*mid[1];M[i*4+2]=-fwd[i]*A;M[i*4+3]=fwd[i]}
  M[12]=-d(right,eye)*f/asp-d(fwd,eye)*mid[0];M[13]=-d(up,eye)*f-d(fwd,eye)*mid[1];M[14]=d(fwd,eye)*A+B;M[15]=-d(fwd,eye);
  const at=p=>{const w=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15];return [0,1,2].map(i=>(M[i]*p[0]+M[i+4]*p[1]+M[i+8]*p[2]+M[i+12])).concat(w)};
  return {M,eye,right,up,fwd,at}}

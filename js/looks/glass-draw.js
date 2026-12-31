/* Glass, frame by frame: hands the shader the word, the slabs and the ball. js/looks/stage.js fills LWG in; positions are screen pixels. */
const LWG={word:null,fresh:false,slabs:[],spot:{x:0,y:0,w:0,h:0},place:"today",v:1,ptr:null};
const LW_MOOD={today:[[.95,.27,.07],[.40,.02,.33],[1,.58,.2]],study:[[.05,.2,.9],[.02,.02,.24],[.12,.68,.85]],body:[[0,.48,.37],[.01,.13,.27],[.5,.74,.24]],us:[[.92,.11,.4],[.23,.02,.42],[1,.5,.3]],me:[[.5,.17,.9],[.07,.02,.28],[.95,.36,.55]]};
GLS.glass.each=gl=>{const pr=gl.getParameter(gl.CURRENT_PROGRAM),U=n=>gl.getUniformLocation(pr,n),u={};for(const n of ["k","V","N","X","Q[0]","L","A","B","C"])u[n]=U(n);
  const col=LW_MOOD[LWG.place].map(a=>a.slice()),ball={x:innerWidth/2,y:0,r:0},q=new Float32Array(36);let v=LWG.v,last=0;
  const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);LWG.fresh=true;
  const pull=(k,to,dt,s,c)=>{const w=k+"v";ball[w]=(ball[w]||0)+((to-ball[k])*s-(ball[w]||0)*c)*dt;ball[k]+=ball[w]*dt};
  return t=>{const k=gl.canvas.width/innerWidth,first=!last||t===last,dt=first?1:Math.min(.05,Math.max(.001,t-last)),e=1-Math.exp(-dt*5);last=t;
    LW_MOOD[LWG.place].forEach((c,i)=>c.forEach((x,j)=>col[i][j]+=(x-col[i][j])*e));v+=(LWG.v-v)*(first?1:1-Math.exp(-dt*14));
    if(LWG.fresh&&LWG.word){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,LWG.word);LWG.fresh=false}
    const s=LWG.spot,d=LWG.ptr,r=s.h?Math.max(28,Math.min(s.w,s.h)*.2):0,X=d?d.x:s.x+s.w/2+Math.cos(t*.5)*s.w*.24,Y=d?d.y:s.y+s.h/2+Math.sin(t*.7)*s.h*.2;
    if(first)Object.assign(ball,{x:X,y:Y,r});else{const st=Math.min(dt,.034);pull("x",X,st,d?220:26,d?24:7);pull("y",Y,st,d?220:26,d?24:7);pull("r",d?Math.max(60,r*1.2):r,st,120,14)}
    const n=Math.min(9,LWG.slabs.length);for(let i=0;i<n;i++)LWG.slabs[i].forEach((x,j)=>q[i*4+j]=x*k);
    gl.uniform1f(u.k,k);gl.uniform1f(u.V,v);gl.uniform1f(u.N,n);gl.uniform1i(u.X,0);gl.uniform4fv(u["Q[0]"],q);gl.uniform4f(u.L,ball.x*k,ball.y*k,Math.max(0,ball.r)*k,0);
    gl.uniform3fv(u.A,col[0]);gl.uniform3fv(u.B,col[1]);gl.uniform3fv(u.C,col[2])}};

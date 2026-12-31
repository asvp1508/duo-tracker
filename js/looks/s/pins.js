/* Pins: a wall of thousands of steel pins that push out to make every number. They ripple when you tap and sink under your finger. */
old("pins",{cap:3e6,anywhere:true,hover:true,start(K){const gl=glOf(K,{antialias:true,depth:true});if(!gl)return;
  const s=shader(gl,`in vec3 n,v;in float h,ao;uniform vec3 C,B;void main(){vec3 N=normalize(n);vec3 L=normalize(vec3(-.5,.75,.62)),L2=normalize(vec3(.8,-.3,.45));vec3 V=normalize(vec3(-v.xy*.0006,1.)),r=reflect(-V,N);float hh=clamp(h,0.,1.);
      vec3 b=mix(vec3(.075,.08,.095),mix(B,C,smoothstep(.25,1.,hh)),smoothstep(.04,.45,hh));vec3 c=b*(.13+.95*max(dot(N,L),0.)+.35*max(dot(N,L2),0.));c+=(.22+b*.7)*pow(max(dot(r,L),0.),18.);c+=b*.5*smoothstep(.2,.8,r.y);c*=ao;c*=mix(.5,1.,smoothstep(-.2,.5,N.z)+hh*.3);
      c=c/(1.+c*.25);o=vec4(pow(c,vec3(.55)),1.);}`,`#version 300 es
in vec3 p,m;in vec4 i;uniform vec2 R;uniform float r,D;out vec3 n,v;out float h,ao;void main(){float z=i.z*D;vec3 w=vec3(i.xy+p.xy*r,p.z*r+z);if(p.z<-1.)w.z=-4.;n=m;v=w;h=i.z;ao=i.w;float f=1100./(1100.-w.z);vec2 q=w.xy*f*2./R;gl_Position=vec4(q.x,q.y,-w.z*.002,1.);}`);if(!s)return;
  /* one pin: a dome on a long side wall */
  const g=[],N=8,ring=[[.0,1],[.62,.785],[1,.1]],P=(a,k)=>[Math.cos(a)*ring[k][0],Math.sin(a)*ring[k][0],ring[k][1]*.75],tri=(...q)=>{for(const [a,b] of q)g.push(...a,...b)};
  for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832;for(let k=0;k<2;k++){const A=P(a,k),B=P(b,k),C=P(a,k+1),E=P(b,k+1),nn=q=>[q[0]*.95,q[1]*.95,.35+q[2]*.7];tri([A,nn(A)],[C,nn(C)],[E,nn(E)],[A,nn(A)],[E,nn(E)],[B,nn(B)])}
    const A=P(a,2),B=P(b,2),na=[Math.cos(a),Math.sin(a),0],nb=[Math.cos(b),Math.sin(b),0],A2=[A[0],A[1],-9],B2=[B[0],B[1],-9];tri([A,na],[A2,na],[B2,nb],[A,na],[B2,nb],[B,nb])}
  const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer(),loc=n=>gl.getAttribLocation(s.pr,n);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g),gl.STATIC_DRAW);
  for(const [n,o] of [["p",0],["m",12]]){gl.enableVertexAttribArray(loc(n));gl.vertexAttribPointer(loc(n),3,gl.FLOAT,false,24,o)}gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.enableVertexAttribArray(loc("i"));gl.vertexAttribPointer(loc("i"),4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(loc("i"),1);
  let cols,rows,cs,n,H,V,Tg,I,c,x,waves=[];const mood=[[1,.42,.1],[.85,.08,.12]],C=[...mood[0]],B=[...mood[1]];
  const aim=()=>{if(!cols)return;const p=K.spot(),t=bigText();x.setTransform(1/cs,0,0,1/cs,0,0);x.fillStyle="#000";x.fillRect(0,0,K.W,K.H);x.fillStyle=x.strokeStyle="#fff";x.textAlign="center";x.textBaseline="middle";const sz=Math.min(p.h*1.1,p.w/(t.length*.56));x.font=`800 ${sz}px Archivo, Arial, sans-serif`;x.fillText(t,p.x,p.y+sz*.05);
    
    
    const d=x.getImageData(0,0,cols,rows).data;for(let j=0;j<n;j++)Tg[j]=d[j*4]/255};
  return{size(){cs=K.W>819?13:8.6;cols=Math.ceil(K.W/cs)+1;rows=Math.ceil(K.H/cs)+1;n=cols*rows;H=new Float32Array(n);V=new Float32Array(n);Tg=new Float32Array(n);I=new Float32Array(n*4);c=document.createElement("canvas");c.width=cols;c.height=rows;x=c.getContext("2d",{willReadFrequently:true});
      gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,I.byteLength,gl.DYNAMIC_DRAW);aim()},
    tab(){aim();const p=K.spot();waves.push({x:p.x,y:p.y,t:K.t,a:.5})},on(w,q){if(["task","tick","water","run"].includes(w))aim();if(["task","water","sets","run","sent","got"].includes(w)){const a=w==="got"?{x:K.W/2,y:0}:K.at||{x:K.W/2,y:K.H/2};waves.push({x:a.x,y:a.y,t:K.t,a:w==="task"&&q.done?1:.6})}},
    frame(t,dt){const e=1-Math.exp(-dt*5),m=mood;C.forEach((v,i)=>{C[i]+=(m[0][i]-v)*e;B[i]+=(m[1][i]-B[i])*e});waves=waves.filter(w=>t-w.t<1.6);const pd=K.ptr.down?1:.0,h2=dt/2;
      for(let j=0;j<n;j++){const X=(j%cols+.5)*cs,Y=((j/cols|0)+.5)*cs;let g=Tg[j]+.035*Math.sin(X*.013+t*.9)*Math.sin(Y*.016-t*.7)+.035;for(const w of waves){const a=t-w.t,d=Math.hypot(X-w.x,Y-w.y)-a*900;if(d>-130&&d<130)g+=w.a*Math.exp(-d*d/2600)*(1-a/1.6)}
        const dx=X-K.ptr.x,dy=Y-K.ptr.y,q=dx*dx+dy*dy;if(q<12000)g+=pd?(q<3600?-g*.95:.75*Math.exp(-((Math.sqrt(q)-72)**2)/420)):(K.ptr.x?.3*Math.exp(-q/2600):0);
        for(let r=0;r<2;r++){V[j]+=((g-H[j])*230-V[j]*17)*h2;H[j]+=V[j]*h2}const o=j*4;I[o]=X-K.W/2;I[o+1]=K.H/2-Y;I[o+2]=Math.max(0,H[j])}
      for(let j=0;j<n;j++){const u=j>cols?Math.max(H[j-cols],H[j-cols-1],j>cols*2?H[j-cols*2-1]*.8:0):0;I[j*4+3]=1-Math.min(.72,Math.max(0,u-H[j])*.95)}
      toScreen(gl,K);gl.enable(gl.DEPTH_TEST);gl.clearColor(.012,.012,.016,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,I);s.set({R:[K.W,K.H],r:cs*.45,D:K.W>819?62:40,C,B});gl.drawArraysInstanced(gl.TRIANGLES,0,g.length/6,n)}}}});

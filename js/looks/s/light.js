/* Light: tens of thousands of points of light gather into Krishna, then the picture itself takes over, exactly as it is. Finish a task and
   a handful of light flies from it into the lotus. */
old("light",{cap:3.2e6,start(K){const im=document.createElement("img"),fd=document.createElement("div");im.className="kr";im.alt="Krishna with his flute, rising from a glowing lotus";im.src="img/ka-hero.webp";fd.className="fade";K.app.prepend(im,fd);
  const gl=glOf(K),top=document.createElement("canvas"),g=top.getContext("2d"),N=K.wide?80000:48000;top.className="gl sp";K.cv.after(top);if(!gl)return im.classList.add("on"),0;
  const s=shader(gl,`in vec3 c;void main(){vec2 u=gl_PointCoord-.5;float d=dot(u,u);if(d>.25)discard;o=vec4(c*(1.-d*3.2),1.);}`,`#version 300 es
in vec4 a;in vec4 b;uniform vec2 R;uniform float T,D,A;out vec3 c;
void main(){float k=clamp((T-a.w*.5)/1.3,0.,1.);k=k<.5?4.*k*k*k:1.-pow(-2.*k+2.,3.)*.5;float r=a.w*6.283,h=b.w*6.283,g=a.w*7.;
  vec3 p=mix(vec3(cos(h)*(300.+a.w*900.),sin(h)*(300.+a.w*900.),-300.*b.w),vec3(a.xy,0.),k);float w=sin(3.1416*k);
  p+=vec3(sin(p.y*.006+g+T*.6),cos(p.x*.006+g*1.7+T*.5),sin(g*3.+k*5.))*w*vec3(110.,110.,260.)*(.35+a.w);
  float z=900./(900.-p.z);vec2 v=p.xy*z*2./R;gl_Position=vec4(v.x,-v.y,0.,1.);gl_PointSize=max(1.,1.7*z*D*(1.+w*.5));c=b.rgb*A*.62*(1.+w*.4)*smoothstep(0.,.3,T);}`);if(!s)return im.classList.add("on"),0;
  const va=gl.createVertexArray(),bu=[gl.createBuffer(),gl.createBuffer()];gl.bindVertexArray(va);["a","b"].forEach((n,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,bu[i]);const l=gl.getAttribLocation(s.pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,0,0)});
  let T=0,A=1,P=null,core=[0,0],E=[],S=[];
  /* brighter spots of the real picture get more points, each in that spot's own colour */
  const pick=()=>{const w=420,h=280,[c,x]=paper2d(w,h);x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;P=[];let n=0;while(P.length<N&&n++<N*40){const X=Math.random()*w,Y=Math.random()*h,o=((Y|0)*w+(X|0))*4;if(Math.random()<Math.pow((d[o]*.5+d[o+1]*.4+d[o+2]*.1)/255,1.1)+.015)P.push([X/w,Y/h,d[o]/255,d[o+1]/255,d[o+2]/255])}};
  const place=()=>{const r=BOX(im);core=[r.left+r.width*.52,r.top+r.height*.855];if(!P)return;const a=new Float32Array(P.length*4),b=new Float32Array(P.length*4);P.forEach((p,i)=>{a.set([r.left+p[0]*r.width-K.W/2,r.top+p[1]*r.height-K.H/2,0,Math.random()],i*4);b.set([p[2],p[3],p[4],Math.random()],i*4)});[a,b].forEach((q,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,bu[i]);gl.bufferData(gl.ARRAY_BUFFER,q,gl.STATIC_DRAW)})};
  im.decode().catch(()=>{}).then(()=>{if(!K.on)return;try{pick()}catch(e){}place();if(CALM||!P){T=9;im.classList.add("on")}});
  return{size(){top.width=K.cv.width;top.height=K.cv.height;place()},
    on(w,x){if(w==="water"||w==="task"&&x.done){const a=K.at||{x:K.W/2,y:K.H*.7};for(let i=0;i<110;i++)S.push({x:a.x+(Math.random()-.5)*60,y:a.y+(Math.random()-.5)*16,a:Math.random()*6.3,d:Math.random()*.35,l:0,c:w==="water"?"150,205,255":"255,195,95"})}},
    frame(t,dt){if(P&&A>.004){T+=dt;if(T>2.1){im.classList.add("on");A=Math.max(0,A-dt*1.6)}toScreen(gl,K);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);s.set({R:[K.W,K.H],T,D:K.k,A});gl.bindVertexArray(va);gl.drawArrays(gl.POINTS,0,P.length);if(A<=.004)K.cv.style.display="none"}
      g.setTransform(K.k,0,0,K.k,0,0);g.clearRect(0,0,K.W,K.H);g.globalCompositeOperation="lighter";const dot=(x,y,r,c,a)=>{g.fillStyle=`rgba(${c},${a*.25})`;g.beginPath();g.arc(x,y,r*3,0,7);g.fill();g.fillStyle=`rgba(${c},${a})`;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
      if(E.length<46)E.push({x:core[0]+(Math.random()+Math.random()-1)*K.H*.3,y:core[1]+Math.random()*20,l:Math.random(),v:.09+Math.random()*.12,p:Math.random()*6});for(const e of E){e.l+=e.v*dt;if(e.l>1){e.l=0;e.x=core[0]+(Math.random()+Math.random()-1)*K.H*.3}dot(e.x+Math.sin(t*.7+e.p)*14,e.y-e.l*K.H*.45,.9+e.p*.14,"255,190,90",Math.sin(e.l*3.14)*.7)}
      S=S.filter(q=>(q.l+=dt*1.25)<1+q.d);for(const q of S){const k=Math.max(0,q.l-q.d),e=k*k*(3-2*k),w=Math.sin(k*3.14)*60;dot(q.x+(core[0]-q.x)*e+Math.cos(q.a)*w,q.y+(core[1]-q.y)*e+Math.sin(q.a)*w,1.6,q.c,1-k*.7)}}}}});

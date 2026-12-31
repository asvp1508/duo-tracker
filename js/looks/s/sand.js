/* Sand: a steel ball rolls through real sand and draws a mandala. The timer IS the drawing: one ring a minute. Your finger rakes it too. */
old("sand",{cap:2.2e6,start(K){const gl=glOf(K);if(!gl)return;
  const st=shader(gl,`uniform vec2 R,a,b;uniform float r,w;uniform vec3 c;uniform sampler2D M;void main(){vec2 p=gl_FragCoord.xy;float m=texture(M,p/R).r;
      if(c.z>0.){float l=length(p-c.xy)-c.z;m=mix(m,0.,smoothstep(0.,-r*3.,l));m+=exp(-l*l/(r*r*6.))*.12;o=vec4(m);return;}
      vec2 q=b-a;float d=length(p-a-q*clamp(dot(p-a,q)/max(dot(q,q),.01),0.,1.))/r;float f=d<1.?-(1.-d*d):.42*exp(-pow((d-1.38)/.34,2.));o=vec4(mix(m,f,smoothstep(2.1,1.05,d)));}`),
  s=shader(gl,NOISE+`uniform vec2 R,S;uniform float T,k;uniform sampler2D M;uniform vec3 A,B,E;uniform vec4 L;
    void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),z=gl_FragCoord.xy/R,e=1./S;float h=texture(M,z).r;vec2 g=vec2(texture(M,z+vec2(e.x,0)).r-texture(M,z-vec2(e.x,0)).r,texture(M,z+vec2(0,e.y)).r-texture(M,z-vec2(0,e.y)).r);
      float n1=h1(floor(gl_FragCoord.xy)),n2=h1(floor(gl_FragCoord.xy/2.)+9.);g+=(vec2(n1,n2)-.5)*.055;g+=(vec2(ns(p/(90.*k)),ns(p/(90.*k)+9.))-.5)*.05;vec3 n=normalize(vec3(-g*1.7,.62));
      float a=max(dot(n,normalize(vec3(-.82,.42,.34))),0.),b=max(dot(n,normalize(vec3(.86,-.3,.3))),0.),t=max(dot(n,normalize(vec3(0.,.2,1.))),0.);vec3 sd=E*(.7+.6*n1);
      vec2 u=p/R;float v=smoothstep(1.25,.3,length((u-.5)*vec2(1.05,.9)));vec3 c=sd*(A*a*a*1.5+B*b*b*1.15+t*.045)*(.4+.75*v);c*=1.-.35*smoothstep(0.,-1.,h);
      vec2 d=(p-L.xy)/L.z;float l=length(d);float sh=length(d-vec2(.75,.42));c*=1.-.72*smoothstep(1.35,.5,sh)*step(1.,l);
      if(l<1.){vec3 m=vec3(d.x,-d.y,sqrt(1.-l*l)),r=reflect(vec3(0,0,-1),m);vec3 q=mix(vec3(.02),vec3(.32),smoothstep(-.3,.9,r.y));q=mix(q,sd*(A+B)*.25,smoothstep(.15,-.25,r.z));q+=A*1.6*smoothstep(.62,.78,dot(r,normalize(vec3(-.75,.55,.35))))+vec3(1.4)*smoothstep(.93,.96,dot(r,normalize(vec3(-.2,.7,.68))))+B*1.*smoothstep(.75,.9,dot(r,normalize(vec3(.8,-.25,.4))));c=mix(c,q,smoothstep(1.,1.-2.5/L.z,l));}
      c=1.-exp(-c*1.6);o=vec4(pow(c,vec3(.8)),1.);}`);if(!s||!st)return;
  const mood=[[1,.52,.2],[.18,.28,.95],[.95,.78,.6]];
  let M,C=[0,1,2].map(i=>[...mood[i]]),u=0,goal=0,pt=null,ball={x:-99,y:-99},wv=null;
  const petal=()=>Math.max(3,Math.min(12,D.left()));
  /* Where the ball is after u rings, in screen points. */
  const at=v=>{const p=K.spot(),R=p.r*.98,n=30,f=v/n,a=v*6.283-1.571,k=petal(),q=Math.min(1,f);
      const w=Math.pow(Math.abs(Math.cos(a*k/2+f*2.2)),.8),r=R*(.05+.95*q)*(1-.26*(1-w)*Math.sin(Math.min(1,q*1.2)*2.2));return[p.x+Math.cos(a)*r,p.y+Math.sin(a)*r]};
  const turns=()=>30;
  const rad=()=>Math.max(1.6,K.spot().r/(30*2.35)),cut=(a,b,r)=>{const f=M.w/K.W;M.to();st.draw({R:[M.w,M.h],a:[a[0]*f,(K.H-a[1])*f],b:[b[0]*f,(K.H-b[1])*f],r:r*f,c:[0,0,0],M:M.t});M.swap()};
  const wash=r=>{const f=M.w/K.W,p=K.spot();M.to();st.draw({R:[M.w,M.h],a:[0,0],b:[0,0],r:4*f,c:[p.x*f,(K.H-p.y)*f,r*f],M:M.t});M.swap()};
  return{size(){M=fbo(gl,K.cv.width,K.cv.height);u=0;pt=null},tab(f){goal=turns();u=0;pt=null;if(!f)wv={r:0}},on(w){if(w==="task"||w==="water"){goal=turns();wv={r:0};u=0;pt=null}},
    frame(t,dt){const m=mood,e=1-Math.exp(-dt*4);C.forEach((c,i)=>c.forEach((v,j)=>c[j]+=(m[i][j]-v)*e));
      if(wv){wv.r+=dt*Math.max(K.W,K.H)*2.6;wash(wv.r);if(wv.r>Math.hypot(K.W,K.H))wv=null}
      else{const g=goal,sp=Math.min(16*dt,Math.max(.0006,(g-u)*dt*2.2+dt*.9)),n=Math.min(56,Math.ceil(sp*72));let left=Math.min(g-u,sp);if(left>0)for(let i=1;i<=n;i++){const v=u+left*i/n,q=at(v);if(pt&&Math.hypot(q[0]-pt[0],q[1]-pt[1])<K.spot().r*.7)cut(pt,q,rad());pt=q}if(left>0)u+=left}
      if(K.ptr.down){cut([K.ptr.px,K.ptr.py],[K.ptr.x,K.ptr.y],9);ball.x+=(K.ptr.x-ball.x)*.5;ball.y+=(K.ptr.y-ball.y)*.5}else if(pt){ball.x=ball.x<-90?pt[0]:ball.x+(pt[0]-ball.x)*Math.min(1,dt*26);ball.y=ball.y<-90?pt[1]:ball.y+(pt[1]-ball.y)*Math.min(1,dt*26)}
      toScreen(gl,K);const br=Math.max(10,Math.min(20,K.spot().r*.075));s.draw({R:[K.cv.width,K.cv.height],S:[M.w,M.h],T:t,k:K.k,M:M.t,A:C[0],B:C[1],E:C[2],L:[ball.x*K.k,ball.y*K.k,br*K.k,0]})}}}});

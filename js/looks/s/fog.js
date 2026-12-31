/* Foggy window: a cold window at night with the city behind it. Everything is written in the fog with a finger, and so can you. */
old("fog",{cap:2.2e6,anywhere:true,start(K){const gl=glOf(K);if(!gl)return;
  const wipe=shader(gl,`uniform vec2 R,a,b;uniform float r,d;uniform sampler2D M;void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),z=gl_FragCoord.xy/R;float m=texture(M,z).r;m=max(0.,m-d);vec2 q=b-a;float h=clamp(dot(p-a,q)/max(dot(q,q),.01),0.,1.);o=vec4(max(m,smoothstep(r,r*.72,length(p-a-q*h))*1.1));}`),
  s=shader(gl,NOISE+`uniform vec2 R;uniform float T,k,H;uniform sampler2D X,M;uniform vec3 A,B;
  vec3 city(vec2 p,float soft){vec3 c=vec3(.012,.016,.034)+vec3(.03,.018,.03)*p.y;for(int l=0;l<3;l++){float s=(l==0?2.6:l==1?4.2:6.6);vec2 q=p*s+float(l)*7.3,id=floor(q);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=id+vec2(x,y);float r=h1(g+float(l)*3.1);if(r<.42)continue;vec2 o_=g+.5+(vec2(h1(g+1.7),h1(g+9.2))-.5)*.8;float d=length(q-o_),rad=.2+.26*h1(g+4.4);vec3 cc=mix(A,B,step(.55,h1(g+6.6)));cc=mix(cc,vec3(1.,.93,.8),step(.86,h1(g+2.2)));float tw=.75+.25*sin(T*(.4+r)+r*40.);float e=mix(smoothstep(rad,rad-.05,d)*(.62+.5*smoothstep(rad*.5,rad,d)),exp(-d*d*4.),soft);c+=cc*e*tw*(.62-.13*float(l))*(soft>.5?.55:1.)*smoothstep(1.25,.15,abs(p.y-.62));}}return c;}
  float drop(vec2 u,float s,out vec2 n){vec2 q=u*s,id=floor(q),f=fract(q)-.5;float r=h1(id);n=vec2(0);if(r<.72)return 0.;vec2 c=(vec2(h1(id+1.),h1(id+5.))-.5)*.55;float z=.1+.2*h1(id+8.);vec2 d=(f-c)*vec2(1.,.86);float l=length(d);n=d/z;return smoothstep(z,z*.82,l);}
  void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),z=p/R,u=p/H;vec4 x=texture(X,z);float m=max(x.a,texture(M,vec2(z.x,1.-z.y)).r);m=smoothstep(.12,.75,m);
    vec2 n;float d=drop(u,26.,n);vec2 n2;float d2=drop(u+3.3,52.,n2);vec2 of=vec2(0);if(d>.01)of=-n*.16;else if(d2>.01){of=-n2*.1;d=d2;n=n2;}
    vec2 st=vec2(u.x*15.,u.y*1.1-T*(.05+.07*h1(vec2(floor(u.x*15.),2.))));float sr=h1(floor(st));if(sr>.86){vec2 f=fract(st)-vec2(.5+.2*sin(u.y*24.),.12);f.y*=13.;float l=length(f*vec2(1.,.8));if(l<.24){of=-f*.5;d=1.;n=f/.24;}float tr=smoothstep(.1,.03,abs(f.x))*step(0.,-f.y)*0.;m=max(m,tr);}
    vec3 sharp=city(u+of,0.),glow=city(u,1.);float g=fb(u*3.+T*.01);vec3 fog=vec3(.2,.235,.285)*(.82+.4*g)+glow*.62;fog*=.93+.14*h1(gl_FragCoord.xy*.7);
    vec3 cl=sharp*mix(.85,.36,smoothstep(.3,.8,x.a))+vec3(.0,.004,.01);float ed=smoothstep(.0,.5,m)*smoothstep(1.,.5,m);vec3 c=mix(fog,cl,m);c+=ed*.06;if(d>.01){vec3 w=city(u*vec2(1.,-1.)+vec2(0.,1.2)+n*.35,.2)*1.15+.03;w+=smoothstep(.45,.1,length(n-vec2(-.35,-.45)))*.35;w*=.7+.4*smoothstep(1.,.3,length(n));c=mix(c,w,d*(1.-m*.75));}
    c=1.-exp(-c*1.55);c+=(h1(gl_FragCoord.xy)-.5)/170.;o=vec4(c,1.);}`);if(!s||!wipe)return;
  const mood=[[1,.5,.12],[.95,.14,.1]];
  let c,x,X,M,A=[...mood[0]],B=[...mood[1]],q=[],re=0;
  const draw=()=>{const r=Math.min(2,K.k);if(!c||c.width!==Math.round(K.W*r))[c,x]=paper2d(Math.round(K.W*r),Math.round(K.H*r));x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,K.W,K.H);x.fillStyle=x.strokeStyle="#fff";
    D.tasks.forEach(t=>{if(!t.done)return;const e=$(`[data-task="${t.id}"] b`,K.app),q=BOX(e),w=x.measureText(K.txt(t.t)).width;x.lineWidth=5;x.beginPath();x.moveTo(q.left-6,q.top+q.height*.55);x.bezierCurveTo(q.left+60,q.top+q.height*.35,q.left+q.width*.4,q.top+q.height*.8,Math.min(q.right,q.left+230),q.top+q.height*.45);x.stroke()});
    const p=K.spot(),l=p.r*.62;x.lineWidth=Math.max(7,p.r*.075);x.lineCap=x.lineJoin="round";x.beginPath();
    {const S=l*.62;x.beginPath();x.arc(p.x,p.y,S,.25,6.45);x.stroke();for(let i=0;i<10;i++){const a=i*.628+.1,u=S*1.3,v=S*(1.55+.12*(i%3));x.beginPath();x.moveTo(p.x+Math.cos(a)*u,p.y+Math.sin(a)*u);x.lineTo(p.x+Math.cos(a)*v,p.y+Math.sin(a)*v);x.stroke()}
      x.beginPath();x.arc(p.x,p.y+S*.05,S*.5,.35,2.8);x.stroke();for(const e of [-1,1]){x.beginPath();x.arc(p.x+e*S*.33,p.y-S*.26,S*.09,0,7);x.fill()}}
    
    
    
    X?up(gl,X,c):X=tex(gl,c)};
  document.fonts.load('40px "Caveat Brush"',"A").catch(()=>{}).then(()=>K.on&&draw());
  const line=(a,b,r,d=0)=>{M.to();wipe.draw({R:[M.w,M.h],a:[a[0]*M.w/K.W,a[1]*M.h/K.H],b:[b[0]*M.w/K.W,b[1]*M.h/K.H],r:r*M.w/K.W,d,M:M.t});M.swap()};
  return{size(){const f=Math.min(1,K.k)*.6;M=fbo(gl,Math.round(K.W*f),Math.round(K.H*f));draw()},tab(){draw();q.push({t:0});re=K.t+1.5},on(w,t){if(["task","tick","water","sets","subject"].includes(w))draw();
      if(w==="task"&&t.done){const e=$(`[data-task="${t.id}"]`,K.app);if(e)q.push({row:BOX(e),t:0})}},
    frame(t,dt){const m=mood,e=1-Math.exp(-dt*4),p=K.ptr;A.forEach((v,i)=>{A[i]+=(m[0][i]-v)*e;B[i]+=(m[1][i]-B[i])*e});line([p.px,p.py],[p.x,p.y],p.down?17:.001,dt*(K.t<re?2.6:.09));
      /* a sleeve wipes the glass when you change tabs or finish something, then it mists over again */
      q=q.filter(w=>{const o=w.t;if(!w.row&&o===0)re=K.t+1.3;w.t=Math.min(1,w.t+dt*(w.row?3.4:2.6));if(w.row){const r=w.row,y=v=>r.top+r.height/2+Math.sin(v*14)*7;line([r.left+r.width*o,y(o)],[r.left+r.width*w.t,y(w.t)],r.height*.42)}else{const h=K.H*1.2,y=v=>-60+v*h,X=v=>v*14%2<1?v*14%1*K.W:(1-v*14%1)*K.W;line([X(o),y(o)],[X(w.t),y(w.t)],52)}return w.t<1});
      toScreen(gl,K);if(X)s.draw({R:[K.cv.width,K.cv.height],T:t,k:K.k,H:Math.max(K.cv.height,K.cv.width*.62),X,M:M.t,A,B})}}}});

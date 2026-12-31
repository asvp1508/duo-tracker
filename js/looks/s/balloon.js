/* Balloon: huge foil balloons for every number. They wobble when poked, and pop and blow up again when the number changes. */
old("balloon",{cap:2.6e6,start(K){const gl=glOf(K);if(!gl)return;
  const s=shader(gl,NOISE+`uniform vec2 R;uniform float T,N;uniform sampler2D X;uniform vec4 Q[5],E[5];uniform vec3 A,B,F[5];
  vec2 at(vec2 u,float g){return texture(X,vec2((clamp(u.x,.004,.996)+g)/N,clamp(u.y,.0,1.))).rg;}
  vec3 room(vec3 r,vec3 c){float y=-r.y;vec3 e=mix(c*.18,c*.95,smoothstep(-.8,.7,y));e+=vec3(1.5)*smoothstep(.62,.7,y)*smoothstep(.98,.9,y)*smoothstep(.75,.55,abs(r.x+.12));
    e+=vec3(.9)*smoothstep(.09,.05,abs(r.x-.62))*smoothstep(.55,.35,abs(y-.05));e+=mix(c,vec3(1.),.35)*.8*smoothstep(-.5,-.62,y)*smoothstep(-.95,-.8,y);e=mix(e,e*.35,smoothstep(.05,.0,abs(y+.06+.05*sin(r.x*5.)))*.8);return e;}
  void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 u=p/R;vec3 c=mix(A,B,clamp(length((u-vec2(.55,.4))*vec2(R.x/R.y,1.))*.95,0.,1.));
    for(int i=0;i<5;i++){vec4 q=Q[i];if(q.z<2.)continue;vec2 d=(p-q.xy-vec2(.1,.16)*q.z)/q.z;if(max(abs(d.x),abs(d.y))>.7)continue;float a=0.;for(int k=0;k<8;k++){float w=float(k)*.785;a+=at(d+.5+vec2(cos(w),sin(w))*.045,E[i].x).x;}c*=1.-.045*a;}
    for(int i=0;i<5;i++){vec4 q=Q[i];if(q.z<2.)continue;float cs=cos(q.w),sn=sin(q.w);vec2 d=mat2(cs,-sn,sn,cs)*(p-q.xy)/q.z;d/=vec2(E[i].z,E[i].w);if(max(abs(d.x),abs(d.y))>.5)continue;vec2 v=d+.5;float g=E[i].x;vec2 m=at(v,g);if(m.y<.01)continue;
      float e=.011,h=E[i].y;vec2 gr=vec2(at(v+vec2(e,0),g).x-at(v-vec2(e,0),g).x,at(v+vec2(0,e),g).x-at(v-vec2(0,e),g).x)/(2.*e);float rim=1.-m.x;
      gr+=(vec2(ns(v*26.+7.*g),ns(v*26.+31.))-.5)*7.*rim*rim*(1.6-h);vec3 n=normalize(vec3(-gr*.17*h,1.));vec3 vw=normalize(vec3(d*.35,-1.)),r=reflect(vw,n);
      vec3 b=room(r,F[i]);float f=pow(1.-max(-dot(vw,n),0.),3.);b=mix(b,mix(F[i],vec3(1.),.6),f*.45);b*=.72+.28*smoothstep(.0,.5,m.x);c=mix(c,b,smoothstep(.25,.75,m.y));}
    c=c*(1.+c*.12)/(1.+c*.28);c+=(h1(gl_FragCoord.xy)-.5)/200.;o=vec4(c,1.);}`);if(!s)return;
  const mood=[[1,.36,.52],[.62,.05,.28]],
    foil=[[1,.3,.55],[.95,.62,.12],[.35,.42,1],[.15,.8,.72],[.86,.86,.95]];
  let X,A=[...mood[0]],B=[...mood[1]],bs=[];document.fonts.load('700 100px Fredoka',"0123").catch(()=>{}).then(()=>{if(K.on){X=balloonAtlas(gl);set(true)}});
  const str=()=>bigText();
  function set(all){const t=[...str()];bs=t.map((g,i)=>{const o=bs[i];if(!all&&o&&o.g===g&&bs.length===t.length)return o;return{g,s:all||!o?0:.25,sq:0,r:(Math.random()-.5)*.6,x:0,y:0,born:K.t+i*.05,px:0,py:0}})}
  return{tab(f){if(X)set(true)},
    on(w,x){if(!X)return;if(["task","tick","water"].includes(w)){const t=[...str()];if(t.join("")!==bs.map(b=>b.g).join("")){const p=K.spot();if(w!=="tick")K.bits(p.x,p.y,["#ff4d8d","#ffd21f","#fff","#5a6bff"]);set(false)}}if(w==="sent"&&bs[1])bs[1].sv=7;if(w==="got"&&bs[0])bs[0].sv=7},
    frame(t,dt){toScreen(gl,K);const m=mood,e=1-Math.exp(-dt*5);A.forEach((v,i)=>{A[i]+=(m[0][i]-v)*e;B[i]+=(m[1][i]-B[i])*e});const p=K.spot(),n=bs.length,Q=new Float32Array(20),E=new Float32Array(20),F=new Float32Array(15);
      const col=n===5,ws=bs.map(b=>b.g===":"?.36:col?.7:.74),tot=ws.reduce((a,b)=>a+b,0),sz=Math.min(p.h*(n===1?1.25:1.1),p.w*1.0/Math.max(.72,tot));let cx=p.x-tot*sz/2;
      bs.forEach((b,i)=>{const hx=cx+ws[i]*sz/2;cx+=ws[i]*sz;if(t<b.born)return;spring(b,"s",1,dt,150,9);const near=K.ptr.down&&Math.hypot(K.ptr.x-hx-b.px,K.ptr.y-p.y-b.py)<sz*.5;if(near&&!b.held){b.held=1;b.sv=-6}if(!K.ptr.down)b.held=0;
        spring(b,"px",b.held?K.ptr.x-hx:Math.sin(t*.9+i*1.7)*sz*.018,dt,b.held?160:60,b.held?14:6);spring(b,"py",b.held?K.ptr.y-p.y:Math.sin(t*1.2+i*2.1)*sz*.032,dt,b.held?160:60,b.held?14:6);spring(b,"r",Math.sin(t*.8+i)*.05+(b.pxv||0)*.0007,dt,50,5);
        const sq=1+Math.max(-.2,Math.min(.2,(b.sv||0)*.03));Q.set([(hx+b.px)*K.k,(p.y+b.py)*K.k,sz*Math.max(.02,b.s)*K.k,b.r],i*4);E.set([BALL_SET.indexOf(b.g),Math.min(1.25,Math.max(.1,b.s)),1/sq,sq],i*4);F.set(foil[i%5],i*3)});
      if(X)s.draw({R:[K.cv.width,K.cv.height],T:t,N:BALL_SET.length,X,Q,E,F,A,B})}}}});

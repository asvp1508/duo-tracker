/* Dive: an endless hypnotic tunnel. The number is cut out of the pattern itself, and every tab is deeper down the hole. */
old("dive",{cap:3e6,start(K){const gl=glOf(K);if(!gl)return;
  const s=shader(gl,`uniform vec2 R,O;uniform float Z,k,T,G,S0;uniform sampler2D X,Y;uniform vec4 P,Q,U;uniform vec3 A,B,C,E;
  float pat(vec2 d,vec4 q,float z){float l=log(max(length(d),1e-4)),a=atan(d.y,d.x);float r=l*q.x-z*q.x+a*q.y/6.2832*2.*3.14159,v=sin(r);if(q.z>.5)v*=sin(a*q.z+l*q.w);float w=min(1.,fwidth(l)*(q.x+q.z+abs(q.y))*1.2);return smoothstep(-w,w,v);}
  void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),d=(p-O)/S0;float r=length(d);d*=1.+U.w*.05*sin(r*9.-T*5.)*exp(-r*1.5);vec2 m=(p-U.xy)/(130.*k);d+=m*exp(-dot(m,m))*U.z;
    /* G runs from 0 to 1 while falling: the old picture rushes past, the new one grows out of the middle */
    float zo=exp(G*4.2),zn=exp((G-1.)*4.2),hole=.055*exp(G*4.6);bool in_=G>0.&&r<hole;vec2 q=in_?d/zn:d/zo;float v=pat(q,in_?Q:P,Z);vec2 tu=(O+q*S0)/R;float t=(tu.x<0.||tu.x>1.||tu.y<0.||tu.y>1.)?0.:(in_?texture(Y,tu).a:texture(X,tu).a);
    vec3 a=in_?C:A,b=in_?E:B;vec3 c=mix(mix(b,a,v),mix(vec3(1.),mix(a,vec3(1.),.62),v),t);float dp=smoothstep(.0,.5,length(q));c*=mix(.12,1.,mix(dp,1.,t*.8));if(G>0.)c*=smoothstep(0.,.045,abs(r-hole)/max(hole,.1))*.6+.4;o=vec4(c,1.);}`);if(!s)return;
  const look={q:[17,1,0,0],a:[1,.27,.16],b:[.05,.0,.05]};
  let X,Y,c,x,z=0,k1={v:0},wv=0,push=0;
  const paint=t=>{const r=K.k;if(!c||c.width!==K.cv.width||c.height!==K.cv.height)[c,x]=paper2d(K.cv.width,K.cv.height);x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,K.W,K.H);const p=K.spot(),s=bigText(),sz=Math.min(p.h*(s.length>2?1.1:1.08),p.w/(s.length*.47+.12));x.font=`${sz}px Anton, Impact, sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(s,p.x,p.y+sz*.04);t.v?up(gl,t.v,c):t.v=tex(gl,c)};const tx={v:null},ty={v:null};
  return{size(){tx.v&&paint(tx)},tab(){paint(tx);if(!ty.v)paint(ty)},
    on(w){if(["task","tick","water"].includes(w))paint(tx);if(["task","water","sets","sent","got"].includes(w)){wv=1.6;k1.v=1.1}},
    frame(t,dt){k1.v*=Math.exp(-dt*3);wv*=Math.exp(-dt*2.2);z+=dt*(.055+k1.v*.5+(D.running?.09:0));push+=((K.ptr.down?.34:0)-push)*Math.min(1,dt*9);const p=K.spot(),a=look,b=look;if(!tx.v)return;
      toScreen(gl,K);s.draw({R:[K.cv.width,K.cv.height],O:[p.x*K.k,p.y*K.k],S0:Math.max(p.r,120)*K.k*1.4,Z:z,k:K.k,T:t,G:0,X:tx.v,Y:ty.v,P:a.q,Q:b.q,U:[K.ptr.x*K.k,K.ptr.y*K.k,push,wv],A:a.a,B:a.b,C:b.a,E:b.b})}}}});

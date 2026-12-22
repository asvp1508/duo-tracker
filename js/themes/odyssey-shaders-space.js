/* Odyssey collection, part 3: deep space (a star's boiling surface, a star nursery, Earth at night from orbit) and an endlessly morphing
   Julia fractal. The wormhole is in wormhole-shader.js. */
Object.assign(GLS,{
solar:{bg:"radial-gradient(circle at 22% 55%,#fff6c8,#ffb43a 22%,#ff5a0a 34%,#7a1400 37%,#2a0500 46%,transparent 60%),#070100",f:`
vec3 fire(float x){return vec3(1.,.2,.02)*smoothstep(0.,.5,x)+vec3(.12,.3,.05)*smoothstep(.35,.95,x)+vec3(.1,.42,.6)*smoothstep(.75,1.3,x);}
vec3 scene(vec2 p,vec2 q){vec2 cen=vec2(-.62*E.x,-.1),d=p-cen;float rad=.6,r=length(d)/rad,a=atan(d.y,d.x)/6.2832;vec3 c=stars(p)*.55*smoothstep(1.05,1.8,r)+vec3(.02,.004,0.);
if(r<1.02){float rr=min(r,.9995);vec3 n=vec3(d/rad*(rr/max(r,.001)),sqrt(1.-rr*rr));n.xz=rot(T*.012)*n.xz;vec3 w=vec3(f3(n*3.+T*.02),f3(n*3.+vec3(9.,4.,1.)-T*.02),f3(n*3.+17.));
float big=f3(n*2.6+w*1.3),mid=f3(n*8.+w*2.6+T*.03),gr=f3(n*34.+w*3.+vec3(0.,T*.12,0.));float fil=pow(1.-abs(mid*2.-1.),5.),lat=abs(n.y);
float spot=smoothstep(.62,.72,f3(n*3.4+31.))*smoothstep(.75,.4,lat),um=smoothstep(.7,.77,f3(n*3.4+31.))*smoothstep(.75,.4,lat);float act=smoothstep(.5,.75,big);
float h=.3+.32*big+.34*(gr-.35)+fil*(.16+.4*act);h*=1.-.5*spot-.35*um;float mu=sqrt(1.-rr*rr);h*=.42+.68*pow(mu,.5);c=mix(fire(h*1.12)*(.5+h),c,smoothstep(.995,1.012,r));}
float o=max(r-1.,0.),on=smoothstep(.99,1.012,r);float f=pf(vec2(a*10.+.6*o,o*3.-T*.05),10.),g=pf(vec2(a*34.+f*3.,o*2.2-T*.09),34.);
c+=on*(vec3(1.,.34,.06)*exp(-o*5.5)*(.18+1.1*f*g*1.7)+vec3(1.,.6,.25)*exp(-o*34.)*.75);
/* Loops of plasma standing on the edge. */
for(int i=0;i<3;i++){float k=float(i),A=.62-k*.62+.05*sin(T*.05+k),R0=.1+.035*sin(k*2.+T*.07);vec2 e=vec2(cos(A),sin(A)),x=rot(A)*vec2(0.);vec2 u=vec2(dot(d,vec2(-e.y,e.x)),dot(d,e)-rad*.985);u.x/=.85;float l=length(u),b=pn(vec2(atan(u.y,u.x)*4.+T*.35,l*46.),64.);
c+=on*fire(.75)*exp(-pow((l-R0)/(.012+.012*b),2.))*(.25+.9*b)*.75+on*vec3(1.,.3,.05)*smoothstep(R0,0.,l)*.07;}
return tone(c*.95);}`},
nursery:{bg:"radial-gradient(50% 40% at 40% 45%,#2a8a9a88,transparent),radial-gradient(40% 35% at 65% 60%,#d0603a77,transparent),radial-gradient(30% 30% at 30% 70%,#b03a9a55,transparent),#04020a",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.01;vec2 x=rot(t*.3)*p*1.35+vec2(.6,.2);vec2 w=vec2(fbm(x+vec2(t,0.)),fbm(x+vec2(5.2,1.3)-t)),v=vec2(fbm(x*1.3+w*2.2+vec2(1.7,9.2)+t*.6),fbm(x*1.3+w*2.2+vec2(8.3,2.8)));
vec2 y=x*1.1+v*1.9;float f=fbm(y),l=clamp((f-fbm(y+vec2(.1,.12)))*4.+.6,.1,1.4),r=pow(1.-abs(fbm(y*2.3+4.)*2.-1.),4.);
/* A hot young cluster lights the gas from inside: gold near it, then pink, then teal further out. */
vec2 h=p-vec2(.16,.05);float hd=length(h+(v-.5)*.35),gas=smoothstep(.2,.7,f);vec3 k=mix(vec3(1.,.62,.3),vec3(.9,.2,.42),smoothstep(.06,.4,hd));k=mix(k,vec3(.06,.42,.6),smoothstep(.32,.8,hd+(w.x-.5)*.5));k=mix(k,vec3(.18,.1,.42),smoothstep(.75,1.25,hd));
vec3 c=vec3(.008,.006,.022)+k*gas*l*(.35+1.35*exp(-hd*2.1))+k*r*gas*.3;float du=smoothstep(.5,.72,fbm(x*2.1+w*2.4+3.));c*=1.-.86*du*smoothstep(.05,.3,hd);
c+=vec3(1.,.82,.6)*(.012/(dot(h,h)+.02))*(.5+gas)+stars(p*1.15)*(1.-.6*du);
vec2 g=p*2.3+.3,id=floor(g),o=fract(g)-.5-(h22(id)-.5)*.5;float s=h21(id+9.),d2=dot(o,o),b=.6+.4*h21(id+2.);float sp=(exp(-abs(o.x)*260.)*exp(-abs(o.y)*16.)+exp(-abs(o.y)*260.)*exp(-abs(o.x)*16.))*.7+.00045/(d2+.00022)+.0018/(d2+.02);
return tone(c*1.1+mix(vec3(.65,.82,1.),vec3(1.,.78,.55),s)*sp*step(.72,s)*b*(.92+.08*sin(T+s*30.)));}`},
earth:{bg:"radial-gradient(130% 70% at 50% 125%,#000 0 74%,#3a8cff 75.5%,#123a8a 77%,transparent 82%),radial-gradient(20% 10% at 74% 47%,#fff3d6,#ffb36b55 40%,transparent),#010208",f:`
vec3 scene(vec2 p,vec2 q){p=rot(.1)*p;vec2 cen=vec2(0.,-1.45);float rad=1.5;vec2 d=p-cen;float r=length(d)/rad;vec3 L=normalize(vec3(.5,.34,-.8));vec3 c=stars(p)*.95;vec2 sd=normalize(L.xy);float sn=max(dot(normalize(d),sd),0.),aa=1.2/(rad*min(R.x,R.y));
/* All ground detail is 3D noise on the ball itself, so nothing pinches at a pole or stretches near the edge. */
if(r<1.+aa){float rr=min(r,.9998);vec3 n=vec3(d/rad,sqrt(1.-rr*rr)),m=n;m.xz=rot(T*.006)*m.xz;m.yz=rot(.5)*m.yz;float el=f3(m*2.3+vec3(3.1,1.7,.4))+.22*(f3(m*9.)-.5),land=smoothstep(.485,.505,el),coast=exp(-abs(el-.5)*34.);
float pop=smoothstep(.5,.8,f3(m*7.+21.)+coast*.12),dn=n3(m*150.),fi=n3(m*330.+9.);float ct=land*pop*(pow(dn,8.)*7.+pow(fi,9.)*9.*pop+.03)+land*pop*pow(1.-abs(n3(m*38.)*2.-1.),16.)*.3;
float cl=smoothstep(.5,.78,f3(m*vec3(4.,6.,4.)+vec3(T*.004,0.,0.)+1.6*f3(m*3.+5.)));float nl=dot(n,L),df=max(nl,0.),nt=smoothstep(.12,-.1,nl);
vec3 g=mix(vec3(.012,.05,.16),mix(vec3(.08,.13,.05),vec3(.3,.24,.13),smoothstep(.5,.62,el)),land);vec3 k=mix(g,vec3(.9),cl*.85)*df*1.7+vec3(1.,.5,.2)*smoothstep(.0,.12,nl)*smoothstep(.3,.1,nl)*.16;
k+=mix(g,vec3(.16,.19,.27),cl*.8)*vec3(.2,.27,.45)*.55*nt+vec3(1.,.62,.24)*ct*nt*(1.-cl*.8)*1.25;k+=vec3(.12,.36,1.)*pow(1.-n.z,3.5)*(.45+sn*1.1)+vec3(.1,.8,.45)*pow(1.-n.z,9.)*.12;c=mix(k,c,smoothstep(1.-aa,1.+aa,r));}
float o=max(r-1.,0.);c+=step(1.,r)*(mix(vec3(.12,.38,1.),vec3(1.,.62,.32),pow(sn,10.))*exp(-o*42.)*(.4+1.3*pow(sn,3.))+vec3(.1,.7,.4)*exp(-pow((o-.022)*150.,2.))*.09);
vec2 s=p-(cen+sd*rad*1.004);float l2=dot(s,s);c+=vec3(1.,.9,.74)*(.0022/(l2+.0003)+.02/(l2*9.+.09)*.35+.00035/(abs(s.y)+.004)*exp(-abs(s.x)*5.))*smoothstep(.975,1.,r);return tone(c);}`},
julia:{bg:"radial-gradient(circle at 50% 50%,#0a0418 0 8%,#ffcf6a 10%,#ff4fa8 16%,#5a2aff 26%,#0d0a2a 40%,#04020c 70%)",f:`
/* Two samples a pixel and colour from how close the point passed to the curve, so fine arms glow instead of sparkling into dots. */
vec3 ju(vec2 z,vec2 k){float n=0.,m=0.,tr=9.,tl=9.,dz=1.;for(int i=0;i<90;i++){dz=2.*sqrt(m+1e-9)*dz;if(i==0)dz=1.;z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+k;m=dot(z,z);tr=min(tr,abs(sqrt(m)-.55));tl=min(tl,abs(z.x*.8+z.y*.6));if(m>400.)break;n+=1.;}
if(n>89.)return vec3(.05,.015,.09)+vec3(1.,.62,.3)*exp(-tr*9.)*.5+vec3(.4,.15,.8)*exp(-tl*14.)*.35;float s=n-log2(log2(m))+3.,ds=sqrt(m)*log(m)/max(dz,1e-6),v=1.-exp(-s*.085);
float u=1.-exp(-s*.034)+.07*sin(s*.55-T*.12);vec3 c=mix(vec3(.02,.012,.07),vec3(.2,.06,.62),smoothstep(.08,.36,u));c=mix(c,vec3(.88,.1,.46),smoothstep(.34,.6,u));c=mix(c,vec3(1.,.56,.18),smoothstep(.58,.8,u));c=mix(c,vec3(1.,.93,.75),smoothstep(.8,.98,u));
return c*.8+vec3(1.,.8,.55)*exp(-ds*160.)*.28*v+vec3(.55,.35,1.)*exp(-tl*7.)*.13+vec3(1.,.5,.35)*exp(-tr*8.)*.1;}
vec3 scene(vec2 p,vec2 q){float a=T*.018+2.5;vec2 k=(.765+.02*sin(T*.021))*vec2(cos(a),sin(a));mat2 o=rot(T*.012);vec2 e=vec2(.25,.12)/min(R.x,R.y);p*=1.35;return tone((ju(o*(p+e),k)+ju(o*(p-e),k))*.5+vec3(.012,.006,.03));}`}
});

/* Elements collection, part 5: fire and gold (lava field, hall of gold). */
Object.assign(GLS,{
magma:{bg:"repeating-radial-gradient(ellipse at 30% 120%,#ff6a1a 0 2px,#1a0a08 5px 40px),radial-gradient(60% 24% at 50% 30%,#ff5a1a88,transparent),linear-gradient(#0a0506,#2a0c08 30%,#120605)",f:`
/* Cooling lava: plates of black crust with the melt showing in the cracks. Colour comes from one heat number, the way hot rock really glows. */
vec3 hot(float h){return vec3(1.5,.0,.0)*smoothstep(.05,.6,h)+vec3(.9,.62,.0)*smoothstep(.38,1.15,h)+vec3(.2,.55,.42)*smoothstep(.95,1.9,h);}
vec4 lava(vec2 x,float ds){float fd=exp(-ds*.13);vec2 w=vec2(vn(x*1.1+3.),vn(x*1.1+17.))-.5;vec3 a=vor(x*.72+w*1.1),b=vor(x*2.3+w*2.2+5.);float n=fbm(x*3.1),lo=vn(x*.33+vec2(0.,T*.02)+3.);float liq=smoothstep(.56,.86,lo);
float c1=a.x+(n-.5)*.2,c2=b.x+(n-.5)*.26;float h=exp(-max(c1,0.)*17.)*1.35+exp(-max(c2,0.)*15.)*(.22+.75*liq)*fd;vec2 f=x+vec2(0.,T*.09);float fl=fbm(f*vec2(1.7,1.)+fbm(f*1.6+T*.03)*1.8);h+=liq*smoothstep(.36,.7,fl)*1.25;h*=.86+.2*sin(T*.5+lo*30.);
float bump=fbm(x*7.+w*3.)*.6+fbm(x*19.)*.4*fd;return vec4(h,bump*smoothstep(0.,.25,c1),liq,min(c1,1.));}
vec3 scene(vec2 p,vec2 q){float hy=p.y-E.y*.38;vec3 c;if(hy>0.){float ax=abs(p.x+.26),v=.075/(ax*ax*3.+ax*.55+.21)-.045+.03*(fbm(vec2(p.x*9.,5.))-.5);v=max(min(v,.215+.012*vn(vec2(p.x*60.,2.))),.0)+.02*fbm(vec2(p.x*7.,1.))+.012;vec2 k=vec2(p.x+.26,hy-.2);float sm=fbm(vec2(k.x*2.3-k.y*1.4-T*.02,k.y*2.6-T*.06)+fbm(k*4.-T*.03)*.9),pl=exp(-pow((k.x-k.y*.75)/(.07+max(k.y,0.)*.55),2.))*step(-.05,k.y);
c=mix(vec3(.2,.045,.022),vec3(.018,.01,.016),smoothstep(0.,.45,hy))+stars(p)*.4*smoothstep(.2,.6,hy)*(1.-pl);c=mix(c,mix(vec3(.05,.028,.03),vec3(1.,.28,.06),exp(-max(k.y,0.)*6.)*.85)*(.3+1.3*sm),clamp(pl*1.2,0.,1.)*smoothstep(.2,.6,sm+.15));c+=vec3(1.,.3,.07)*exp(-length(k*vec2(1.,1.4))*8.)*.7;
if(hy<v){float r=vn(vec2(hy*16.,3.))-.5,st=abs(p.x+.26+r*.09+(.2-hy)*.16),s2=abs(p.x+.26+r*.07-(.2-hy)*.42);c=vec3(.02,.01,.012)+vec3(.12,.035,.02)*fbm(p*22.)*.8+hot(exp(-st*st*22000.)*1.25+exp(-s2*s2*42000.)*.85*step(hy,.19)+exp(-st*24.)*.13);}c=mix(c,vec3(.32,.085,.035),exp(-hy*22.)*.65);}
else{float ds=.62/(.03-hy);vec2 x=vec2(p.x*ds*1.05,ds*1.15+T*.035);vec4 l=lava(x,ds);float e=.03+.008*ds;float bx=lava(x+vec2(e,0.),ds).y-l.y,by=lava(x+vec2(0.,e),ds).y-l.y;float lt=clamp(.45-(bx*.5+by)*.8/e*.18,0.,1.6);
vec3 rk=vec3(.052,.043,.045)*(.35+1.5*l.y)*lt*1.35+vec3(.6,.14,.035)*exp(-l.w*5.5)*.35*(.5+l.y)+vec3(.35,.08,.03)*l.z*.18;c=rk+hot(l.x)*1.15;c=mix(c,vec3(.34,.09,.035),1.-exp(-ds*ds*.0035));}
for(int i=0;i<3;i++){float k=float(i);vec2 g=p*(5.+k*4.)+vec2(sin(T*.4+p.y*4.+k)*.35,-T*(.3+.14*k)),id=floor(g),f=fract(g)-.5-(h22(id+k)-.5)*.7;float h=h21(id+k*7.);c+=vec3(1.,.42,.1)*exp(-dot(f,f)*(1300.-k*350.))*step(.72,h)*(.5+.5*sin(T*(1.2+h)+h*50.))*1.3;}return tone(c);}`},
gilded:{bg:"radial-gradient(circle at 50% 46%,#fff0c0,#e0a03c88 9%,transparent 34%),repeating-linear-gradient(90deg,#8f5f1666 0 12px,transparent 12px 90px),linear-gradient(#1c1005,#0a0602)",f:`
/* A pillared hall of polished gold, walked down very slowly. The floor is a mirror: a ray that meets it bounces once and carries on. */
float bay(float z){return mod(z,2.4)-1.2;}
float M(vec3 p){float ax=abs(p.x),y=p.y,z=bay(p.z),zm=bay(p.z+1.2);vec2 c=vec2(ax-1.25,z);float r=length(c),d=r-.34;/* the carving is worked out only close to it */
if(d<.08){float a=atan(c.y,c.x),sh=smoothstep(-.62,-.5,y)*smoothstep(.42,.3,y);
float pr=.115+.012*sh*cos(a*14.)+.085*smoothstep(-.72,-.9,y)+.05*exp(-pow((y+.62)*13.,2.))+.03*exp(-pow((y+.47)*26.,2.))+.035*exp(-pow((y-.33)*24.,2.))+.13*smoothstep(.36,.62,y)*(1.+.12*cos(a*8.))+.02*exp(-pow((y+.05)*30.,2.));
d=max(r-pr,y-.66)*.62;d=min(d,max(max(abs(c.x),abs(c.y))-.24,abs(y-.68)-.045));d=min(d,max(max(abs(c.x),abs(c.y))-.235,y+.9));}
if(y>.4){vec2 o=vec2(abs(zm)+.32,y-.72);float an=atan(o.y,o.x),op=length(o)-1.27+.055*abs(sin(an*9.));float rim=.022*smoothstep(.13,.09,abs(op-.1))+.03*smoothstep(.06,.03,op);d=min(d,max(max(max(abs(ax-1.25)-.1-rim,-op),.7-y),y-2.04)*.8);}else d=min(d,.72-y);
if(y>1.6){float rb=.07*smoothstep(.17,.12,abs(z))+.03*smoothstep(.06,.03,abs(zm)),th=atan(p.x,y-2.),co=.03*smoothstep(.1,.35,abs(sin(th*8.)))*smoothstep(.1,.3,abs(sin(p.z*7.854)));co*=smoothstep(2.15,2.35,y);d=min(d,max(1.2-rb+co-length(vec2(p.x,y-2.)),1.95-y)*.85);}else d=min(d,2.-y);
if(ax>1.25)d=min(d,2.08-y);if(ax<2.3)d=min(d,2.48-ax);else{vec2 w=vec2(zm,y-.35);float lw=length(w),wa=atan(w.y,w.x);float rl=.03*smoothstep(.62,.58,lw)*(.5+.5*cos(lw*42.))*(.6+.4*cos(wa*12.))+.035*smoothstep(.05,.02,abs(lw-.68));d=min(d,(2.55-ax-rl)*.8);}return d;}
vec3 lp(float i){return vec3(0.,1.12,i*2.4+1.2);}
vec3 scene(vec2 p,vec2 q){float z=T*.05,wt=0.,s=.05,hit=0.,F=1.;vec3 ro=vec3(.16*sin(T*.05),-.12+.05*sin(T*.07),z),d=normalize(vec3(p.x+.05*sin(T*.041),p.y+.1,.95)),o=ro,gl=vec3(0.),d0=d;
for(int i=0;i<92;i++){vec3 x=o+d*s;float m=M(x);if(wt<.5&&d.y<0.){float f=(-1.-x.y)/d.y;if(f<m){vec3 y=x+d*max(f,0.);vec2 g=abs(fract(y.xz*vec2(1.25,.8333)+vec2(.5,0.))-.5);float jo=smoothstep(.008,.0,min(g.x*.8,g.y*1.2));F=(.3+.6*pow(1.+d.y,3.))*(1.-.6*jo);o=y;d=normalize(vec3(d.x,-d.y,d.z)+vec3(vn(y.xz*9.)-.5,0.,vn(y.zx*9.)-.5)*.012);s=.01;wt=1.;continue;}}
if(m<.0008*(s+(o.z-z))){hit=1.;break;}s+=m;if(x.z-z>24.)break;}
vec3 x=o+d*s,fog=vec3(1.25,.72,.28),c=fog;float dz=x.z-z;if(hit>.5){float e=.0012+.0007*dz;vec2 k=vec2(e,-e);vec3 n=normalize(k.xyy*M(x+k.xyy)+k.yyx*M(x+k.yyx)+k.yxy*M(x+k.yxy)+k.xxx*M(x+k.xxx)),r=reflect(d,n);
float oc=clamp(.25+M(x+n*.16)*4.2,.15,1.)*clamp(.5+M(x+n*.5)*1.2,.4,1.),bi=floor(x.z/2.4),df=0.,sp=0.;for(int i=-1;i<=1;i++){vec3 l=lp(bi+float(i))-x;float dl=dot(l,l);l/=sqrt(dl);df+=max(dot(n,l),0.)/(.5+dl);sp+=(pow(max(dot(r,l),0.),36.)*1.5+pow(max(dot(r,l),0.),7.)*.4)/(.45+dl*.5);}
float wl=smoothstep(2.4,2.5,abs(x.x)),up=r.y*.5+.5;vec3 al=mix(vec3(1.,.69,.29),vec3(1.,.8,.45),vn(x.yz*3.));al=mix(al,mix(vec3(.5,.07,.06),al,smoothstep(2.545,2.525,abs(x.x))),wl);
vec3 ev=mix(vec3(.1,.04,.015),vec3(.72,.44,.2),up*up)+vec3(1.,.72,.4)*pow(max(r.z,0.),4.)*.7;c=al*(ev*.62+df*vec3(1.3,1.,.68)*1.15+vec3(.05,.022,.008))*oc+al*sp*vec3(1.,.9,.7)*1.05*oc;c=mix(c,fog,1.-exp(-dz*dz*.0062));}
/* hanging lamps, and the same lamps again in the floor */
for(int i=0;i<8;i++){vec3 L=lp(floor(z/2.4)+float(i)),u=L-o;float t=dot(u,d);if(t<0.||t>s+.1)continue;vec3 w=u-d*t;float dd=dot(w,w),fk=.9+.1*sin(T*(3.+float(i))+float(i)*9.);gl+=vec3(1.,.74,.36)*fk*(.0012/(dd+.0009)*.8+.018/(dd+.06)*.55)*smoothstep(.1,.8,L.z-z)*exp(-(L.z-z)*.04);
}
c+=gl;return tone(c*mix(1.,F,wt)*.92);}`}
});

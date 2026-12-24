/* Elements collection, part 4: water and ice (jellyfish drift, glacier cave). */
Object.assign(GLS,{
jelly:{bg:"radial-gradient(ellipse 12% 14% at 30% 38%,#ff9ad888,#8a5cff44 60%,transparent),radial-gradient(ellipse 9% 11% at 70% 58%,#7ae6ff88,#3a6cff44 60%,transparent),linear-gradient(#0a2a5a,#071437 50%,#030616)",f:`
/* One jellyfish in its own space: the bell (see-through, brightest where you look along its skin), the frilly arms and the long trailing threads.
   The bell squeezes in quick and opens slowly, and the threads follow a moment later. */
vec3 J(vec2 u,float h,vec3 A,vec3 B,float sf){float t=T*(.8+.3*h)+h*20.,pu=sin(t+.5*sin(t)),w=.47*(1.+.09*pu),hh=.43*(1.-.1*pu);vec3 c=vec3(0.);float y=u.y;
if(y<.06){float L=-y,sw=smoothstep(0.,1.6,L);for(int i=0;i<9;i++){float k=float(i)-4.,hk=h21(vec2(k,h*9.)),x=k*.098*(1.+.09*pu)*(1.-.25*sw)+(.03+.13*sw)*sin(L*(2.3+hk)-t*.8+k*.9)+.02*sw*sin(L*9.-t*1.5+hk*9.),ln=1.5+1.3*hk,d=(u.x-x)/(.0055+sf);
c+=mix(B,A,hk)*exp(-d*d)*smoothstep(ln,ln*.25,L)*smoothstep(-.06,.05,L)*.42*(.65+.5*sin(L*26.+hk*30.));}
for(int i=0;i<4;i++){float k=float(i)-1.5,fr=vn(vec2(L*9.-T*.25,k+h*7.)),x=k*.075+(.02+.09*sw)*sin(L*3.-t*.8+k),wd=(.028+.045*fr)*smoothstep(1.35,.1,L)+.001,d=abs(u.x-x)/wd;c+=mix(A,vec3(1.),.25)*smoothstep(1.,.75-sf*8.,d)*(.12+.45*d*d*fr)*smoothstep(1.35,.4,L)*smoothstep(-.05,.1,L);}}
float lo=.075+.018*cos(u.x/w*22.),yy=y>0.?y/hh:y/lo,e=length(vec2(u.x/w,yy)),in1=smoothstep(1.+sf*4.+.012,1.-sf*4.-.012,e);if(e<1.15){float z=sqrt(max(1.-e*e,0.)),lon=atan(u.x/w,z+.12)*1.,rb=pow(.5+.5*cos(lon*15.),8.),sp=n3(vec3(u.x*13.,y*13.,h*9.));
vec3 b=mix(B,A,smoothstep(-.1,.9,yy))*(.1+.75*pow(1.-z,2.2))+A*rb*(.1+.22*(1.-z))*smoothstep(-.2,.35,yy+.2)+A*smoothstep(.62,.8,sp)*.16;b+=mix(A,vec3(1.),.4)*smoothstep(.75,1.,e)*step(yy,0.)*.5;
float an=atan(y-.15,u.x),cl=length(vec2(u.x,(y-.15)*1.5)),go=exp(-pow((cl-.115-.03*cos(an*4.))/.034,2.))*(.6+.8*n3(vec3(u*30.,h*5.)));b+=mix(A,vec3(1.,.85,.7),.5)*(go*.34+exp(-cl*cl*30.)*.5);b+=vec3(1.)*exp(-dot(u-vec2(-.17,.27),u-vec2(-.17,.27))*160.)*.16;c=c*(1.-in1*.35)+b*in1;}
return c+A*exp(-dot(u-vec2(0.,.1),u-vec2(0.,.1))*3.)*.15;}
vec3 scene(vec2 p,vec2 q){vec3 c=mix(vec3(.004,.012,.05),vec3(.018,.12,.27),smoothstep(-.6,.75,p.y/(E.y*2.)));vec2 s=p-vec2(.15,E.y+.35);float a=atan(s.x,-s.y);c+=vec3(.08,.32,.5)*(vn(vec2(a*10.,T*.08))*.6+vn(vec2(a*25.,4.-T*.1))*.4)*exp(-length(s)*1.7)*1.1;
for(int i=0;i<3;i++){float k=float(i);vec2 g=p*(7.+k*6.)+vec2(T*.03,-T*.04*(1.+k))+k*5.,id=floor(g),f=fract(g)-.5-(h22(id)-.5)*.7;c+=vec3(.4,.75,1.)*exp(-dot(f,f)*(3400.-k*1300.))*step(.6,h21(id+k))*(.06+.5*pow(h21(id+k*9.+4.),4.));}
for(int i=0;i<7;i++){float k=float(i),n=k/6.,h=h21(vec2(k,5.)),sc=min(1.,E.x*1.7)*mix(.1,.52,n*n),H=2.*E.y+sc*5.;vec2 C=vec2((fract(k*.618+.13)-.5)*2.*E.x*1.02+.06*sin(T*.11+k*2.),mod(k*.41*H+h+T*(.006+.012*n),H)-E.y-sc*.8);vec2 u=rot(.22*sin(T*.09+k*1.9))*(p-C)/sc;
if(abs(u.x)<1.5&&u.y<1.1&&u.y>-3.){vec3 A=mix(vec3(1.,.36,.72),vec3(.25,.78,1.),step(.5,fract(k*.5+.1))),B=mix(vec3(.45,.2,1.),vec3(.12,.3,1.),h);A=mix(A,vec3(1.,.62,.3),step(5.5,k)*.6);float ed=smoothstep(1.5,.9,abs(u.x))*smoothstep(1.1,.7,u.y)*smoothstep(-3.,-2.5,u.y);c+=J(u,h,A,B,.0012/sc+(1.-n)*.008)*ed*mix(.4,1.05,n);}}
return tone(c*1.15);}`},
glacier:{bg:"radial-gradient(ellipse 16% 18% at 52% 48%,#f2fdff,#9fe6ff88 50%,transparent),repeating-radial-gradient(ellipse at 52% 48%,#3aa6d833 0 18px,#0b3a6a55 18px 44px),#04182e",f:`
/* Walking through a cave of blue ice. The walls are scooped into smooth hollows, and light soaks through where the ice is thin. */
vec2 C(float z){return vec2(.55*sin(z*.21)+.25*sin(z*.47),.22*sin(z*.31+1.));}
float sc(vec3 x){return abs(n3(x*vec3(1.15,1.35,.8))*2.-1.)*.62+abs(n3(x*vec3(2.5,2.9,1.7)+7.)*2.-1.)*.27;}
float M(vec3 x){vec2 a=x.xy-C(x.z);float b=1.62-length(a*vec2(.92,1.12));return b>.85?b-.3:b-.62*(1.-sc(x))+.12;}
vec3 ice(vec3 x,vec3 n,vec3 d,float far){float t=sc(x),v=f3(x*vec3(2.6,2.6,1.1)+3.),thin=smoothstep(.35,.9,n3(x*.55+20.)),ln=pow(1.-abs(n3(x*vec3(3.,7.,1.2)+v*2.)*2.-1.),9.);float ex=exp(-(far-0.)*.17),fw=max(dot(n,normalize(vec3(.1,.35,1.))),0.);
vec3 c=mix(vec3(.004,.045,.15),vec3(.05,.42,.68),t*.75+.25*v)*(.35+1.3*ex)+vec3(.35,.85,1.)*pow(t,2.2)*(thin*.55*(.4+.6*max(-n.y,0.))+ex*.6)+vec3(.55,.9,1.)*ln*.13*(.4+ex);
c+=vec3(.6,.93,1.)*fw*ex*1.05;vec3 r=reflect(d,n);float g=max(dot(r,normalize(vec3(.05,.12,1.))),0.);return c+vec3(.9,.98,1.)*(pow(g,40.)*1.1+pow(g,6.)*.22)*(.3+ex)+vec3(.3,.75,1.)*pow(1.-max(dot(n,-d),0.),4.)*.3;}
vec3 scene(vec2 p,vec2 q){float z=T*.13;vec3 ro=vec3(C(z)+vec2(0.,-.05),z);vec2 la=(C(z+5.)-C(z))/5.;vec3 d=normalize(vec3(p.x+la.x,p.y+la.y,.92));float s=.05,wt=0.,end=1.,w0=1.,wx=0.;vec3 o=ro;
for(int i=0;i<72;i++){vec3 x=o+d*s;float m=M(x);if(wt<.5&&d.y<0.){float f=(-.8+C(z).y-x.y)/d.y;if(f<m*.55&&f>=-.02){vec3 y=x+d*max(f,0.);vec2 e=y.xz*vec2(7.,3.5);vec2 rp=(vec2(vn(e+T*.35),vn(e.yx*1.1-T*.3))-.5)*.05;w0=.12+.88*pow(1.-max(-d.y,0.),4.);wx=y.z-z;o=y;d=normalize(vec3(d.x+rp.x,-d.y,d.z+rp.y));s=.04;wt=1.;continue;}}
if(m<.0015*(s+wx)){end=0.;break;}if(x.z-z>15.)break;s+=m*.55;}
vec3 x=o+d*s,sky=vec3(.82,.95,1.)*1.7,c;if(end<.5){float e=.004+.0012*s;vec2 k=vec2(e,-e);vec3 n=normalize(k.xyy*M(x+k.xyy)+k.yyx*M(x+k.yyx)+k.yxy*M(x+k.yxy)+k.xxx*M(x+k.xxx));float dz=x.z-z;c=ice(x,n,d,max(15.-dz,0.));c=mix(c,sky*vec3(.62,.88,1.),smoothstep(4.,15.,dz)*.85);}else c=sky;
if(wt>.5)c=mix(vec3(.006,.09,.16)+vec3(.05,.3,.4)*exp(-(15.-wx)*.2),c,w0*.85+.1);return tone(c*.78);}`}
});

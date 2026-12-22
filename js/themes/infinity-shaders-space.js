/* Infinity collection, part 2: a black hole, a spiral galaxy, a ringed planet, light speed and a moonlit sea. */
Object.assign(GLS,{
horizon:{bg:"radial-gradient(circle at 50% 50%,#000 0 14%,#ffb36b 15%,#ff7a2a55 19%,transparent 30%),radial-gradient(60% 12% at 50% 50%,#ff9b3d88,transparent),#050302",f:`
/* Light is really bent here: each pixel's ray is stepped past the hole, curving as it goes, so the far side of the disk shows above and
   below the shadow by itself. The swirl is two copies, each reset and cross-faded, so the spin never winds into fine rings. */
vec4 disk(vec3 x,vec3 v){float r=length(x.xz);if(r<2.5||r>9.5)return vec4(0.);float a=atan(x.z,x.x)/6.2832,w=5.2/pow(r,1.5),ph=T*.11,f1=fract(ph),f2=fract(ph+.5);
float A=pf(vec2((a+w*f1)*9.,r*1.9),9.),B=pf(vec2((a+w*f2+.37)*9.,r*1.9+20.),9.),tx=mix(A,B,abs(f1*2.-1.)),fine=pn(vec2(1.,r*9.),4.);tx=smoothstep(.18,.85,tx*.85+fine*.2);
float e=smoothstep(2.5,3.1,r)*smoothstep(9.5,5.,r),hot=pow(3./r,1.6);vec3 dir=normalize(vec3(-x.z,0.,x.x));float dp=pow(1./(1.+.5*dot(dir,v)/sqrt(r*.4)),3.);
vec3 c=mix(vec3(1.,.27,.05),vec3(1.,.84,.6),clamp(hot*.9*dp*.7,0.,1.))*hot*dp*(.12+1.5*tx*tx)*1.9;return vec4(c*e,e*(.3+.65*tx));}
vec3 scene(vec2 p,vec2 q){p=rot(-.13)*p;vec3 x=vec3(0.,1.75,-15.),v=normalize(vec3(p.x,p.y-.115,1.));vec3 c=vec3(0.);float al=1.,h2=dot(cross(x,v),cross(x,v)),r=15.,near=9.,in0=0.;
for(int i=0;i<80;i++){r=length(x);near=min(near,r);if(r<1.){in0=1.;break;}if(r>16.&&dot(x,v)>0.)break;float dt=clamp((r-.8)*.17,.03,1.4);vec3 y=x;v+=-1.5*h2*x/pow(r,5.)*dt;x+=v*dt;
if(y.y*x.y<0.){vec4 d=disk(mix(y,x,y.y/(y.y-x.y)),normalize(v));c+=d.rgb*al;al*=1.-d.a;}}
if(in0<.5){vec3 d=normalize(v);c+=al*(stars(vec2(atan(d.x,d.z),d.y)*1.1)*1.1+vec3(.05,.025,.07)*fbm(d.xy*3.+5.));c+=al*vec3(1.,.72,.42)*exp(-abs(near-1.5)*9.)*.55;}
return tone(c+vec3(1.,.4,.12)*.03*al*(1.-in0)/(.12+dot(p,p)*3.));}`},
galaxy:{bg:"radial-gradient(ellipse 18% 10% at 50% 50%,#fff1d6,#ffcf9a88 40%,transparent),conic-gradient(from 30deg at 50% 50%,#7aa0ff44,transparent 25%,#ff8fc844 50%,transparent 75%,#7aa0ff44),#04030b",f:`
/* Everything is laid out on spiral coordinates and turns as one piece, so the arms never wind up or smear. */
vec3 scene(vec2 p,vec2 q){vec3 c=stars(p*1.3)*.75+vec3(.03,.02,.07)*fbm(p*2.+9.);vec2 g=rot(-.45)*p;g.y/=.5;g=rot(-T*.02)*g;float r=length(g)+.001,l=log(r),a=atan(g.y,g.x)/6.2832,s=a-l*.36;
float w=pf(vec2(s*6.,l*2.),6.),f=pf(vec2(s*10.+w*1.5,l*5.),10.),fi=pf(vec2(s*26.+f*2.,l*11.),26.);float ph=s*2.+w*.22,arm=pow(.5+.5*cos(6.2832*ph),2.2),ln=pow(.5+.5*cos(6.2832*(ph+.17)),5.);
float fall=exp(-r*1.75)*smoothstep(1.9,.9,r);vec3 old=vec3(1.,.76,.52),yng=mix(vec3(.32,.5,1.),vec3(.62,.72,1.),f);c+=yng*arm*(.06+2.6*f*f*fi)*fall*1.6+old*fall*(.05+.22*f*f);
c*=1.-.8*smoothstep(.38,.7,fi*.6+f*.55)*ln*smoothstep(.06,.22,r)*smoothstep(1.5,.6,r);
vec2 k=g*20.,id=floor(k),o=fract(k)-.5-(h22(id)-.5)*.6;float h=h21(id+4.),sz=exp(-dot(o,o)*60.);c+=vec3(1.,.28,.46)*exp(-dot(o,o)*22.)*step(.86,h)*arm*f*fall*2.6;
c+=vec3(.75,.86,1.)*sz*step(.55,h)*(arm+.1)*fall*(h-.5)*2.2;k=g*52.;id=floor(k);o=fract(k)-.5-(h22(id)-.5)*.6;c+=vec3(1.,.95,.9)*exp(-dot(o,o)*34.)*step(.6,h21(id))*(.25+arm)*fall*.6;
c+=vec3(1.,.8,.56)*(exp(-r*11.)*1.7+exp(-r*4.6)*.36);return tone(c*.92);}`},
planet:{bg:"radial-gradient(ellipse 70% 14% at 32% 78%,transparent 62%,#f2b87288 63% 68%,transparent 70%),radial-gradient(circle at 32% 85%,#c98a50 0 30%,#7fb2ff55 31%,transparent 36%),#030308",f:`
float ringT(float r){float b=smoothstep(1.24,1.3,r)*smoothstep(2.32,2.24,r);float d=.35+.45*vn(vec2(r*13.,1.))+.35*vn(vec2(r*41.,4.))+.15*vn(vec2(r*95.,8.));
d*=mix(.35,1.,smoothstep(1.42,1.52,r));d*=1.-.93*smoothstep(.035,.02,abs(r-1.97));d*=1.-.6*smoothstep(.012,.005,abs(r-2.17));return clamp(b*d,0.,1.);}
vec3 scene(vec2 p,vec2 q){vec3 c=stars(p)*.85+vec3(.035,.018,.07)*fbm(p*2.2+20.);vec2 C=vec2(-E.x*.3,-E.y*.5);float rad=max(E.x,E.y)*.72;mat2 R3=rot(.32);vec2 l=R3*((p-C)/rad);float r2=dot(l,l),r=sqrt(r2);
/* N is the planet's axis: the cloud bands, the rings and the ring's shadow on the clouds all come from it. */
vec3 N=vec3(0.,.975,.22),S=normalize(vec3(R3*vec2(.78,.42),.42));float aa=2.5/(rad*min(R.x,R.y));
if(r<1.+aa){vec3 n=vec3(l,sqrt(max(1.-r2,0.)));float la=dot(n,N);vec3 u=n-N*la;float sp=T*.01;vec3 X=vec3(1.,0.,0.),Z=cross(X,N);vec2 eq=rot(sp)*vec2(dot(u,X),dot(u,Z));vec3 y=vec3(eq.x,la,eq.y);
float w1=f3(y*vec3(3.,9.,3.)),w2=f3(y*vec3(7.,26.,7.)+w1*2.5+vec3(T*.01,0.,0.)),lt=la*9.+(w1-.5)*.85+(w2-.5)*.38;
float b=vn(vec2(lt,3.))*.65+vn(vec2(lt*2.7,9.))*.35;vec3 pc=mix(vec3(.5,.27,.14),vec3(.97,.83,.62),smoothstep(.18,.8,b));pc=mix(pc,vec3(.72,.42,.24),smoothstep(.55,.85,vn(vec2(lt*1.6,21.)))*.6);
pc*=.84+.32*w2;pc=mix(pc,vec3(.45,.4,.42),smoothstep(.55,1.,abs(la))*.55);vec2 so=vec2((eq.x-.25)*1.7,(la+.33)*4.2);pc=mix(pc,vec3(.78,.32,.18),smoothstep(.62,.3,length(so)+.25*(w2-.5))*step(0.,eq.y)*.75);
float d=dot(n,S),df=smoothstep(-.06,.95,d),tt=-la/dot(S,N);float sh=tt>0.?ringT(length(n+S*tt)):0.;vec3 k=pc*(df*1.25*(1.-.75*sh)+.006)+vec3(.45,.55,.9)*pow(1.-n.z,3.)*.5*max(d+.1,0.);
c=mix(k,c,smoothstep(1.-aa,1.+aa,r));}
c+=vec3(.35,.55,1.)*exp(-max(r-1.,0.)*26.)*step(1.,r)*.4*max(dot(l/r,S.xy)+.15,0.);
vec3 P=vec3(l.x,l.y,-l.y/.22*.975);float rr=length(P),rt=ringT(rr),bk=dot(P,S),ps=bk<0.?smoothstep(.97,1.03,length(P-bk*S)):1.;
vec3 rc=mix(vec3(.55,.43,.33),vec3(1.,.92,.78),vn(vec2(rr*17.,3.)))*(.04+.96*ps);return mix(c,rc,rt*.92*(1.-step(r2,1.)*step(0.,l.y)));}`},
warp:{bg:"repeating-conic-gradient(from 0deg at 50% 50%,#8fa8ff33 0 2deg,transparent 2deg 9deg),radial-gradient(circle,#c7d2ff 0 3%,#4a4fd855 10%,transparent 45%),#03030c",f:`
/* Streaks have a width in pixels, not in degrees, so they stay needle-thin from the centre to the edge, bright at the head with a long tail. */
vec3 lane(float a,float r,float n,float sp,float k){float u=a*n,id=floor(u),h=h21(vec2(id,k)),h2=h21(vec2(id,k+7.)),z=.32/r*(.5+h)+T*sp*(.7+.6*h),c=floor(z*.33+h2*9.),f=fract(z*.33+h2*9.);float hc=h21(vec2(id+c*3.7,k+c));
float x=abs(fract(u)-.3-.4*hc)/n*6.2832*r,w=.0011+.0034*r,s=smoothstep(0.,.03,f)*pow(max(1.-f*(1.6+hc),0.),2.);vec3 col=mix(vec3(.42,.62,1.),mix(vec3(.72,.5,1.),vec3(1.),hc),h2);
return (col*exp(-x*x/(w*w))+vec3(.75,.85,1.)*exp(-x*x/(w*w)*6.)*.8)*s*step(.45,hc)*smoothstep(.02,.3,r);}
vec3 scene(vec2 p,vec2 q){p-=.03*vec2(sin(T*.17),cos(T*.13));float r=max(length(p),.002),a=atan(p.y,p.x)/6.2832+.5,l=-log(r);
vec3 c=lane(a,r,70.,1.,1.)*1.5+lane(a,r,120.,.75,2.)*1.1+lane(a,r,190.,.55,3.)*.8;float f=pf(vec2(a*6.,l*.9+T*.16),6.),g=pf(vec2(a*14.+f*2.,l*1.3+T*.3),14.);
c+=mix(vec3(.05,.09,.42),vec3(.3,.08,.46),f)*g*g*1.1*smoothstep(.02,.6,r);c+=vec3(.5,.68,1.)*(.0035/(r*r+.0035)+.02/(r+.05))*.75+vec3(1.)*exp(-r*r*2600.);return tone(c+vec3(.006,.008,.03));}`},
sea:{bg:"radial-gradient(circle at 50% 22%,#e6eeff 0 3%,#cfe0ff55 4%,transparent 18%),linear-gradient(transparent 52%,#cfe0ff44 52.5%,transparent 70%),linear-gradient(#030814,#0a1426 50%,#02060f 52%,#050d1c)",f:`
float W(vec2 x,float t){return .35*sin(dot(x,vec2(.8,.6))*1.1+t*1.3)+.25*sin(dot(x,vec2(-.7,.7))*1.7+t*1.7)+.12*sin(dot(x,vec2(.2,-1.))*3.1+t*2.3)+.06*sin(dot(x,vec2(.9,-.4))*5.3+t*2.9)+.22*fbm(x*1.4+vec2(t*.3,t*.2));}
vec3 sky(vec3 d){vec3 md=normalize(vec3(0,.22,1));float h=max(d.y,0.),m=max(dot(d,md),0.);
vec3 c=mix(vec3(.05,.08,.16),vec3(.006,.01,.03),pow(h,.45));c+=stars(d.xy/(d.z+.3)*1.3)*smoothstep(.02,.15,d.y)*.8;
float cl=fbm(d.xz/(d.y+.12)*1.5+vec2(T*.01,0.));c=mix(c,vec3(.09,.11,.18)+vec3(.35,.38,.45)*pow(m,8.),smoothstep(.45,.85,cl)*smoothstep(.0,.2,d.y)*.7);
vec2 mp=(d.xy/d.z-md.xy/md.z)*38.;c+=vec3(.95,.95,1.)*smoothstep(.99955,.9997,m)*(1.05-.55*smoothstep(.42,.7,fbm(mp*1.3+4.))-.25*dot(mp,mp))+vec3(.3,.38,.6)*pow(m,260.)*.7+vec3(.12,.17,.3)*pow(m,10.)*.35;return c;}
vec3 scene(vec2 p,vec2 q){float t=T*.7;vec3 rd=normalize(vec3(p.x,p.y-.06,1.3));vec3 md=normalize(vec3(0,.22,1));if(rd.y>=-.002)return sky(rd);
float dist=-1.4/rd.y;vec2 x=rd.xz*dist;float e=.03,h0=W(x,t),hx=W(x+vec2(e,0),t),hz=W(x+vec2(0,e),t),k=.4/(1.+dist*.06);
vec3 n=normalize(vec3(-(hx-h0)/e*k,1.,-(hz-h0)/e*k));vec3 rf=reflect(rd,n);rf.y=abs(rf.y);float fr=.03+.97*pow(1.-max(dot(-rd,n),0.),5.);
vec3 c=mix(vec3(.004,.014,.035),sky(rf),fr);float g=max(dot(rf,md),0.);c+=vec3(.9,.93,1.)*pow(g,700.)*2.5+vec3(.25,.3,.45)*pow(g,50.)*.3;
return mix(c,vec3(.04,.065,.13),1.-exp(-dist*.02));}`}
});

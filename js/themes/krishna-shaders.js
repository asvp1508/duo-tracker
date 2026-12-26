/* Krishna collection, part 1: a peacock feather's eye up close, and his yellow silk. */
Object.assign(GLS,{
peacockeye:{bg:"radial-gradient(ellipse 13% 17% at 52% 46%,#1a1470 0 60%,#0a8fa0 75% 100%,transparent),radial-gradient(ellipse 30% 40% at 52% 48%,#8a4a14 50%,#5f7a1c 70%,#0d3a22 85%,transparent),#020605",f:GLN+`
/* Barbs leave the shaft and sweep upward along parabolas: ta says which barb, si how far along it. */
vec3 eye(float d,float pu){vec3 c=mix(vec3(.075,.07,.022),vec3(.02,.12,.05),smoothstep(.85,.5,d));c=mix(c,vec3(.07,.3,.08),smoothstep(.49,.41,d));c=mix(c,vec3(.3,.3,.05),smoothstep(.4,.375,d));c=mix(c,vec3(.1,.13,.05),smoothstep(.368,.35,d));
c=mix(c,vec3(.46,.17,.035),smoothstep(.35,.29,d));c=mix(c,vec3(.3,.23,.06),smoothstep(.24,.215,d));c=mix(c,vec3(.02,.42,.4),smoothstep(.212,.195,d));c=mix(c,vec3(.0,.34,.62),smoothstep(.18,.14,d));return mix(c,vec3(.022,.012,.13),smoothstep(.122,.1,pu));}
vec3 scene(vec2 p,vec2 q){p=rot(.2)*(p-vec2(.04,.03))/1.12;float px=1./(min(R.x,R.y)*1.12);vec2 o=p-vec2(0.,-.085);float r0=length(o);
o+=vec2(gn(p*2.6+3.),gn(p*2.6+9.))*.09*smoothstep(.2,.9,r0);o.y-=.42*abs(o.x);float r=length(o)+1e-5,ta=sqrt(max(r-o.y,0.))*(o.x<0.?-1.:1.),si=sqrt(max(r+o.y,0.));
float out1=smoothstep(.36,.62,length(p*vec2(1.12,1.)));ta+=gn(vec2(ta*9.,si*2.))*.016*out1;
float N=118.,k=ta*N,id=floor(k),u=fract(k)-.5,h=h21(vec2(id,3.)),h2=h21(vec2(id,8.)),bw=N*px/sqrt(2.*r);
/* rings, their edges ragged by a different amount on every barb */
float j=(h-.5)*.016;float d=length(p*vec2(1.14,p.y>0.?.98:.94))+j,pu=length((p-vec2(0.,.005))*vec2(.86,1.06))+.1*exp(-p.x*p.x*520.)*smoothstep(.045,-.07,p.y)+j*.6;
float t=T*.16;vec3 L=normalize(vec3(.75*cos(t),.55+.35*sin(t*.8),.75)-vec3(p,0.)*.8),H=normalize(L+vec3(0.,0.,1.));
vec3 tg=normalize(vec3(ta,si+.42*abs(ta),.12+.5*(h-.5)+.35*gn(vec2(id*.37,si*7.))));float dt=dot(tg,H),sp=pow(clamp(1.-dt*dt,.02,1.),7.),sh=smoothstep(.1,.95,sp);
vec3 c=eye(d+.012*(sh-.5),pu);
/* structural colour: bluer away from the light, greener and brighter into it */
c=mix(c*vec3(.55,.75,1.5),c*vec3(1.15,1.12,.8),sh);
float gap=mix(.5,.5-.34*smoothstep(0.,1.,out1)*(.4+h2),smoothstep(.0,.5,out1)),aa=clamp(bw,.02,.6);float cov=smoothstep(gap+aa*.5,gap-aa*.5,abs(u));
float rd=sqrt(max(1.-u*u*3.4,0.));rd=mix(rd,.8,smoothstep(.25,.8,bw));
/* barbules: the tiny side hairs, slanting off every barb */
float bf=N*2.4,bl=.5+.5*sin(si*bf*3.1+abs(u)*9.+h*6.);bl=mix(bl,.5,smoothstep(.15,.6,bf*.5*px/sqrt(2.*r)));
float lit=(.2+1.5*sp)*(.55+.45*rd)*(.62+.76*bl)*(.7+.6*h2)*(.75+.6*gf(p*5.+h));
c*=lit*1.55;c=mix(vec3(dot(c,vec3(.33))),c,.86);c+=vec3(.75,.95,.8)*pow(max(sp,.02),5.)*.11*rd*(.4+bl)*(.5+h);c*=cov;c*=mix(1.,.3+.5*smoothstep(1.,.4,r0),out1);
/* second, darker layer of barbs behind the open ones */
float k2=(ta+.02*gn(p*4.))*63.,u2=fract(k2)-.5;c+=(1.-cov)*vec3(.012,.045,.028)*smoothstep(.34,.1,abs(u2))*(.3+sp)*out1;
/* the shaft */
float sy=-(p.y+.085),wd=.0035+.011*smoothstep(0.,.9,sy);if(sy>0.){float x=p.x/wd,m=smoothstep(1.+px/wd,1.-px/wd,abs(x));c*=1.-.6*smoothstep(3.,.8,abs(x));x=clamp(x,-1.,1.);vec3 n=vec3(x,0.,sqrt(1.-x*x));c=mix(c,vec3(.62,.5,.32)*(.12+.75*max(dot(n,L),0.))+vec3(1.,.9,.7)*pow(max(dot(n,H),0.),30.)*.35,m*smoothstep(0.,.05,sy));}
return tone(c*1.18*mix(1.,.55,smoothstep(.76,1.,q.y)));}`},
pitambara:{bg:"linear-gradient(115deg,#3a1c03,#c98a14 22%,#5a3006 36%,#e0a62a 52%,#4a2604 68%,#b87a12 84%,#2a1402)",f:GLN+`
/* Heavy silk: round folds with tight valleys that split and join, hung from the top and drifting a little. */
float sa(float x){x=sin(x);return sqrt(x*x+.006);}
float H(vec2 p){float t=T*.028;vec2 u=rot(.52)*p;vec2 w=vec2(gn(vec2(u.x*1.1,u.y*.55)+vec2(2.,t)),gn(vec2(u.x*1.3+7.,u.y*.8-t*.7)));float a=u.x*5.2+w.x*5.4+.5*u.y;
float h=sa(a)*(.62+.5*w.y);h+=.34*sa(a*1.73+w.y*4.+1.+u.y*1.1)*smoothstep(-.35,.45,w.y);h+=.1*gn(vec2(u.x*7.+w.x*6.,u.y*1.7)+t);h+=.05*sa(a*3.1+w.x*9.+u.y*2.)*smoothstep(.0,.4,w.x);return h*.15;}
vec3 scene(vec2 p,vec2 q){float e=.0028,h=H(p);vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e;float t=T*.09;vec3 L=normalize(vec3(-.72+.25*sin(t),.62,.62));
/* folds shade each other */
float sh=0.,ao=0.;for(int i=1;i<8;i++){float s=float(i)*.021;sh=max(sh,(H(p+L.xy*s)-h-L.z/length(L.xy)*s*.72)/s);}sh=1.-smoothstep(0.,.55,sh);
for(int i=0;i<6;i++){float a=float(i)*1.047;ao+=max(H(p+.05*vec2(cos(a),sin(a)))-h,0.);}ao=exp(-ao*9.);
vec2 cl=rot(.52)*p+g*.02;float sl=gn(vec2(cl.x*16.,cl.y*210.))+.6*gn(vec2(cl.x*260.,cl.y*9.));
vec3 n=normalize(vec3(-g*1.15+vec2(sl*.022,0.),1.)),V=normalize(vec3(-p*.3,1.)),Hh=normalize(L+V);float df=max(dot(n,L),0.),nh=max(dot(n,Hh),0.);
/* satin: a broad sheen across the threads, a tighter one along them */
vec3 T1=normalize(cross(n,vec3(rot(-.52)*vec2(1.,0.),0.)));float th=dot(T1,Hh),an=pow(max(1.-th*th,0.),26.);float fz=pow(1.-max(dot(n,V),0.),2.5);
vec3 base=mix(vec3(.5,.18,.008),vec3(.95,.56,.05),smoothstep(-.05,.75,df*sh));vec3 c=base*(.055+1.5*df*sh*df)*mix(vec3(1.,.55,.3),vec3(1.),ao)*(.35+.65*ao);
c+=vec3(1.,.74,.3)*(an*.3*df+pow(nh,18.)*.5+pow(nh,90.)*1.3)*(.25+.75*sh)*(1.+sl*.45);c+=vec3(1.,.5,.12)*fz*.16*ao;return tone(c*.9*mix(1.,.45,smoothstep(.72,1.,q.y)));}`}
});

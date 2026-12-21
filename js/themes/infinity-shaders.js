const GLS={
silk:{bg:"radial-gradient(70% 60% at 30% 30%,#5e1a38,transparent),radial-gradient(60% 50% at 80% 80%,#a3164a66,transparent),#0d0207",f:`
float sh(vec2 p,float t){p+=.35*vec2(sin(p.y*1.2+t),sin(p.x*1.0-t*.8));return .6*sin(p.x*1.7+p.y*.6+1.3*sin(p.y*1.4+t*.7))+.4*sin(p.y*2.6-p.x*.7+1.1*sin(p.x*1.8-t*.9))+.15*sin(p.x*4.1+p.y*3.3+t*.5);}
vec3 scene(vec2 p,vec2 q){float t=T*.22;p=rot(.35)*p*3.;float e=.004,h=sh(p,t);
vec2 g=vec2(sh(p+vec2(e,0),t)-h,sh(p+vec2(0,e),t)-h)/e;vec3 n=normalize(vec3(-g*.22,1.));
vec3 L=normalize(vec3(-.25,.35,.9)),H=normalize(L+vec3(0,0,1));float d=max(dot(n,L),0.),s=pow(max(dot(n,H),0.),48.),f=pow(1.-n.z,1.2);
vec3 c=mix(vec3(.03,.002,.014),vec3(.5,.06,.2),pow(d,7.));c+=vec3(.5,.12,.26)*f*.5;c+=vec3(1.,.72,.8)*s*.55;return c*(.6+.4*smoothstep(-1.,1.2,h));}`},
horizon:{bg:"radial-gradient(circle at 50% 50%,#000 0 14%,#ffb36b 15%,#ff7a2a55 19%,transparent 30%),radial-gradient(60% 12% at 50% 50%,#ff9b3d88,transparent),#050302",f:`
vec3 scene(vec2 p,vec2 q){p=rot(-.16)*p*1.15;float t=T*.5,rs=.16,r=length(p);
vec2 sp=p-normalize(p)*rs*rs*1.6/max(r,.06);vec3 c=stars(sp)*.9+vec3(.07,.03,.08)*fbm(sp*3.+5.)*smoothstep(.2,.8,r);
vec2 d=vec2(p.x,p.y/.24);float rd=length(d),w=.7/(rd*rd+.12),f1=fract(t/3.),f2=fract(t/3.+.5);vec2 d1=rot(w*f1*3.)*d,d2=rot(w*f2*3.+1.7)*d;
/* Two copies of the swirl, each reset every few seconds and cross-faded, so the spin never winds the texture into fine rings. */
float tx=mix(fbm(d1*4.+3.)*.75+.35*fbm(d1*12.),fbm(d2*4.+9.)*.75+.35*fbm(d2*12.+5.),abs(f1*2.-1.));float band=smoothstep(rs*1.3,rs*1.9,rd)*smoothstep(1.15,.4,rd);
float dop=max(.25,1.-.7*d.x/max(rd,.001));vec3 hot=mix(vec3(1.,.36,.08),vec3(1.,.88,.66),smoothstep(.8,.25,rd)*tx);vec3 disk=hot*band*tx*tx*2.4*dop;
float ar=r/rs;vec2 ap=rot(t*.7)*p;float tx2=fbm(ap*9.+1.)*.8+.3;float arc=smoothstep(1.,1.1,ar)*smoothstep(2.4,1.15,ar);
c+=mix(vec3(1.,.4,.12),vec3(1.,.82,.58),.5)*arc*tx2*1.4*(.25+.75*smoothstep(-.4,.7,p.y/max(r,.001)));c+=vec3(1.,.78,.5)*exp(-pow((ar-1.05)*24.,2.))*1.1;
float sd=smoothstep(rs*.97,rs*1.03,r);c*=sd;c+=disk*mix(sd,1.,smoothstep(.03,-.03,d.y));c+=vec3(.9,.32,.08)*.07/(1.+pow(max(r-rs,0.)*5.,2.));return c*.85;}`},
sea:{bg:"radial-gradient(circle at 50% 22%,#e6eeff 0 3%,#cfe0ff55 4%,transparent 18%),linear-gradient(transparent 52%,#cfe0ff44 52.5%,transparent 70%),linear-gradient(#030814,#0a1426 50%,#02060f 52%,#050d1c)",f:`
float W(vec2 x,float t){return .35*sin(dot(x,vec2(.8,.6))*1.1+t*1.3)+.25*sin(dot(x,vec2(-.7,.7))*1.7+t*1.7)+.12*sin(dot(x,vec2(.2,-1.))*3.1+t*2.3)+.06*sin(dot(x,vec2(.9,-.4))*5.3+t*2.9)+.22*fbm(x*1.4+vec2(t*.3,t*.2));}
vec3 sky(vec3 d){vec3 md=normalize(vec3(0,.22,1));float h=max(d.y,0.),m=max(dot(d,md),0.);
vec3 c=mix(vec3(.05,.08,.16),vec3(.006,.01,.03),pow(h,.45));c+=stars(d.xy/(d.z+.3)*1.3)*smoothstep(.02,.15,d.y)*.8;
float cl=fbm(d.xz/(d.y+.12)*1.5+vec2(T*.01,0.));c=mix(c,vec3(.09,.11,.18)+vec3(.35,.38,.45)*pow(m,8.),smoothstep(.45,.85,cl)*smoothstep(.0,.2,d.y)*.7);
c+=vec3(.9,.93,1.)*smoothstep(.99955,.9997,m)+vec3(.3,.38,.6)*pow(m,260.)*.7+vec3(.12,.17,.3)*pow(m,10.)*.35;return c;}
vec3 scene(vec2 p,vec2 q){float t=T*.7;vec3 rd=normalize(vec3(p.x,p.y-.06,1.3));vec3 md=normalize(vec3(0,.22,1));if(rd.y>=-.002)return sky(rd);
float dist=-1.4/rd.y;vec2 x=rd.xz*dist;float e=.03,h0=W(x,t),hx=W(x+vec2(e,0),t),hz=W(x+vec2(0,e),t),k=.4/(1.+dist*.06);
vec3 n=normalize(vec3(-(hx-h0)/e*k,1.,-(hz-h0)/e*k));vec3 rf=reflect(rd,n);rf.y=abs(rf.y);float fr=.03+.97*pow(1.-max(dot(-rd,n),0.),5.);
vec3 c=mix(vec3(.004,.014,.035),sky(rf),fr);float g=max(dot(rf,md),0.);c+=vec3(.9,.93,1.)*pow(g,700.)*2.5+vec3(.25,.3,.45)*pow(g,50.)*.3;
return mix(c,vec3(.04,.065,.13),1.-exp(-dist*.02));}`},
warp:{bg:"repeating-conic-gradient(from 0deg at 50% 50%,#8fa8ff33 0 2deg,transparent 2deg 9deg),radial-gradient(circle,#c7d2ff 0 3%,#4a4fd855 10%,transparent 45%),#03030c",f:`
vec3 scene(vec2 p,vec2 q){float r=length(p),a=atan(p.y,p.x);vec3 c=vec3(0);float z0=.22/max(r,.001);
for(int i=0;i<3;i++){float fi=float(i),N=48.+fi*40.,u=a/6.2832*N,id=floor(u),fu=fract(u)-.5,h=h21(vec2(id,fi*13.+1.));
float z=z0*(.8+.4*h)+T*(.35+fi*.18)*(.6+h),seg=fract(z*.25+h*7.),len=.1+.22*h;float s=smoothstep(0.,.015,seg)*smoothstep(len,0.,seg);
float w=smoothstep(.22,.0,abs(fu)/(1.+fi*.4));c+=mix(vec3(.45,.6,1.),vec3(.85,.5,1.),h)*s*w*step(.35,h21(vec2(id,fi+7.)))*(1.3-fi*.25);}
c*=smoothstep(.03,.45,r);vec2 cs=vec2(cos(a),sin(a));float tx=fbm(cs*1.8+vec2(z0+T*.25,-z0*.5));
c+=(vec3(.12,.05,.32)*tx+vec3(.03,.1,.28)*fbm(cs*3.-vec2(z0*.7+T*.2)))*smoothstep(.0,.5,r)*.7;c+=vec3(.55,.65,1.)*.008/(r*r+.03);return c;}`},
galaxy:{bg:"radial-gradient(ellipse 18% 10% at 50% 50%,#fff1d6,#ffcf9a88 40%,transparent),conic-gradient(from 30deg at 50% 50%,#7aa0ff44,transparent 25%,#ff8fc844 50%,transparent 75%,#7aa0ff44),#04030b",f:`
vec3 scene(vec2 p,vec2 q){vec3 c=stars(p*1.3)*.8;float t=T*.025;vec2 g=rot(-.45)*p;g.y/=.5;float r=length(g)+.001,a=atan(g.y,g.x),sp=a-log(r)*2.4+t;
float arm=pow(.5+.5*cos(2.*sp),2.5);vec2 rp=rot(log(r)*2.4-t)*g;float tx=fbm(rp*5.+2.),dust=smoothstep(.45,.72,fbm(rp*9.+7.));
vec3 ac=mix(vec3(.3,.45,1.),vec3(1.,.55,.78),smoothstep(.3,.7,tx));c+=ac*arm*tx*1.6*exp(-r*1.7)*(1.-.75*dust*arm);
c+=vec3(1.,.4,.6)*smoothstep(.75,.95,vn(rp*24.))*arm*exp(-r*2.)*.9;c+=vec3(.9,.95,1.)*smoothstep(.8,1.,vn(rp*40.+3.))*arm*exp(-r*1.5)*.7;
c+=vec3(1.,.82,.6)*(exp(-r*9.)*1.3+exp(-r*3.)*.25);c+=vec3(.12,.08,.25)*fbm(p*2.+9.)*.6;return c*.9;}`},
ink:{bg:"radial-gradient(45% 40% at 30% 40%,#2ad8d066,transparent),radial-gradient(40% 35% at 70% 65%,#e04aa666,transparent),#020405",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.05;vec2 w=p*1.7;vec2 a=vec2(fbm(w+vec2(0,t)),fbm(w+vec2(5.2,1.3)+t*.7));
vec2 b=vec2(fbm(w+3.*a+vec2(1.7,9.2)+t*.5),fbm(w+3.*a+vec2(8.3,2.8)-t*.4));float f=fbm(w+3.5*b);
vec3 c=mix(vec3(.004,.01,.016),vec3(.0,.42,.46),clamp(f*f*2.4,0.,1.));c=mix(c,vec3(.75,.08,.48),clamp((b.x-b.y)*2.2+.15,0.,1.)*smoothstep(.3,.75,f)*.85);
c=mix(c,vec3(1.,.78,.55),clamp(length(a)-.95,0.,1.)*.5*f);return c*smoothstep(.2,.8,f)*1.25;}`},
kaleido:{bg:"repeating-conic-gradient(from 0deg at 50% 50%,#c77dff44 0 11.25deg,#ffa95e33 11.25deg 22.5deg),radial-gradient(circle,#07030c 0 8%,transparent 60%),#07030c",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.03,r=length(p);p=rot(t*.6)*p;float n=8.,a=atan(p.y,p.x);a=mod(a,6.2832/n);a=abs(a-3.1416/n);p=vec2(cos(a),sin(a))*r;
vec2 z=p*.9;float tr=1e3,tr2=1e3,acc=0.;vec2 k=vec2(.86+.07*sin(t*2.1),.62+.06*cos(t*1.7));
for(int i=0;i<9;i++){z=abs(z)/clamp(dot(z,z),.06,8.)-k;tr=min(tr,abs(z.x*z.y));tr2=min(tr2,length(z-vec2(.25,.1)));acc+=exp(-length(z)*3.);}
float ph=fract(tr2*.8+t*1.5);vec3 col=mix(mix(vec3(.42,.12,.8),vec3(1.,.42,.55),smoothstep(.0,.5,ph)),vec3(1.,.75,.35),smoothstep(.5,1.,ph));vec3 c=col*exp(-tr*140.)*1.2+vec3(1.,.72,.42)*exp(-tr2*40.)*.15+vec3(.25,.1,.45)*acc*.03;
return c*smoothstep(1.6,.1,r)*smoothstep(.04,.38,r)*.6+vec3(.55,.3,.9)*.18*exp(-r*7.);}`},
rainglass:{bg:"radial-gradient(circle at 20% 70%,#ffad5c88 0 5%,transparent 6%),radial-gradient(circle at 55% 80%,#ff5c7a77 0 7%,transparent 8%),radial-gradient(circle at 80% 65%,#5cb4ff66 0 5%,transparent 6%),radial-gradient(circle at 38% 58%,#ffe6c255 0 4%,transparent 5%),linear-gradient(#04050a,#140c12)",f:`
vec3 bk(vec2 u){vec3 c=mix(vec3(.015,.02,.04),vec3(.09,.04,.05),smoothstep(.4,-.7,u.y));
for(int i=0;i<3;i++){float fi=float(i),s=2.6+fi*2.2;vec2 g=u*s+vec2(fi*3.1,fi*1.7),id=floor(g),f=fract(g)-.5;float h=h21(id+fi*11.);vec2 o=(h22(id+fi)-.5)*.45;float rad=.16+.22*h21(id+3.),d=length(f-o);
vec3 lc=h<.3?vec3(1.,.55,.2):h<.55?vec3(1.,.22,.3):h<.78?vec3(.3,.65,1.):vec3(1.,.88,.65);float on=step(.4,h21(id+7.1+fi));
float disc=smoothstep(rad,rad*.8,d)*(.65+.35*smoothstep(rad*.3,rad,d));c+=lc*disc*on*(.22+.1*fi)*(.85+.15*sin(T*1.3+h*50.))*(smoothstep(.8,-.5,u.y)*.85+.15);}return c;}
vec3 drops(vec2 u,float t,float sc){vec2 C=vec2(6.,2.2)*sc,st=u*C;vec2 id=floor(st),f=fract(st);float n=h21(id),n2=h21(id+5.);
float y=.88-.76*pow(fract(t*(.06+.06*n)+n*5.),1.5);float x=.5+(n-.5)*.36+.05*sin(f.y*12.+n*20.);vec2 dp=(f-vec2(x,y))/C;float d=length(dp*vec2(1.,1.25));
float rd=.034/sc,m=smoothstep(rd,rd*.7,d)*step(.25,n2);float tr=smoothstep(.012/sc,.0,abs(f.x-x)/C.x)*step(y,f.y)*smoothstep(1.,y,f.y)*step(.25,n2);
float by=fract(f.y*6.),bd=length(vec2((f.x-x)/C.x,(by-.5)/C.y/6.));float bead=smoothstep(.006/sc,.003/sc,bd)*tr;return vec3(-dp/rd*.06*m-vec2((f.x-x)/C.x,0.)*bead*3.,max(m,max(bead,tr*.35)));}
vec3 scene(vec2 p,vec2 q){vec3 a=drops(p,T,1.),b=drops(p*1.0+vec2(.37,.11),T*1.15+3.,1.6);
vec2 g=p*vec2(22.,26.),gi=floor(g),gf=fract(g)-.5;float gh=h21(gi);float gr=.07+.14*h21(gi+9.);vec2 go=(h22(gi+2.)-.5)*(.9-2.*gr);float gd=length(gf-go);
float sm=smoothstep(gr,gr*.6,gd)*step(.55,gh)*smoothstep(.0,.15,fract(T*.03+gh*7.));vec2 so=-(gf-go)/gr*.012*sm;
float m=clamp(max(a.z,max(b.z,sm*.9)),0.,1.);vec2 off=a.xy+b.xy+so;
vec3 fog=bk(p)*.5+vec3(.025,.03,.045);vec3 thru=bk(p-off*7.)*1.7+vec3(.03,.035,.05);float rim=smoothstep(.5,1.,length(off)*22.);
vec3 c=mix(fog,thru*(1.-.25*rim),m);c+=vec3(.8,.85,1.)*m*pow(max(dot(normalize(off+1e-5),vec2(-.6,.8)),0.),6.)*rim*.5;return c;}`},
planet:{bg:"radial-gradient(ellipse 70% 14% at 32% 78%,transparent 62%,#f2b87288 63% 68%,transparent 70%),radial-gradient(circle at 32% 85%,#c98a50 0 30%,#7fb2ff55 31%,transparent 36%),#030308",f:`
vec3 scene(vec2 p,vec2 q){vec3 c=stars(p)*.85+vec3(.05,.025,.09)*fbm(p*2.2+20.)*1.2;
vec2 C=vec2(-E.x*.3,-E.y*.5);float rad=max(E.x,E.y)*.72;vec2 l=(p-C)/rad;float r2=dot(l,l),r=sqrt(r2),tl=.32;vec3 sun=normalize(vec3(.75,.5,.35));
vec2 rl=rot(tl)*l,re=vec2(rl.x,rl.y/.22);float rr=length(re);
float rb=smoothstep(1.28,1.33,rr)*smoothstep(2.3,2.18,rr),rt=(.5+.5*sin(rr*38.+sin(rr*91.)))*.6+.4*vn(vec2(rr*55.,1.));rt*=smoothstep(.015,.04,abs(rr-1.78))*(.6+.4*smoothstep(.0,.03,abs(rr-1.5)));
vec3 rc=mix(vec3(.6,.47,.35),vec3(.95,.86,.72),rt)*(.3+.7*smoothstep(-1.4,.6,rl.x));
if(r2<1.){float z=sqrt(1.-r2);vec3 n=vec3(l,z),nt=n;nt.xy=rot(tl)*nt.xy;float lat=nt.y,lon=atan(nt.x,nt.z)+T*.012;
float b=fbm(vec2(lon*1.6,lat*7.)+vec2(fbm(vec2(lon*3.+T*.006,lat*22.))*.7,0.));vec3 pc=mix(vec3(.5,.28,.15),vec3(.96,.8,.58),b);
pc=mix(pc,vec3(.32,.17,.12),smoothstep(.5,.75,.5+.5*sin(lat*20.+b*4.))*.55);float dif=max(dot(n,sun),0.);
c=pc*(dif*1.15+.015)+vec3(.3,.5,1.)*pow(1.-z,2.5)*.55*(.15+dif);}
c+=vec3(.3,.55,1.)*exp(-(r-1.)*16.)*step(1.,r)*.55*(.15+.85*max(dot(normalize(vec3(l,.2)),sun),0.));
float hide=step(r2,1.)*step(0.,rl.y);c=mix(c,rc,rb*rt*.85*(1.-hide));return c;}`},
geode:{bg:"radial-gradient(circle at 50% 50%,#3a1a66 0 18%,#c58bff 19% 21%,#7c3fc4 22% 27%,#e8d8ff 28% 29%,#4b2a7a 30% 40%,#07040d 55%)",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.12;float rr=length(p)+.13*fbm(p*3.)-.06;vec3 c;
if(rr>.5){float k=rr-.5,s=sin(k*60.+fbm(p*4.)*4.);c=mix(vec3(.07,.03,.13),vec3(.42,.23,.6),.5+.5*s);c=mix(c,vec3(.86,.8,.95),smoothstep(.8,1.,s)*.55);
c*=smoothstep(1.3,.5,rr)*.75+.08;c=mix(vec3(.9,.85,1.)*.7,c,smoothstep(.0,.025,k));}
else{vec3 v=vor(p*(11.+8.*(.5-rr)));vec2 hh=h22(v.yz);vec3 n=normalize(vec3((hh-.5)*1.7,1.));vec3 L=normalize(vec3(cos(t*2.),sin(t*1.6),1.1));
float d=max(dot(n,L),0.),s=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),26.);c=mix(vec3(.12,.03,.26),vec3(.68,.38,1.),d*d)*(.45+.55*smoothstep(0.,.07,v.x));
c+=vec3(1.,.9,1.)*s*.75+vec3(1.)*pow(max(sin(T*1.3+h21(v.yz)*60.),0.),40.)*.6;c*=.35+.65*smoothstep(.0,.42,rr);}
return c*.9;}`}
};

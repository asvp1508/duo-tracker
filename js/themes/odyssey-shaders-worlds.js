/* Odyssey collection, part 1: worlds you look out over (aurora lake, sea of clouds, sunlit reef) and two ray-marched 3D scenes
   (liquid mercury blobs, an endless neon lattice). Same engine as the Infinity themes: GLH header + one scene() per theme. */
Object.assign(GLS,{
aurora:{bg:"radial-gradient(80% 40% at 50% 20%,#2bff9a44,transparent),radial-gradient(60% 30% at 70% 10%,#a34bff33,transparent),linear-gradient(#01060a,#031014 58%,#000 59%,#020a0d)",f:`
vec3 aur(vec2 p){vec3 c=vec3(0);for(int i=0;i<3;i++){float fi=float(i),x=p.x*(1.+fi*.35)+fi*3.1,t=T*.05;
float y=.24+fi*.1+.2*(fbm(vec2(x*.6+t,fi*5.))-.5)+.04*sin(x*2.3+T*.15+fi),u=p.y+.2-y;
float m=smoothstep(-.02,.012,u)*exp(-max(u,0.)*(4.5+fi*1.5)),ry=.3+.9*pow(vn(vec2(x*26.+fbm(vec2(x*2.,t*2.))*6.,T*.25+fi)),2.);
float br=.35+.9*smoothstep(.3,.7,fbm(vec2(x*1.2-t*1.5,fi*7.+3.)));c+=mix(vec3(.15,1.,.55),vec3(.65,.25,1.),smoothstep(.02,.22,u))*m*ry*br*(1.-fi*.25);}return c;}
vec3 sky(vec2 p){vec3 d=normalize(vec3(p.x,p.y+.2,1.));float hy=p.y+.2;
vec3 c=mix(vec3(.01,.04,.05),vec3(.0,.006,.018),pow(clamp(d.y,0.,1.),.45))+stars(d.xy/(d.z+.2))*.9*smoothstep(.0,.12,d.y);
vec3 a=aur(p);c=c*(1.-clamp(length(a),0.,1.)*.5)+a+vec3(.02,.1,.07)*exp(-hy*9.);
float mh=.03+.07*fbm(vec2(p.x*2.2+3.,1.))+.03*vn(vec2(p.x*9.,2.));return mix(c,vec3(.003,.008,.01),smoothstep(.003,-.003,hy-mh));}
vec3 scene(vec2 p,vec2 q){float hy=p.y+.2;if(hy>0.)return sky(p);
float rp=vn(vec2(p.x*3.,hy*60.-T*.6))-.5;vec2 m=vec2(p.x+rp*.012*(1.-hy*2.),-.2-hy*.97);vec3 c=sky(m)*.55;
return c*(.8+.4*rp)+vec3(.01,.02,.03);}`},
cloudsea:{bg:"radial-gradient(40% 18% at 62% 46%,#fff2d6,#ffb27a88 30%,transparent),linear-gradient(#0c0c26,#4a2c62 35%,#ff9a62 47%,#c4708a 52%,#3b2a52 80%,#140f24)",f:`
vec3 sk(vec3 d,vec3 L){float s=max(dot(d,L),0.);vec3 c=mix(vec3(1.,.55,.32),vec3(.36,.2,.42),smoothstep(0.,.25,d.y));
c=mix(c,vec3(.04,.04,.13),smoothstep(.2,.8,d.y));return c+vec3(1.,.55,.28)*pow(s,6.)*.55+vec3(1.,.85,.6)*pow(s,120.)+vec3(1.,.97,.9)*smoothstep(.9993,.9996,s)*3.;}
vec3 scene(vec2 p,vec2 q){vec3 L=normalize(vec3(.3,.045,1.)),d=normalize(vec3(p.x,p.y+.04,1.2));vec3 c=sk(d,L);
if(d.y>0.){float v=fbm(d.xz/(d.y+.08)*.7+vec2(T*.008,0.));c=mix(c,vec3(1.,.62,.45)*.9,smoothstep(.5,.85,v)*.45*smoothstep(.02,.25,d.y)*(1.-smoothstep(.3,.7,d.y)));return c;}
vec3 hz=sk(vec3(d.x,.0,d.z),L);c=hz;
for(int i=0;i<3;i++){float fi=float(i),h=1.3-fi*.4,ds=h/-d.y;vec2 x=d.xz*ds+vec2(T*.02*(1.+fi*.3)+fi*7.,T*.12);
float n=fbm(x*.32),cv=smoothstep(.38,.62,n),sh=clamp((n-fbm((x+L.xz*.6)*.32))*4.+.55,0.,1.);
vec3 col=mix(vec3(.22,.14,.36),vec3(1.,.66,.46),sh)+vec3(1.,.5,.3)*pow(max(dot(d,L),0.),20.)*.4;col=mix(col,hz,1.-exp(-ds*.06));c=mix(c,col,cv);}
return c;}`},
reef:{bg:"radial-gradient(60% 30% at 50% 0%,#8fffe699,transparent),repeating-linear-gradient(100deg,transparent 0 40px,#8fffe60f 40px 60px),linear-gradient(#0b5a6a,#043544 45%,#021a24)",f:`
float cau(vec2 p){float t=T*.3;vec2 w=vec2(vn(p*.9+t),vn(p*.9-t+5.));float a=1.-abs(vn(p*2.+w*1.6+t*.4)*2.-1.),b=1.-abs(vn(p*3.1-w*1.3+vec2(4.,t*.5))*2.-1.);return pow(a,14.)+pow(b,14.)*.7+pow(a*b,6.)*.8;}
vec3 scene(vec2 p,vec2 q){vec3 d=normalize(vec3(p.x,p.y-.12,1.1));vec3 w=mix(vec3(.0,.09,.14),vec3(.1,.5,.58),smoothstep(-.25,.7,d.y));vec3 c=w;
if(d.y<0.){float ds=1./-d.y;vec2 x=d.xz*ds+vec2(0.,T*.08);float s=.6+.4*fbm(x*2.5)+.12*sin(x.x*7.+fbm(x)*5.);
vec3 fl=vec3(.5,.46,.34)*s*(.35+1.4*cau(x*1.1));c=mix(fl,w,1.-exp(-ds*.3));}
else c+=vec3(.6,1.,.95)*pow(max(d.y,0.),3.)*(.4+.6*cau(d.xz/(d.y+.05)*.6))*.8;
vec2 s=p-vec2(.25,1.3);float a=atan(s.x,-s.y),r=pow(vn(vec2(a*15.,T*.22))*vn(vec2(a*33.+4.,T*.35)),1.5);
c+=vec3(.45,.95,.9)*r*.45*smoothstep(-.7,.5,p.y)*smoothstep(2.6,.6,length(s));
return c+stars(p*1.4+vec2(T*.004,T*.012))*vec3(.6,.9,.9)*.35;}`},
mercury:{bg:"radial-gradient(circle at 42% 45%,#f4f6ff,#9aa3b8 18%,#2a2d38 34%,transparent 46%),radial-gradient(circle at 62% 58%,#dfe4f0,#5a6070 20%,transparent 32%),#07080c",f:`
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float M(vec3 p){float t=T*.3,d=length(p)-.5;for(int i=0;i<5;i++){float f=float(i);
vec3 c=vec3(sin(t*(.7+f*.13)+f*2.1)*(.6+E.x*.9),cos(t*(.6+f*.11)+f*1.3)*.55,sin(t*(.5+f*.17)+f)*.5);d=sm(d,length(p-c)-.3-.06*sin(f*3.),.6);}return d;}
vec3 env(vec3 d){vec3 c=mix(vec3(.04,.03,.07),vec3(.32,.32,.4),smoothstep(-.4,.6,d.y))+vec3(1.)*smoothstep(.55,.7,d.y)*1.3+vec3(.5,.35,.9)*smoothstep(-.2,-.7,d.y)*.35;
c+=vec3(1.,.3,.7)*pow(max(dot(d,normalize(vec3(-1.,.2,.1))),0.),4.)*1.4+vec3(.3,.8,1.)*pow(max(dot(d,normalize(vec3(1.,.1,.2))),0.),4.)*1.4;
return c+vec3(1.)*smoothstep(.04,.0,abs(d.y-.08))*.9;}
vec3 scene(vec2 p,vec2 q){vec3 ro=vec3(0,0,-3.2),rd=normalize(vec3(p,1.4));float s=0.,mn=9.;
for(int i=0;i<56;i++){float d=M(ro+rd*s);mn=min(mn,d);if(d<.002||s>7.)break;s+=d;}
vec3 c=vec3(.012,.012,.02)+env(rd)*.03+vec3(.35,.25,.6)*exp(-mn*5.)*.18;if(s<7.){vec3 x=ro+rd*s;vec2 e=vec2(.002,-.002);
vec3 n=normalize(e.xyy*M(x+e.xyy)+e.yyx*M(x+e.yyx)+e.yxy*M(x+e.yxy)+e.xxx*M(x+e.xxx));float fr=.65+.35*pow(1.-max(dot(-rd,n),0.),3.);
c=env(reflect(rd,n))*vec3(.94,.96,1.)*fr*(.7+.3*n.y);}return c;}`},
lattice:{bg:"repeating-linear-gradient(0deg,transparent 0 46px,#ff3df266 46px 48px),repeating-linear-gradient(90deg,transparent 0 46px,#3df2ff55 46px 48px),radial-gradient(circle,#2a0a40,#05010c 70%)",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.35;vec3 ro=vec3(1.,1.,t*2.),rd=normalize(vec3(p,1.));rd.xy=rot(t*.12)*rd.xy;rd.xz=rot(.35*sin(t*.2))*rd.xz;
float s=0.;vec3 g=vec3(0);for(int i=0;i<60;i++){vec3 x=ro+rd*s,a=abs(mod(x,2.)-1.);float d=min(min(max(a.x,a.y),max(a.y,a.z)),max(a.x,a.z))-.035;
vec3 hue=mix(vec3(.2,.9,1.),vec3(1.,.2,.9),h21(floor(x.xy*.5)+floor(x.z*.5)*.37));float pu=1.+2.*pow(.5+.5*sin(x.z*1.5+x.x+x.y-T*3.),24.);
g+=hue*pu*.0022/(.004+d*d)*exp(-s*.1);s+=max(d*.7,.03);if(s>26.)break;}
return 1.-exp(-g*.07)+vec3(.01,.0,.025);}`}
});

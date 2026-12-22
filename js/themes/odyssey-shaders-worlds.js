/* Odyssey collection, part 1: worlds you look out over (aurora lake, sea of clouds, sunlit reef). Same engine as the Infinity themes:
   GLH header + one scene() per theme. */
Object.assign(GLS,{
aurora:{bg:"radial-gradient(80% 40% at 50% 20%,#2bff9a44,transparent),radial-gradient(60% 30% at 70% 10%,#a34bff33,transparent),linear-gradient(#01060a,#031014 58%,#000 59%,#020a0d)",f:`
/* Curtains hanging in 3D: each ray is stepped up through 22 sheets of the same folded band, green low down, violet at the top. */
float rid(vec2 p){float t=T*.035;p+=.22*vec2(sin(p.y*2.3+t*2.)+sin(p.y*.9-p.x*.6+t),sin(p.x*2.1-t*2.)+sin(p.x*1.2+p.y*.8));float a=1.-abs(vn(p*1.7+vec2(t*1.5,0.))*2.-1.);if(a<.52)return 0.;float b=1.-abs(vn(p*4.3+vec2(3.,t*3.))*2.-1.);return pow(a,9.)*(.4+1.1*b*b);}
vec3 sky(vec3 d,float dz){vec3 c=mix(vec3(.012,.05,.06),vec3(.002,.006,.02),smoothstep(0.,.5,d.y))+stars(d.xy/(d.z+.2)*1.1)*smoothstep(.02,.2,d.y),av=vec3(0.),su=vec3(0.);
for(int i=0;i<22;i++){float k=(float(i)+dz)*1.18,h=(.9+pow(k,1.35)*.014)/(d.y+.2);vec2 x=d.xz*h*vec2(.42,.62)+vec2(1.3,T*.012);float r=rid(x)*exp(-k*.085)*smoothstep(0.,3.5,k);
vec3 col=mix(vec3(.08,1.,.48),vec3(.16,.75,.8),smoothstep(5.,13.,k));col=mix(col,vec3(.72,.22,.95),smoothstep(10.,22.,k));av=mix(av,col*r,.55);su+=av;}
return c+su*.38*smoothstep(-.02,.16,d.y);}
float hill(float x){return .035+.085*fbm(vec2(x*1.7+3.,1.))+.012*vn(vec2(x*16.,2.));}
vec3 scene(vec2 p,vec2 q){float hy=p.y+.24,dz=h21(gl_FragCoord.xy)*.6;if(hy>0.){float m=hill(p.x);vec3 c=sky(normalize(vec3(p.x,hy,.95)),dz);return tone(mix(c,vec3(.002,.007,.01)+vec3(.0,.02,.015)*smoothstep(m,0.,hy),smoothstep(.003,-.003,hy-m)));}
float y=-hy,ds=1./(y+.03),rp=(vn(vec2(p.x*ds*2.2,ds*5.-T*.5))-.5)+(vn(vec2(p.x*ds*5.,ds*13.+T*.4))-.5)*.5;vec2 m=vec2(p.x+rp*.02,y*1.02+rp*.05*smoothstep(0.,.25,y)+.002);
vec3 c=m.y<hill(m.x)?vec3(.002,.009,.012):sky(normalize(vec3(m.x,m.y,.95)),dz)*.62;return tone(c*(.85+.3*rp)+vec3(.0,.012,.016)*smoothstep(.02,.0,y));}`},
cloudsea:{bg:"radial-gradient(40% 18% at 62% 46%,#fff2d6,#ffb27a88 30%,transparent),linear-gradient(#0c0c26,#4a2c62 35%,#ff9a62 47%,#c4708a 52%,#3b2a52 80%,#140f24)",f:`
/* The clouds have real height: a ray walks forward until it goes under the cloud tops, and those are lit by the low sun from the front. */
float H(vec2 x,float o){x=x*.33+vec2(T*.012,T*.035);float s=0.,a=.56;for(int i=0;i<5;i++){if(float(i)>o)break;float v=vn(x);s+=a*(i==0?v:abs(v*2.-1.));x=mat2(1.6,1.2,-1.2,1.6)*x+3.1;a*=.44;}return s*1.75;}
vec3 sk(vec3 d,vec3 L){float s=max(dot(d,L),0.);vec3 c=mix(vec3(1.,.4,.24),vec3(.5,.2,.42),smoothstep(0.,.22,d.y));c=mix(c,vec3(.07,.06,.2),smoothstep(.14,.62,d.y));
c+=vec3(1.,.42,.16)*pow(s,10.)*.4+vec3(1.,.72,.42)*pow(s,160.)*.7+vec3(1.,.93,.78)*smoothstep(.9988,.9992,s)*2.5;return c;}
vec3 scene(vec2 p,vec2 q){vec3 L=normalize(vec3(.32,.1,1.)),d=normalize(vec3(p.x,p.y-.05,1.15));vec3 c=sk(d,L)+stars(d.xy/d.z)*smoothstep(.3,.6,d.y)*.6;
if(d.y>0.){float v=fbm(d.xz/(d.y+.1)*vec2(.5,1.6)+vec2(T*.006,2.));c=mix(c,vec3(1.,.58,.46),smoothstep(.5,.85,v)*.4*smoothstep(.03,.2,d.y)*smoothstep(.55,.25,d.y));}
if(d.y<.05){vec3 ro=vec3(0.,2.55,0.);float s=max(1.,.75/max(-d.y,.02)),g=0.,hit=1.;for(int i=0;i<38;i++){vec3 x=ro+d*s;g=x.y-H(x.xz,2.5);if(g<.004*s)break;s+=g*.6+.004*s;if(s>42.){hit=0.;break;}}
if(hit>.5){s+=g*.6;vec3 x=ro+d*s;float e=.09+.014*s,h=H(x.xz,2.5);vec2 gr=vec2(H(x.xz+vec2(e,0.),2.5)-h,H(x.xz+vec2(0.,e),2.5)-h)/e*.75;float tx=fbm(x.xz*2.6+gr*.5)-.5;vec3 n=normalize(vec3(-gr.x,.8,-gr.y));
float lt=clamp(dot(n,normalize(vec3(.32,.4,1.)))*.75+.3+tx*.45,0.,1.),up=smoothstep(.45,1.25,h),rim=pow(max(dot(d,L),0.),6.);vec3 k=mix(vec3(.1,.075,.24),vec3(1.15,.56,.38),lt*lt*(.35+.65*up));
k+=vec3(1.,.62,.34)*rim*up*(1.-lt*.5)*.6+vec3(.14,.09,.2)*up;c=mix(sk(normalize(vec3(d.x,.015,d.z)),L)*.92,k,exp(-s*s*.0016));}else c=mix(sk(normalize(vec3(d.x,.015,d.z)),L)*.92,c,smoothstep(-.01,.05,d.y));}
return tone(c*.95);}`},
reef:{bg:"radial-gradient(60% 30% at 50% 0%,#8fffe699,transparent),repeating-linear-gradient(100deg,transparent 0 40px,#8fffe60f 40px 60px),linear-gradient(#0b5a6a,#043544 45%,#021a24)",f:`
/* Sunlight focused by waves: a few passes of folded sine waves give the fine bright net you see on a real sea floor. */
float cau(vec2 p){float t=T*.42;vec2 x=mod(p*1.6,6.2832)-250.,i=x;float c=1.;for(int n=0;n<5;n++){float k=t*(1.-3.5/float(n+1));i=x+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(x.x/(sin(i.x+k)/.005),x.y/(cos(i.y+k)/.005)));}
c=1.17-pow(c/5.,1.4);return clamp(pow(abs(c),8.),0.,1.6);}
vec3 scene(vec2 p,vec2 q){vec3 d=normalize(vec3(p.x,p.y-.1,1.05));vec3 w=mix(vec3(.0,.05,.095),vec3(.03,.36,.44),smoothstep(-.12,.62,d.y)),c=w;vec2 s=p-vec2(.2,1.15);float sun=exp(-dot(s,s)*1.5);
if(d.y<0.){float ds=1.15/-d.y;vec2 x=d.xz*ds+vec2(T*.02,T*.07);float wv=x.y*4.5+x.x*.8+fbm(x*1.2)*3.2,rp=.5+.5*sin(wv),sd=.55+.22*rp+.35*(fbm(x*3.)-.5)+.12*(vn(x*38.)-.5)*exp(-ds*.35);
float cv=fbm(x*.55+7.),rk=smoothstep(.6,.68,cv);vec3 fl=vec3(.42,.44,.34)*sd*(.42+1.9*cau(x*.85+rp*.06)*exp(-ds*.1));fl=mix(fl,vec3(.03,.075,.075)*(.4+1.2*fbm(x*9.))+vec3(.1,.16,.12)*cau(x*.85)*.5,rk);
c=mix(w,fl*vec3(.72,1.,1.),exp(-ds*.24));}
else c+=vec3(.5,1.,.95)*smoothstep(.12,.75,d.y)*(.1+.42*cau(d.xz/(d.y+.12)*.5));
float a=atan(s.x,-s.y),l=length(s),r=vn(vec2(a*9.,T*.16))*.6+vn(vec2(a*23.+4.,T*.24))*.4;r=smoothstep(.38,.85,r);c+=vec3(.35,.85,.85)*(r*.42*exp(-l*1.05)+sun*.35)*smoothstep(-.62,.45,p.y+.1);
for(int i=0;i<2;i++){float k=float(i);vec2 g=p*(6.+k*7.)+vec2(sin(T*.2+k)*.4,-T*.05*(1.+k)),id=floor(g),f=fract(g)-.5-(h22(id+k)-.5)*.7;c+=vec3(.55,.9,.88)*exp(-dot(f,f)*(2600.-k*1500.))*step(.72,h21(id+k*3.))*(.12+.4*r);}
return tone(c*1.15);}`}
});

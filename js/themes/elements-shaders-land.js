/* Elements collection, part 2: earth and air (Himalayan dawn, star dunes). Both walk a ray over a real height map. */
Object.assign(GLS,{
himalaya:{bg:"linear-gradient(155deg,transparent 52%,#ffb48a 52.5%,#8a5a78 60%,transparent 60.5%),linear-gradient(#0a1230,#3a3c78 34%,#e08a86 52%,#3a4474 56%,#a9b2dc 86%,#5a649a)",f:`
/* Ridged noise: every octave is sharper where the one before was high, so peaks get crags and valleys stay smooth. */
float H(vec2 x,float o){float z=x.y;x=x*.235+vec2(4.3,1.7);x+=.34*vec2(vn(x*1.9+5.),vn(x*1.9+11.));float s=0.,a=.62,w=1.;for(int i=0;i<8;i++){if(float(i)>o)break;float n=1.-abs(vn(x)*2.-1.);n*=n;s+=a*n*w;w=clamp(n*1.25,0.,1.);x=mat2(1.6,1.2,-1.2,1.6)*x+2.7;a*=.47;}return s*(1.2+2.3*smoothstep(3.,14.,z));}
vec3 sky(vec3 d,vec3 L){float s=max(dot(d,L),0.);vec3 c=mix(vec3(1.,.6,.42),vec3(.62,.36,.56),smoothstep(0.,.16,d.y));c=mix(c,vec3(.13,.17,.42),smoothstep(.1,.36,d.y));c=mix(c,vec3(.022,.035,.12),smoothstep(.3,.8,d.y));
float v=fbm(d.xz/(d.y+.15)*vec2(.7,2.6)+vec2(T*.008,0.));return c*.85+vec3(1.,.55,.3)*pow(s,6.)*.35+vec3(1.,.6,.5)*smoothstep(.52,.85,v)*smoothstep(.06,.2,d.y)*smoothstep(.6,.25,d.y)*.35;}
vec3 scene(vec2 p,vec2 q){vec3 L=normalize(vec3(-.85,.3,.12)),d=normalize(vec3(p.x,p.y-.1*E.y,1.35)),ro=vec3(T*.03,2.35,0.);vec3 c=sky(d,L)+stars(d.xy/d.z)*smoothstep(.22,.5,d.y);if(d.y>.3)return tone(c*.9);float s=1.2,h=0.,hit=0.;
for(int i=0;i<104;i++){vec3 x=ro+d*s;h=x.y-H(x.xz,3.);if(h<.0025*s){hit=1.;break;}if(s>27.||x.y>4.4&&d.y>0.)break;s+=h*.29+.0025*s;}
if(hit>.5){vec3 x=ro+d*s;for(int i=0;i<4;i++){s+=(x.y-H(x.xz,5.))*.6;x=ro+d*s;}float e=.003*s+.004,h0=H(x.xz,7.);vec2 g=vec2(H(x.xz+vec2(e,0.),7.)-h0,H(x.xz+vec2(0.,e),7.)-h0)/e;vec3 n=normalize(vec3(-g.x,1.,-g.y));
float st=n.y+.22*(fbm(x.xz*5.)-.5),sn=smoothstep(.42,.62,st)*smoothstep(.5,1.3,h0),df=max(dot(n,L),0.),am=.5+.5*n.y;
/* a cheap shadow: is there higher ground a little way toward the sun? */
float sh=1.;for(int i=1;i<5;i++){float k=float(i)*.42;sh=min(sh,smoothstep(-.12,.16,h0+L.y*k*1.3-H(x.xz+L.xz*k,3.)));}float gl=smoothstep(.8,1.9,h0);
vec3 al=mix(vec3(.1,.1,.125)*(.7+.6*fbm(x.xz*14.)),vec3(.86,.9,1.),sn);vec3 k=al*(vec3(.17,.25,.52)*am*.95+vec3(1.9,.86,.46)*df*sh*(.25+.95*gl)+vec3(.3,.13,.16)*max(-n.z,0.)*.5);
vec3 hz=mix(vec3(.4,.4,.68),sky(normalize(vec3(d.x,.05,d.z)),L),.5);k=mix(k,hz,1.-exp(-s*s*.0034));
float fg=smoothstep(1.15,.2,x.y+.5*(fbm(x.xz*.8+vec2(T*.03,T*.01))-.5));c=mix(k,vec3(.6,.6,.84)*(.82+.3*fbm(x.xz*1.6+vec2(T*.05,0.))),fg*.93);}
else if(d.y<.03)c=mix(sky(normalize(vec3(d.x,.04,d.z)),L),c,smoothstep(-.02,.05,d.y));return tone(c*.9);}`},
stardune:{bg:"linear-gradient(160deg,transparent 58%,#c98a5a 58.4%,#5a3a3a 74%,#1a1220 90%),linear-gradient(115deg,transparent 30%,#9aa0e033 45%,#ffd9b033 50%,transparent 66%),linear-gradient(#05071a,#1c1c44 40%,#d07a50 60%,#2a1a24)",f:`
/* Dunes the way wind builds them: a long gentle climb, a knife-edge crest, then a steep slip face. */
float P(float u){float f=fract(u);return f<.72?smoothstep(0.,1.,f/.72*.5)*2.*(f/.72*.35+.65):pow(1.-(f-.72)/.28,1.35);}
float H(vec2 x){float w=vn(x*.17+3.),v=vn(x*.42+9.);float u=x.x*.13+x.y*.21+w*1.7+v*.34,A=.35+1.15*vn(x*.11+20.);return P(u)*A+.16*P(x.x*.5-x.y*.32+w*3.+v)*(1.-w)+.3*w;}
vec3 sky(vec3 d){vec3 c=mix(vec3(.95,.42,.2),vec3(.32,.15,.3),smoothstep(-.01,.13,d.y));c=mix(c,vec3(.035,.045,.13),smoothstep(.07,.36,d.y));c=mix(c,vec3(.01,.012,.045),smoothstep(.3,.8,d.y));
vec2 g=rot(-.95)*(d.xy/(d.z+.25)-vec2(.12,.42));float b=exp(-g.y*g.y*26.),n=fbm(rot(.6)*g*4.2+4.),m=fbm(rot(.4)*g*vec2(6.,10.)+n*2.5+8.),dk=smoothstep(.42,.72,m)*exp(-g.y*g.y*110.);float up=smoothstep(.06,.34,d.y);
c+=(mix(vec3(.3,.34,.72),vec3(1.,.76,.62),exp(-g.y*g.y*90.)*.8)*b*(.16+1.1*n*n)*(1.-.88*dk)*.9+stars(g*1.3)*(.85+b)+stars(g*2.6+3.)*b*.9)*up;return c;}
vec3 scene(vec2 p,vec2 q){vec3 d=normalize(vec3(p.x,p.y+.02,1.2)),L=normalize(vec3(-.72,.34,.62)),ro=vec3(T*.035,2.15,T*.02);vec3 c=sky(d);if(d.y>.12)return tone(c);float s=.8,h=0.,hit=0.;
for(int i=0;i<60;i++){vec3 x=ro+d*s;h=x.y-H(x.xz);if(h<.0015*s){hit=1.;break;}if(s>46.)break;s+=h*.6+.002*s;}if(hit<.5)return tone(mix(sky(normalize(vec3(d.x,.01,d.z))),c,smoothstep(-.02,.02,d.y)));
vec3 x=ro+d*s;for(int i=0;i<4;i++){s+=(x.y-H(x.xz))*.55;x=ro+d*s;}float e=.004*s+.004,h0=H(x.xz);vec2 g=vec2(H(x.xz+vec2(e,0.))-h0,H(x.xz+vec2(0.,e))-h0)/e;float w=fbm(x.xz*1.3),r=dot(x.xz,vec2(.8,.6))*21.+w*13.;vec2 rp=vec2(.8,.6)*cos(r)*.2*exp(-s*.17)*smoothstep(1.2,.5,length(g));
vec3 n=normalize(vec3(-g.x-rp.x,1.,-g.y-rp.y));float df=max(dot(n,L),0.),sh=1.;for(int i=1;i<9;i++){float k=float(i)*float(i)*.075;sh=min(sh,smoothstep(-.05,.09,h0+L.y*k-H(x.xz+L.xz*k)));}
float gr=h21(floor(x.xz*190.));vec3 k=vec3(.86,.55,.36)*(vec3(1.75,.83,.44)*df*sh+vec3(.13,.15,.36)*(.5+.5*n.y)+vec3(.55,.2,.13)*pow(1.-max(dot(n,-d),0.),3.)*.22)*(.93+.12*gr*exp(-s*.4)+.1*(w-.5));
k+=vec3(1.,.8,.6)*step(.996,gr)*exp(-s*.5)*df*sh*.9;return tone(mix(k,sky(normalize(vec3(d.x,.015,d.z)))*.9,1.-exp(-s*s*.0032))*1.05);}`}
});

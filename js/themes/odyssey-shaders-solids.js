/* Odyssey collection, part 2: two ray-marched 3D scenes, liquid mercury blobs and an endless neon lattice. */
Object.assign(GLS,{
mercury:{bg:"radial-gradient(circle at 42% 45%,#f4f6ff,#9aa3b8 18%,#2a2d38 34%,transparent 46%),radial-gradient(circle at 62% 58%,#dfe4f0,#5a6070 20%,transparent 32%),#07080c",f:`
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float M(vec3 p){float t=T*.22,d=length(p-vec3(.1*sin(t),0.,0.))-.46;for(int i=0;i<5;i++){float f=float(i);
vec3 c=vec3(sin(t*(.7+f*.13)+f*2.1)*(.5+E.x*.85),cos(t*(.6+f*.11)+f*1.3)*.52,sin(t*(.5+f*.17)+f)*.4);d=sm(d,length(p-c)-.24-.08*sin(f*3.),.42);}
return d+.012*sin(p.x*5.+t*4.)*sin(p.y*4.-t*3.);}
/* A dark photo studio around the metal: two soft boxes, a thin strip light, a pink and a blue lamp and a faintly lit floor. */
vec3 env(vec3 d){float y=d.y;vec3 c=mix(vec3(.06,.055,.09),vec3(.36,.38,.48),smoothstep(-.2,.9,y));c=mix(c,vec3(.13,.1,.2)*(1.-.6*smoothstep(-.1,-1.,y)),smoothstep(.03,-.06,y));
vec2 a=vec2(d.x+.35*d.z,y);c+=vec3(1.,.98,.96)*smoothstep(.42,.3,abs(a.x+.25))*smoothstep(.2,.1,abs(y-.62))*2.3+vec3(.8,.88,1.)*smoothstep(.1,.03,abs(a.x-.78))*smoothstep(.55,.3,abs(y-.1))*1.3;
c+=vec3(1.)*smoothstep(.035,.0,abs(y+.32))*smoothstep(.9,.2,abs(d.x))*.35;return c+vec3(1.,.2,.6)*pow(max(dot(d,normalize(vec3(-1.,.05,.15))),0.),7.)*1.5+vec3(.15,.6,1.)*pow(max(dot(d,normalize(vec3(1.,-.15,.1))),0.),7.)*1.5;}
vec3 scene(vec2 p,vec2 q){vec3 ro=vec3(0.,0.,-3.4),rd=normalize(vec3(p,1.5));float s=1.9,mn=9.,ms=3.;for(int i=0;i<48;i++){float d=M(ro+rd*s);if(d/s<mn){mn=d/s;ms=s;}if(d<.00012*s||s>5.2)break;s+=d*.92;}
vec3 b=vec3(.014,.013,.024)+vec3(.09,.05,.16)*exp(-dot(p,p)*2.2)+vec3(.3,.22,.55)*exp(-max(mn,0.)*16.)*.12;float px=1./(min(R.x,R.y)*1.5),cv=smoothstep(px*1.6,px*.2,mn);if(cv<=0.)return b;
vec3 x=ro+rd*ms;vec2 e=vec2(.004,-.004);vec3 n=normalize(e.xyy*M(x+e.xyy)+e.yyx*M(x+e.yyx)+e.yxy*M(x+e.yxy)+e.xxx*M(x+e.xxx));float nv=max(dot(-rd,n),0.);vec3 r=reflect(rd,n);
float oc=clamp(.35+M(x+r*.35)*2.2,.3,1.);return mix(b,tone(env(r)*mix(vec3(.86,.88,.93),vec3(1.),pow(1.-nv,4.))*oc*.95),cv);}`},
lattice:{bg:"repeating-linear-gradient(0deg,transparent 0 46px,#ff3df266 46px 48px),repeating-linear-gradient(90deg,transparent 0 46px,#3df2ff55 46px 48px),radial-gradient(circle,#2a0a40,#05010c 70%)",f:`
/* Solid neon tubes: each ray is stepped to the first tube it hits, picking up a soft halo from every tube it passes on the way. */
vec3 hue(vec2 k){float h=h21(k+3.);return mix(vec3(.05,.62,1.),vec3(1.,.07,.68),smoothstep(.35,.65,h));}
float pulse(vec2 k,float al){return .45+3.2*pow(.5+.5*sin(al*1.1-T*1.5+h21(k+3.)*20.),40.);}
vec3 scene(vec2 p,vec2 q){float t=T*.2;vec3 ro=vec3(0.,0.,t*1.6),rd=normalize(vec3(p,.95));rd.xy=rot(t*.1)*rd.xy;rd.xz=rot(.3*sin(t*.23))*rd.xz;rd.yz=rot(.18*sin(t*.31+1.))*rd.yz;
float s=.3;vec3 g=vec3(0.),c=g;for(int i=0;i<44;i++){vec3 x=ro+rd*s,a=abs(mod(x,2.)-1.),k=floor(x*.5),l=vec3(dot(a.yz,a.yz),dot(a.xz,a.xz),dot(a.xy,a.xy));float m=min(l.x,min(l.y,l.z)),d=sqrt(m)-.013,st=max(d*.92,.01+.002*s),fg=exp(-s*.3);
bool X=m==l.x,Y=m==l.y;vec2 id=X?k.yz:Y?k.xz+17.:k.xy+31.;if(d<.0012*s+.002){vec3 h=hue(id)*pulse(id,X?x.x:Y?x.y:x.z);c=(h*1.6+vec3(.75)*dot(h,vec3(.4)))*fg;break;}
/* the halo fades out before the next tube takes over, so nothing jumps where two are equally near */
if(m<.36)g+=hue(id)*pulse(id,X?x.x:Y?x.y:x.z)*(.006/(m+.012)-.0161)*st*fg;s+=st;if(s>14.)break;}
return tone(c*1.35+g*1.15+vec3(.008,.0,.022)+vec3(.05,.01,.09)*exp(-dot(p,p)*5.));}`}
});

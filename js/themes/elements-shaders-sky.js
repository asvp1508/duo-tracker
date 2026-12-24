/* Elements collection, part 1: the sky at its wildest (total eclipse, thunderhead). Same engine as the Infinity and Odyssey themes:
   GLH header + one scene() per theme. */
Object.assign(GLS,{
eclipse:{bg:"radial-gradient(circle at 50% 42%,#000 0 13%,#fff 13.6%,#bcd2ff88 16%,#7f9fe033 28%,transparent 48%),linear-gradient(#04060f 60%,#2a1a2c 84%,#c4622e 96%,#1a0a08)",f:`
/* The corona is laid out on (angle, log of distance), with the angle pulled toward the sun's equator further out, the way real streamers bend. */
vec3 scene(vec2 p,vec2 q){vec2 d=rot(.35)*(p-vec2(0.,E.y*.2));float R0=.165,r=length(d)/R0,l=log(max(r,1.)),a=atan(d.y,d.x);float b=a-.42*sin(2.*a)*(1.-exp(-l*1.6)),A=b/6.2832+.5,eq=cos(a)*cos(a);
vec3 c=mix(vec3(.028,.045,.1),vec3(.006,.01,.03),smoothstep(-.2,.6,p.y))+stars(p*1.15)*smoothstep(1.4,3.2,r)*.8;
float n=pf(vec2(A*9.,l*.8-T*.012),9.),m=pf(vec2(A*34.+n*1.5,l*1.3-T*.03),34.),f=pf(vec2(A*120.+m*2.,l*2.2-T*.05),120.);
float len=mix(4.6,2.1,eq*.55+n*.62),co=exp(-l*len)*(.3+1.5*n*n+.9*(m-.4)+.55*(f-.45)*exp(-l*.6));co=max(co,0.)*smoothstep(4.2,1.,l*2.2);
float out1=smoothstep(.994,1.006,r);c+=(vec3(.8,.89,1.)*co*1.5+vec3(1.,.97,.93)*exp(-(r-1.)*13.)*.95)*out1;
float pr=pn(vec2(A*46.,2.),46.)*pn(vec2(A*17.,T*.02),17.);c+=vec3(1.,.16,.3)*(exp(-(r-1.)*85.)*.9+smoothstep(.36,.6,pr)*exp(-(r-1.)*26.)*(.5+m)*1.6)*out1;
/* the last bead of sunlight: it swells and shrinks slowly, never flashes */
vec2 s=d-R0*vec2(cos(.95),sin(.95));float e=length(s),k=.45+.55*pow(.5+.5*sin(T*.16),3.);vec2 u=rot(.5)*s;float ry=exp(-abs(u.x)*150.)*exp(-abs(u.y)*9.)+exp(-abs(u.y)*150.)*exp(-abs(u.x)*9.);
vec3 bd=vec3(1.,.96,.88)*k*(exp(-e*e*5200.)*3.+.0011/(e*e+.0011)*.9+ry*.55+exp(-e*7.)*.16);
float hz=p.y+E.y,g=exp(-hz*5.2);c+=vec3(1.,.4,.14)*g*.62+vec3(.55,.16,.26)*exp(-hz*2.6)*.24;c*=1.-.45*g*fbm(vec2(p.x*2.5+T*.006,hz*16.));c=mix(vec3(.011,.014,.022)*(.45+1.1*fbm(d*26.)),c,out1)+bd*mix(.35,1.,out1);
float h1=.06+.1*fbm(vec2(p.x*1.7+2.,3.)),h2=.015+.085*fbm(vec2(p.x*2.6+9.,8.))+.006*vn(vec2(p.x*60.,1.));c=mix(vec3(.1,.035,.045),c,smoothstep(-.002,.002,hz-h1));c=mix(vec3(.012,.007,.013),c,smoothstep(-.002,.002,hz-h2));return tone(c);}`},
thunder:{bg:"radial-gradient(40% 30% at 38% 40%,#b9c4ff77,transparent),radial-gradient(70% 50% at 60% 30%,#3a3f78aa,transparent),linear-gradient(#070914,#171b38 60%,#2a2540 80%,#04050a 82%)",f:`
/* The storm is one shape, soft at the skin and thick inside: a wide base, piled-up towers and a flat anvil, grown over with round billows. Lightning is a lamp inside it,
   so the thin edges light up and the thick middle stays dark. Flashes are slow swells about three seconds apart, kept gentle on the eyes. */
float fl(float k){float t=T/3.4+k*.37,i=floor(t),f=fract(t);return step(.3,h21(vec2(i,k)))*smoothstep(0.,.07,f)*exp(-f*4.2)*(.8+.2*cos(f*34.));}
vec3 at(float k){float i=floor(T/3.4+k*.37);return vec3((h21(vec2(i,k+3.))-.5)*6.,1.9+2.*h21(vec2(i,k+5.)),7.9);}
float el(vec3 x,vec3 c,vec3 r){return (length((x-c)/r)-1.)*min(r.x,min(r.y,r.z));}
float sm(float a,float b){float h=max(.5-abs(a-b),0.)*2.;return min(a,b)-h*h*.125;}
float D(vec3 x,float o){float d=el(x,vec3(0.,1.85,9.6),vec3(9.,.75,2.4));d=sm(d,el(x,vec3(-.6,3.,9.4),vec3(2.1,1.9,1.8)));d=sm(d,el(x,vec3(1.7,2.5,8.9),vec3(1.3,1.2,1.2)));d=sm(d,el(x,vec3(-3.4,2.3,9.2),vec3(1.5,1.1,1.3)));d=sm(d,el(x,vec3(4.6,2.5,10.),vec3(1.7,1.35,1.4)));d=sm(d,el(x,vec3(.3,4.75,9.9),vec3(4.8,.5,2.4)));
if(d>1.)return d-.72;/* far off: skip the billows */
float low=smoothstep(1.15,1.9,x.y);vec3 y=x*vec3(1.,1.1,1.)+vec3(T*.012,-T*.02,0.);float n=abs(n3(y*1.05)*2.-1.)*.6+abs(n3(y*2.2+4.)*2.-1.)*.27;if(o>.5)n+=abs(n3(y*4.9+9.)*2.-1.)*.15+abs(n3(y*10.7+2.)*2.-1.)*.075+n3(y*21.)*.03;else n+=.11;return max(d-(n-.36)*(.2+.72*low),1.12+.16*n-x.y);}
float bolt(vec2 p,float x0,float s){float y=p.y,w=(vn(vec2(y*7.,s))-.5)*.2+(vn(vec2(y*21.,s+3.))-.5)*.07+(vn(vec2(y*63.,s+7.))-.5)*.022;return abs(p.x-x0-w);}
vec3 scene(vec2 p,vec2 q){float hy=p.y+E.y*.62;vec3 rd=normalize(vec3(p.x,hy,1.25));float F1=fl(1.),F2=fl(2.),F3=fl(5.);vec3 A=at(1.),B=at(2.);
vec3 c=mix(vec3(.2,.14,.23),vec3(.018,.024,.06),smoothstep(-.02,.5,hy))+stars(p*1.2)*smoothstep(.4,.8,hy)*.7+vec3(.1,.12,.25)*(F1+F2)*exp(-hy*2.5)*.35;c+=vec3(.2,.22,.36)*smoothstep(.5,.85,fbm(vec2(p.x*1.3+T*.004,hy*4.)))*.22;
if(hy>0.){float s=6./rd.z,al=1.;vec3 sum=vec3(0.),fA=vec3(.7,.75,1.),L=normalize(vec3(-.6,.62,-.5));for(int i=0;i<58;i++){vec3 x=rd*s;if(x.z>12.8||al<.03)break;float d=D(x,1.);if(d>.13){s+=d*.62;continue;}
float a=smoothstep(.1,-.3,d),st=.085+.05*(1.-al);if(a>.004){a=1.-exp(-a*st*34.);float sh=clamp((D(x+L*.3,0.)-d)*1.75+.42,0.,1.),h=smoothstep(1.,4.6,x.y);vec3 u=x-A,v=x-B;float ib=F1/(.3+dot(u,u)*.62)+F2/(.3+dot(v,v)*.62);
vec3 k=vec3(.42,.47,.74)*sh*sh*(.13+.95*h)+vec3(.022,.026,.065)+vec3(.36,.17,.2)*exp(-(x.y-1.)*1.7)*.42*(1.2-sh)+fA*ib*(.3+1.25*sh)*1.35;k=mix(k,c,smoothstep(8.5,13.5,x.z)*.55);sum+=k*a*al;al*=1.-a;}
s+=st*(i<1?h21(gl_FragCoord.xy):1.);}c=c*al+sum;
float base=.155,x0=(h21(vec2(floor(T/3.4+5.*.37),21.))-.5)*E.x*1.1,s0=floor(T/3.4+5.*.37);
if(hy<base+.05){float b=bolt(vec2(p.x,hy),x0,s0),b2=bolt(vec2(p.x+(base*.7-hy)*.7,hy),x0,s0+9.);float w=smoothstep(base+.05,base-.02,hy);c+=vec3(.78,.82,1.)*F3*w*(exp(-b*b*4e5)*3.+.0035/(b+.004)*.5+(exp(-b2*b2*9e5)*1.4+.001/(b2+.004)*.4)*step(hy,base*.7));}
float rn=vn(vec2(p.x*70.+hy*16.,hy*3.+T*2.2))*vn(vec2(p.x*3.+T*.02,1.));c=mix(c,vec3(.1,.1,.17)+vec3(.3,.32,.5)*(F1+F3)*.4,smoothstep(.2,.02,hy)*rn*.7);}
float g=.012+.03*fbm(vec2(p.x*3.,4.))+.004*vn(vec2(p.x*70.,1.));float y=max(g-hy,0.);vec3 land=vec3(.008,.01,.02)+vec3(.16,.18,.32)*(F1+F2+F3)*exp(-y*9.)*fbm(vec2(p.x/(y+.06),1./(y+.05))*1.3)*.8;return tone(mix(land,c,smoothstep(-.0015,.0015,hy-g))*1.25);}`}
});

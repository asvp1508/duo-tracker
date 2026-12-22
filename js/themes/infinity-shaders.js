/* Infinity collection, part 1: things you could touch (satin, ink in water, an amethyst geode, a glass kaleidoscope, rain on a window).
   One scene() per theme; the shared helpers are in infinity-shader-common.js. */
const GLS={
silk:{bg:"radial-gradient(70% 60% at 30% 30%,#5e1a38,transparent),radial-gradient(60% 50% at 80% 80%,#a3164a66,transparent),#0d0207",f:`
float fold(vec2 p,float t){p+=.55*vec2(sin(p.y*.9+t*.7),sin(p.x*.8-t*.6));float w=p.x*1.5+.9*sin(p.y*.8+t*.4)+.5*sin(p.y*1.9-p.x*.5);
float a=abs(sin(w)),b=abs(sin(w*1.7+p.y*.7+t*.3));return .85*sqrt(a*a+.03)+.38*sqrt(b*b+.02)+.16*sin(w*3.1+p.y*2.+t*.5)+.05*sin(p.y*6.+w*5.);}
vec3 scene(vec2 p,vec2 q){float t=T*.16;p=rot(.5)*p*2.5;vec2 e=vec2(.012,0.);float h=fold(p,t);
vec2 g=vec2(fold(p+e.xy,t)-h,fold(p+e.yx,t)-h)/e.x;vec3 n=normalize(vec3(-g*.75,1.)),L=normalize(vec3(-.5,.45,.75)),V=vec3(0.,0.,1.),H=normalize(L+V);
/* Satin shines along its threads, so the highlight stretches one way instead of being a round plastic spot. */
vec3 th=normalize(vec3(n.z,0.,-n.x));float s=dot(th,H),an=pow(max(1.-s*s,0.),14.)*max(dot(n,L),0.),d=max(dot(n,L),0.),f=pow(1.-n.z,2.);
float ao=smoothstep(.1,1.05,h);vec3 c=mix(vec3(.035,.003,.014),vec3(.46,.05,.17),d*ao);c+=vec3(.95,.38,.5)*pow(an,2.)*.42*ao+vec3(1.,.8,.82)*pow(max(dot(n,H),0.),60.)*.28*ao+vec3(.4,.06,.2)*f*.35*ao;
return c*(.97+.05*sin(p.x*170.)*sin(p.y*170.));}`},
ink:{bg:"radial-gradient(45% 40% at 30% 40%,#2ad8d066,transparent),radial-gradient(40% 35% at 70% 65%,#e04aa666,transparent),#020405",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.035;vec2 w=p*1.25+vec2(0.,-t*.6);vec2 a=vec2(fbm(w+vec2(0.,t)),fbm(w+vec2(5.2,1.3)-t*.7));
vec2 b=vec2(fbm(w+2.6*a+vec2(1.7,9.2)+t*.5),fbm(w+2.6*a+vec2(8.3,2.8)-t*.4));vec2 x=w+2.8*b;float f=fbm(x),lit=clamp((f-fbm(x+vec2(-.09,.11)))*4.+.75,.25,1.4);
float dn=smoothstep(.16,.56,f+.2*(a.y-.5)),k=smoothstep(.38,.62,b.x+.5*(a.x-.5)),g=smoothstep(.52,.7,b.y);
vec3 c=mix(vec3(.0,.42,.5),vec3(.72,.05,.42),k);c=mix(c,vec3(1.,.55,.22),g*.55*k);c=mix(c,vec3(.12,.12,.55),smoothstep(.6,.35,b.y)*.6);
float th=pow(1.-abs(f*2.-1.),9.);return vec3(.006,.012,.022)+c*(dn*.8+.06)*lit+mix(c,vec3(1.),.4)*th*dn*.28;}`},
geode:{bg:"radial-gradient(circle at 50% 50%,#3a1a66 0 18%,#c58bff 19% 21%,#7c3fc4 22% 27%,#e8d8ff 28% 29%,#4b2a7a 30% 40%,#07040d 55%)",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.1,rr=length(p*vec2(.8,1.))+.16*fbm(p*2.6+3.)-.08;vec3 L=normalize(vec3(.75*cos(t*2.),.75*sin(t*1.6),.8)),c;
if(rr>.46){float k=rr-.46,y=k*15.+fbm(p*3.5)*1.4;float b=vn(vec2(y*1.3,2.)),b2=vn(vec2(y*4.7,7.)),gr=fbm(p*26.);
c=mix(vec3(.05,.025,.11),vec3(.36,.2,.56),smoothstep(.25,.75,b));c=mix(c,vec3(.74,.62,.9),smoothstep(.62,.85,b2)*.5);c=mix(c,vec3(.5,.26,.3),smoothstep(.65,.9,vn(vec2(y*.7,11.)))*.4);
c*=(.72+.5*gr)*smoothstep(1.35,.1,k*1.5);c=mix(vec3(.82,.76,.95)*(.55+.5*gr),c,smoothstep(.0,.03,k));return c*.62;}
/* Each cell is one crystal point seen from above: six faces rising to an off-centre tip, every face catching the light differently. */
float sc=9.+7.*(.46-rr);vec2 x=p*sc;vec3 v=vor(x);vec2 r=h22(v.yz+31.),d=x-(v.yz+h22(v.yz))-(r-.5)*.3;float an=atan(d.y,d.x)/1.0472+r.x*6.,fc=floor(an),fr=abs(fract(an)-.5)*2.;
float ca=(fc+.5-r.x*6.)*1.0472;vec3 n=normalize(vec3(vec2(cos(ca),sin(ca))*.75+(r-.5)*.7+p*-.8,.85));float df=max(dot(n,L),0.),sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),18.);
float ins=fbm(x*2.2+n.xy*3.),dp=smoothstep(.0,.46,rr);c=mix(vec3(.05,.012,.14),vec3(.5,.22,.9),df*df*(.5+.8*ins));c+=vec3(.75,.35,1.)*pow(1.-length(d)*.8,3.)*step(length(d),1.25)*.22+vec3(1.,.9,1.)*sp*.85;
c+=vec3(.8,.65,1.)*smoothstep(.93,1.,fr)*.16*(.3+df);c*=.25+.75*smoothstep(0.,.13,v.x);float tw=pow(max(sin(T*.9+r.y*60.),0.),50.);c+=vec3(1.,.95,1.)*tw*exp(-dot(d,d)*90.)*1.2;
return c*(.3+.85*dp)*smoothstep(.47,.42,rr)+vec3(.8,.7,1.)*smoothstep(.42,.46,rr)*.25;}`},
kaleido:{bg:"repeating-conic-gradient(from 0deg at 50% 50%,#c77dff44 0 11.25deg,#ffa95e33 11.25deg 22.5deg),radial-gradient(circle,#07030c 0 8%,transparent 60%),#07030c",f:`
/* A real kaleidoscope: tumbling pieces of coloured glass between mirrors, two sheets deep, with bright bevelled edges. */
vec3 glass(vec2 x,float k){vec3 v=vor(x);float h=h21(v.yz+k),l=h21(v.yz+k+5.);vec3 c=h<.3?vec3(.3,.1,.95):h<.52?vec3(.95,.16,.55):h<.7?vec3(.08,.62,.8):h<.86?vec3(.62,.16,.95):vec3(1.,.62,.2);
c*=.16+.9*l*l;vec2 d=x-v.yz-h22(v.yz);c*=.75+.6*clamp(dot(d,vec2(.6,.8)),-.6,.8);return c*smoothstep(.0,.05,v.x)+vec3(1.,.82,.55)*smoothstep(.07,.03,v.x)*smoothstep(.0,.02,v.x)*.35;}
vec3 scene(vec2 p,vec2 q){float t=T*.05,r=length(p),s=3.14159/6.,a=atan(p.y,p.x)+t*.25;a=abs(mod(a,2.*s)-s);vec2 z=vec2(cos(a),sin(a))*r;
float m=.62;z.x=abs(mod(z.x+t*.12,2.*m)-m);vec2 y=rot(t*.35)*(z-vec2(.3,.1));
vec3 A=glass(y*9.+vec2(t,t*.6),1.),B=glass(rot(-t*.6)*z*5.+vec2(4.-t*.5,2.),9.);vec3 c=A*(.45+B)+B*B*.55;
float seam=smoothstep(.012,.0,min(a,s-a)*r);c*=1.-.35*seam;return c*(.3+.75*exp(-r*r*1.6))*.85+vec3(1.,.75,.5)*.05*exp(-r*9.);}`},
rainglass:{bg:"radial-gradient(circle at 20% 70%,#ffad5c88 0 5%,transparent 6%),radial-gradient(circle at 55% 80%,#ff5c7a77 0 7%,transparent 8%),radial-gradient(circle at 80% 65%,#5cb4ff66 0 5%,transparent 6%),radial-gradient(circle at 38% 58%,#ffe6c255 0 4%,transparent 5%),linear-gradient(#04050a,#140c12)",f:`
/* Far city lights out of focus: soft discs, slightly brighter at the rim, denser near the street. */
vec3 lt(float h){return h<.36?vec3(1.,.5,.16):h<.56?vec3(1.,.16,.2):h<.76?vec3(.25,.6,1.):vec3(1.,.86,.62);}
vec3 bok(vec2 u,float s,float k){vec2 g=u*s+vec2(k*3.1,k*1.7),id=floor(g),f=fract(g)-.5;float h=h21(id+k*11.),on=step(.42,h21(id+7.1+k))*smoothstep(.3,-.3,id.y/s);vec2 o=(h22(id+k)-.5)*.4;
float rd=.2+.1*h21(id+3.),d=length(f-o);return lt(h)*smoothstep(rd,rd-.05,d)*(.55+.45*smoothstep(rd*.2,rd,d))*on*(.85+.15*sin(T*.7+h*50.));}
vec3 glow(vec2 u){return mix(vec3(.02,.03,.065),vec3(.12,.06,.06),smoothstep(.35,-.6,u.y))+vec3(.12,.05,.12)*fbm(u*2.+4.)*smoothstep(.5,-.4,u.y);}
vec3 bk(vec2 u){return glow(u)+bok(u,2.3,0.)*.55+bok(u,3.9,1.)*1.2+bok(u,6.1,2.)*1.5;}
/* One layer of drops: xy = direction from the centre scaled to the rim, z = cover. Big ones slide, small ones sit still. */
vec3 slide(vec2 u,float sc,float k){vec2 C=vec2(5.,1.7)*sc,s=u*C+k;float cx=floor(s.x);s.y+=T*.035+h21(vec2(cx,k))*7.;vec2 id=vec2(cx,floor(s.y)),f=fract(s);float n=h21(id+k),m=h21(id+k+5.);
float ph=fract(T*(.03+.03*n)+m),y=.86-.7*(ph-.09*sin(ph*18.85)),x=.5+(n-.5)*.5+.06*sin(f.y*9.+n*20.)*step(y,f.y);vec2 d=(f-vec2(.5+(n-.5)*.5,y))/C;d.y*=.82;float R0=(.016+.017*m)/sc*(.02+smoothstep(0.,.07,ph)*smoothstep(1.,.93,ph)),l=length(d)/R0,on=step(.45,m);
float tr=smoothstep(R0*.55,R0*.3,abs(f.x-x)/C.x)*step(y,f.y)*smoothstep(1.,y,f.y)*on;float w=smoothstep(1.,.86,l)*on;return w>.01?vec3(d/R0,w):vec3((f.x-x)/C.x/R0*1.2,0.,tr*.4);}
vec3 dots(vec2 u,float s,float k){vec2 g=u*s+k,id=floor(g),f=fract(g)-.5;float h=h21(id+k),r=.09+.24*h*h;vec2 d=f-(h22(id+2.)-.5)*(1.-2.*r);d.x*=.92+.2*h;float l=length(d)/r;return vec3(d/r,smoothstep(1.,.8,l)*step(.45,h21(id+k+9.)));}
vec3 scene(vec2 p,vec2 q){vec3 a=slide(p,.8,0.),b=slide(p,1.4,13.),s=dots(p,7.,3.),v=dots(p,17.,8.);vec3 m=a.z>.01?a:b.z>.01?b:s.z>.01?s:v;m.xy/=max(1.,length(m.xy));
vec3 fog=bk(p)*.62+vec3(.02,.025,.04);float l=min(length(m.xy),1.),z=sqrt(1.-l*l);vec3 lc=lt(h21(floor(p*2.6)));vec3 thru=mix(vec3(.015,.02,.045),mix(vec3(.3,.19,.17),lc*.75,.45),smoothstep(-.35,.95,m.y+.25*m.x))*(.3+.8*z)+lc*.3*smoothstep(.55,.95,l)*smoothstep(1.,.9,l)*smoothstep(.1,-.8,m.y);thru+=vec3(.8,.88,1.)*(smoothstep(.75,.95,dot(m.xy,vec2(-.55,.78)))*.35*smoothstep(1.,.85,l)+pow(max(dot(vec3(m.xy,z),normalize(vec3(-.42,.55,.72))),0.),70.)*.8);
return mix(fog,thru,m.z);}`}
};

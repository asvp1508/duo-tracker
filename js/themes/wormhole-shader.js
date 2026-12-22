/* Wormhole (Odyssey "tunnel"): you fly down a twisting tube of light towards the far mouth, which shows another galaxy bent by gravity.
   The walls are drawn on (angle, log of distance), so detail keeps its shape from the centre to the corners instead of smearing into jagged
   bolts, and the noise repeats exactly once around the circle, so there is no seam. pn = that wrapping noise, pf = four layers of it. */
GLS.tunnel={bg:"radial-gradient(circle,#dff6ff 0 1%,#1a2a66 3% 7%,#8fe6ff 8.5%,#2a5cd8 13%,#3a1f8a 28%,#1a0b40 52%,#060212 85%)",f:`
float pn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,n),b=mod(i.x+1.,n);
return mix(mix(h21(vec2(a,i.y)),h21(vec2(b,i.y)),f.x),mix(h21(vec2(a,i.y+1.)),h21(vec2(b,i.y+1.)),f.x),f.y);}
float pf(vec2 p,float n){float s=0.,a=.53;for(int i=0;i<4;i++){s+=a*pn(p,n);p=p*2.+vec2(0.,7.3);n*=2.;a*=.5;}return s;}
float dash(float a,float l,float n,float sp,float k){vec2 g=vec2(a*n,l*n*.045+T*sp);g.y+=h21(vec2(mod(floor(g.x),n),k))*9.;
vec2 id=vec2(mod(floor(g.x),n),floor(g.y)+k*31.),f=fract(g);float h=h21(id+4.);
float x=abs(f.x-.3-.4*h21(id)),y=smoothstep(0.,.12,f.y)*pow(max(1.-f.y,0.),3.);
return step(.84,h)*exp(-x*x*(900.+2600.*f.y))*y*2.2;}
vec3 mouth(vec2 m){float r=length(m);vec2 s=m*(1.+.9*r*r*r);vec3 c=vec3(.02,.035,.1)+vec3(.05,.12,.3)*r*r+stars(s*.55+3.)*1.5;
vec2 g=rot(.5)*s;g.y*=2.1;float d=length(g),sw=atan(g.y,g.x)*2.+log(d+.02)*4.5-T*.12;
c+=mix(vec3(.45,.6,1.),vec3(1.,.6,.85),d)*(.25+.75*pow(.5+.5*cos(sw),2.))*exp(-d*2.6)*1.7;return c+vec3(1.,.9,.75)*exp(-d*8.)*1.6;}
vec3 scene(vec2 p,vec2 q){vec2 sway=vec2(sin(T*.13),cos(T*.1))*.075;p-=sway*exp(-dot(p,p)*2.2);
float r=max(length(p),.002),l=-log(r),a=atan(p.y,p.x)/6.2832,tw=a+l*.17+T*.006;const float M=.115;
float w=pf(vec2(tw*5.,l*1.1+T*.1),5.),f=pf(vec2(tw*7.+w*1.6,l*1.5+T*.24+w),7.);
float g=pf(vec2((tw+l*.05)*14.+f*2.2,l*2.2+T*.4),14.),v=1.-abs(g*2.-1.);
float glow=exp(-(r-M)*3.4),body=smoothstep(.22,.8,f);
vec3 A=vec3(.16,.72,1.),B=vec3(.36,.22,.95),C=vec3(.95,.24,.78),h=mix(mix(A,B,smoothstep(.1,.42,r+w*.18-.08)),C,smoothstep(.42,.95,r*.7+f*.5));
vec3 c=vec3(.016,.008,.045)+h*body*body*(.42+glow*1.1)+mix(h,vec3(.85,.93,1.),.35)*pow(v,7.)*(.2+body)*(.34+glow*.9);
float near=smoothstep(M,.5,r);c+=vec3(.75,.88,1.)*(dash(a,l,40.,.4,1.)+dash(a+.013,l,76.,.6,2.)*.7)*(.15+.85*near);
float e=r/M;vec3 rim=vec3(.55,.85,1.);if(e<1.)c=mix(mouth(p/M),c,smoothstep(.93,1.,e));
float o=abs(e-1.);return c+rim*(.05/(o*o*14.+.05)*.75+exp(-o*2.2)*.22*step(1.,e));}`};

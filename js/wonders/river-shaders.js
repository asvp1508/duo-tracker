/* Lantern river, the valley: night sky, the mountains (img/wonders/valley.webp, rendered in 3D from art/wonders/valley.py) and water
   that mirrors them. F is how many picture dots one unit of view covers, H the horizon line, both from the top left. */
const RV_COMMON=`uniform vec2 R;uniform float T,F,H,Z;const float CAM=1.45;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
/* slope of the water at a spot; ripples too small to see at that distance are left out, so far water never shimmers */
vec2 wave(vec2 w,float px){vec2 s=vec2(0.);float a=1.,f=1.15;vec2 d=vec2(.35,.94);for(int i=0;i<6;i++){float k=smoothstep(.55,.12,px*f);if(k<=0.)break;vec2 q=w*f*vec2(.62,1.)+d*T*(.42+.10*float(i));float e=.18,n=vn(q);s+=vec2(vn(q+vec2(e,0.))-n,vn(q+vec2(0.,e))-n)/e*a*k;a*=.72;f*=1.93;d=mat2(.76,.65,-.65,.76)*d;}return s;}
const vec3 MIST=vec3(.105,.170,.285);`;
const RV_BACK=RV_COMMON+`uniform sampler2D A;out vec4 o;const vec2 MO=vec2(-.125,.268);
vec3 grad(float e){return mix(vec3(.105,.175,.32),mix(vec3(.035,.066,.155),vec3(.007,.012,.036),smoothstep(.16,.75,e)),smoothstep(0.,.24,e));}
vec3 moon(vec2 d,float soft){float r=length((d-MO)*vec2(1.,1.)),k=.0225,m=smoothstep(k+soft,k-soft,r);vec3 c=vec3(0.);if(m>0.){vec2 q=(d-MO)/k;float sea=fb(q*1.5+4.)*.75+.25*fb(q*5.);c=vec3(1.,.965,.88)*(1.12-.62*smoothstep(.40,.66,sea))*(1.-.22*dot(q,q)*step(r,k));}
return c*m+vec3(.62,.74,1.)*(.30*exp(-r*26.)+.10*exp(-r*7.));}
vec3 stars(vec2 d){vec3 c=vec3(0.);for(int i=0;i<3;i++){float s=46.+58.*float(i);vec2 g=d*s+float(i)*17.3,id=floor(g),f=fract(g)-.5-(vec2(h1(id+3.),h1(id+8.))-.5)*.8;float b=h1(id+11.+float(i)),px=F/s,r=length(f)*px,z=(.42+1.0*pow(b,14.))*max(1.,F/1300.);
c+=mix(vec3(.72,.83,1.),vec3(1.,.85,.68),h1(id+1.))*exp(-r*r/(z*z))*step(.66,h1(id))*(.10+1.25*pow(b,7.))*(.82+.18*sin(T*(1.+2.*b)+b*50.));}return c;}
vec3 sky(vec2 d,bool fine){float e=max(d.y,0.);vec3 c=grad(e);float a=d.x*.80+d.y*.60-.44,band=exp(-a*a*20.);if(band>.01){float n=fb(d*5.5+2.),m=fine?fb(d*13.+9.):.5;c+=band*(vec3(.115,.125,.20)*smoothstep(.28,.85,n)+vec3(.10,.07,.085)*smoothstep(.45,.8,n*m*2.2))*smoothstep(.06,.30,e);}
if(fine)c+=stars(d)*smoothstep(.02,.16,e)*(1.+band*.8);return c+moon(d,fine?1.2/F:.006);}
vec4 hill(vec2 d,float b){return texture(A,vec2(.5+d.x/1.534,1.-d.y/.3835),b)*step(0.,d.y)*step(d.y,.3835);}
void main(){vec2 p=vec2(gl_FragCoord.x-.5*R.x,R.y-gl_FragCoord.y),d=vec2(p.x,H-p.y)/F;vec3 c;
if(d.y>=0.){vec4 h=hill(d,0.);c=h.rgb;if(h.a<.998)c+=sky(d,true)*(1.-h.a);}
else{float z=CAM/max(-d.y,1e-4),px=z*z/CAM/F;vec2 w=vec2(d.x*z,z+Z),n=wave(w,min(px,z/F*6.))*mix(.62,1.,smoothstep(3.,14.,z));float far=1./(1.+z*.05);
vec2 r=vec2(d.x+n.x*.045,max(.0015,-d.y*.92+abs(n.y)*.05*(.35+far)+n.y*.045));vec4 h=hill(r,1.2);vec3 s=h.rgb;if(h.a<.998)s+=sky(r,false)*(1.-h.a);
float cs=-d.y/sqrt(1.+dot(d,d)),fr=.03+.97*pow(1.-cs,4.);c=mix(vec3(.004,.011,.024),s*vec3(.80,.90,1.),clamp(fr,0.,1.));
/* the moon's path: glitter where a ripple happens to face it */
float mx=abs(d.x+n.x*.30-MO.x*(1.+.15*n.y)),gl=smoothstep(.10,.0,mx)*smoothstep(.10,.62,n.y+.35*n.x+.18)*exp(-pow((d.x-MO.x)*5.,2.));c+=vec3(.80,.88,1.)*gl*(.10+.55*smoothstep(-.55,0.,d.y))*.8;
c=mix(c,MIST*1.05,.80*smoothstep(26.,240.,z));}
/* mist lying on the far water, drifting */
float m=exp(-pow(abs(d.y-.003)*26.,1.15));if(m>.002)m*=.55+.6*fb(vec2(d.x*7.+T*.012,d.y*34.-T*.006));c=mix(c,MIST*1.25,max(min(.85,m*.78),.96*exp(-pow(d.y*F/(F*.0045),2.))));
c*=1.-.32*pow(length((gl_FragCoord.xy/R-.5)*vec2(1.,.9))*1.25,2.4);c+=(h1(gl_FragCoord.xy+fract(T))-.5)/200.;o=vec4(c,1.);}`;

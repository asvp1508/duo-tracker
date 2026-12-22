/* Lantern river, the lanterns: one flat card each, showing a real 3D render (img/wonders/lanterns.webp, thirty-two angles over a quarter turn)
   that blends between angles as it slowly spins. Drawn twice: first its broken-up reflection (M=0), then the lantern and its glow (M=1).
   i = across, away, size, turn. j = seed, how lit, kind (0 yours, 1 your duo's, 2 small lamp), visibility. */
const RV_LAN_V=`layout(location=0) in vec4 i;layout(location=1) in vec4 j;uniform vec2 R;uniform float T,F,H,Z,M;out vec2 l;flat out vec4 k;flat out float fr,zz;const float CAM=1.45;
void main(){vec2 g=vec2(gl_VertexID&1,gl_VertexID>>1);float z=i.y-Z;if(z<.8||j.w<=.002){gl_Position=vec4(9.);return;}float c=i.z*1.975*F/z,s=j.x*6.283;
float bob=(sin(T*.9+s)+.6*sin(T*1.43+s*2.3))*.010*F/z;vec2 b=vec2(R.x*.5+(i.x+sin(T*.21+s)*.05)/z*F,H+CAM/z*F+bob*(M>.5?1.:.4));
vec2 lo=M>.5?vec2(-1.7,-.55):vec2(-1.25,-1.9),hi=M>.5?vec2(1.7,2.1):vec2(1.25,.75);l=mix(lo,hi,g);vec2 q=b+vec2(l.x,-l.y)*c;k=j;zz=z;fr=mod(i.w/1.5708*32.,32.);
gl_Position=vec4(q/R*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
const RV_LAN_F=RV_COMMON+`uniform sampler2D A,B;uniform float M;in vec2 l;flat in vec4 k;flat in float fr,zz;out vec4 o;
vec4 cell(vec2 u,float n){vec2 c=vec2(mod(n,8.),floor(n/8.));return textureGrad(A,(c+clamp(u,.004,.996))*vec2(.125,.25),dFdx(l)*vec2(.125,.25),dFdy(l)*vec2(.125,.25));}
vec4 pic(vec2 q){vec2 u=vec2(.5+q.x,.845-q.y);if(k.z>1.5)return texture(B,u)*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5);
if(abs(u.x-.5)>.5||abs(u.y-.5)>.5)return vec4(0.);return mix(cell(u,floor(fr)),cell(u,mod(floor(fr)+1.,32.)),smoothstep(.2,.8,fract(fr)));}
vec4 tint(vec4 c){float lum=dot(c.rgb,vec3(.4,.5,.1));if(k.z>.5&&k.z<1.5)c.rgb*=vec3(1.04,.66,.86)+vec3(0.,.10,.02)*lum;c.rgb*=mix(.10,1.,k.y);return c;}
void main(){float fl=k.y*(.93+.07*sin(T*(5.+3.*k.x)+k.x*50.)*sin(T*2.3+k.x*20.)),lamp=step(1.5,k.z),fog=exp(-zz*.011),v=k.w;vec3 g=k.z<.5?vec3(1.,.50,.16):k.z<1.5?vec3(1.,.36,.36):vec3(1.,.56,.18);
if(M>.5){vec4 c=tint(pic(l));c.rgb*=(1.02+.12*fl)*fog;c.rgb+=MIST*c.a*(1.-fog)*.7;c*=v;vec2 q=l-vec2(0.,.40-.24*lamp);float r=dot(q,q),e=smoothstep(1.7,.4,length(q));
c.rgb+=g*(exp(-r*3.2)*.20+exp(-r*.9)*.055)*fl*e*v*(.55+.45*fog)*mix(1.,.8,lamp);o=c;return;}
float dy=gl_FragCoord.y-(R.y-H);float ed=smoothstep(1.25,.85,abs(l.x))*smoothstep(1.9,1.3,-l.y)*smoothstep(.75,.45,l.y);if(dy>=0.||ed<=.003)discard;float z=CAM*F/-dy;vec2 w=vec2((gl_FragCoord.x-.5*R.x)/F*z,z+Z),n=wave(w,min(z*z/CAM/F,z/F*6.));float dep=max(0.,-l.y);
vec2 q=vec2(l.x+n.x*(.08+.40*dep),dep+n.y*(.05+.55*dep));float on=step(l.y,0.);vec4 c=tint(pic(q))*on;float fade=exp(-dep*1.15);vec3 s=c.rgb*fade*.62;
float x=l.x+n.x*.75,sp=smoothstep(-.12,.42,n.y+.10);s+=g*(exp(-x*x*(16.-6.*dep))*(.10+.62*sp)*exp(-dep*1.35)*on+exp(-(l.x*l.x*3.4+l.y*l.y*4.2))*(.07+.22*sp))*fl*mix(1.,.55,lamp);
s*=ed*fog*v;o=vec4(s,c.a*fade*.55*v*on);}`;

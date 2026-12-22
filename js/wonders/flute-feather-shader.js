/* Krishna's flute: peacock feathers. Each is a bending strip that turns in the air as it sinks, so you see it face on, side on and
   from behind. The blue and green shift with the angle, the way real ones do. img/wonders/feather.webp is drawn barb by barb. */
const FL_FEA_V=`layout(location=0) in vec2 g;layout(location=1) in vec4 a;layout(location=2) in vec4 b;uniform vec2 S;uniform float T;uniform vec3 C;out vec2 u;out float al,fc,bk;
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
void main(){float s=T-b.x,k=s/b.y;if(s<0.||k>=1.){gl_Position=vec4(9.);return;}float w=b.w*6.283;
vec2 q=a.xy+a.zw*(1.-exp(-1.5*s))/1.5;float sw=sin(s*1.25+w);q+=vec2(sw*30.*min(1.,s*.7),21.*s-abs(sw)*9.);
/* C is his face: feathers slide around it, never over it */
vec2 away=q-C.xy;float cr=C.z+b.z*.38,ad=max(1.,length(away));q=C.xy+away/ad*sqrt(ad*ad+cr*cr);
float y=g.y-.42,bend=.42*sin(s*1.1+w*2.)+.22;vec3 p=vec3(g.x*.5,y,bend*y*y+.05*sin(y*7.+s*2.2+w));
mat3 M=rz(w+s*.16*(b.w>.5?1.:-1.)+.5*sin(s*1.25+w+1.2))*rx(.55*sin(s*.8+w*3.))*ry(1.05*sin(s*.72+w*1.7));p=M*p;vec3 n=M*vec3(0.,-2.*bend*y,1.);n=normalize(n);
float z=b.z*(1./(1.-p.z*.42));q+=p.xy*z;u=vec2(g.x+.5,g.y);al=min(1.,s*3.2)*min(1.,(1.-k)*4.);fc=abs(n.z);bk=n.x;gl_Position=vec4(q/S*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
const FL_FEA_F=`in vec2 u;in float al,fc,bk;uniform sampler2D A;out vec4 o;void main(){vec4 t=texture(A,u,-.6);vec3 c=t.rgb;
float bl=smoothstep(.02,.30,c.b-c.r),gr=smoothstep(.02,.25,c.g-c.b);
c=mix(c,vec3(c.r+c.b*.42,c.g*.55,c.b*1.12),bl*smoothstep(.1,.8,bk));c=mix(c,vec3(c.r*.4,c.g*1.1+c.b*.12,c.b*.92),bl*smoothstep(.1,.8,-bk));c=mix(c,c*vec3(1.35,.95,.5),gr*smoothstep(0.,.8,bk));
c*=.62+.62*fc;c+=vec3(1.,.62,.22)*t.a*(.10*pow(1.-fc,2.)+.05);c*=vec3(1.02,.74,.70);o=vec4(c,t.a)*al;}`;

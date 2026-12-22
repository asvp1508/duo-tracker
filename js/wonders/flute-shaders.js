/* Krishna's flute, the picture: his own painting (never recoloured: once it's fully lit every dot is exactly the original),
   ribbons of gold light, sparks, and peacock feathers. Positions are in screen points from the top left. */
const FL_BACK=`uniform vec2 R;uniform vec4 C;uniform float T,L,B;uniform vec4 P[6];uniform sampler2D A;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y),u=(q-C.xy)/C.zw,core=vec2(.5225,.868);
/* the lake moves; the lotus, Krishna and the sky hold still. Every note sends a ring out from the lotus */
float w=smoothstep(.888,.95,u.y),z=(u.y-.84)*6.;vec2 s=vec2(sin(u.y*210.-T*1.5+sin(u.x*23.+T*.6)*1.6),sin(u.x*36.+u.y*130.+T*1.1)*.4)*.0011*(.4+z);
for(int i=0;i<6;i++){float a=T-P[i].z;if(a<0.||a>5.)continue;vec2 e=(u-P[i].xy)*vec2(1.5,5.2);float d=length(e),r=a*.24,k=(d-r)*46.;s+=normalize(e+1e-4)*vec2(1.,.35)*sin(k)*exp(-k*k*.09)*P[i].w*.0052*(1.-a/5.);}
vec3 c=texture(A,u+s*w).rgb;
float d=length((u-core)*vec2(C.z/C.w,1.)),v=smoothstep(0.,.42,L*1.75-d*.86);
c*=mix(.17+.16*exp(-d*d*9.),1.,v);
c+=vec3(1.,.62,.2)*(exp(-d*d*70.)*(.10+.38*B)*step(.001,B+1.-L)+exp(-d*d*8.)*.05*B);
c+=(h(gl_FragCoord.xy+fract(T))-.5)/255.;o=vec4(c,1.);}`;
/* A ribbon is one line of points drawn several times over: each strand winds around the path and drifts apart as it ages. */
const FL_RIB_V=`layout(location=0) in vec4 a;layout(location=1) in float e;layout(location=2) in vec4 p;layout(location=3) in vec4 n;
uniform vec2 S;uniform float T,K;out float v,g;out vec3 c;const float LIFE=3.4;
vec2 at(vec4 q){float s=max(0.,T-q.z),k=K*1.7;return q.xy+vec2(sin(q.y*.011+q.z*1.3+k)*9.+sin(T*.8+q.z*2.+k)*5.,-7.*s)*s*.62;}
void main(){float s=(T-a.z)/LIFE;vec2 q=at(a),d=at(n)-at(p);d=length(d)>.01?normalize(d):vec2(1.,0.);vec2 m=vec2(-d.y,d.x);
float f=max(0.,1.-s),open=2.+13.*a.w+30.*s*s,wind=sin(a.z*4.6+K*2.4)*.7+sin(a.z*9.1+K*4.)*.3;q+=m*wind*open*(K<.5?.15:1.);
float w=(K<.5?34.:9.+4.*sin(K*5.))*a.w*(.35+.65*f)*min(1.,(T-a.z)*14.+.25);q+=m*e*w;v=e;g=f*f*step(.01,a.w)*min(1.,a.w*1.6)*(K<.5?.9:.62);
c=K>4.5&&K<5.5?vec3(.10,.95,.78):mix(vec3(1.,.55,.13),vec3(1.,.80,.36),fract(K*.37));gl_Position=vec4(q/S*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
const FL_RIB_F=`in float v,g;in vec3 c;out vec4 o;void main(){float x=v*v,e=(1.-x);float k=exp(-x*120.);o=vec4((c*(exp(-x*5.)*.26*e+exp(-x*30.)*.5)+vec3(1.,.93,.74)*k)*g,0.);}`;
const FL_SPK_V=`layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform vec2 S;uniform float T,D;out vec4 c;
void main(){float s=T-b.x,k=s/b.y;if(s<0.||k>=1.){gl_Position=vec4(9.);gl_PointSize=0.;c=vec4(0.);return;}
vec2 q=a.xy+a.zw*(1.-exp(-2.4*s))/2.4;q+=vec2(sin(s*1.7+b.w*40.+q.y*.012),cos(s*1.3+b.w*70.+q.x*.011)*.6)*13.*s*.7;q.y-=9.*s*fract(b.w*7.)+s*s*1.5;
float f=min(1.,s*12.)*(1.-k)*(1.-k),t=.62+.38*sin(T*(7.+9.*fract(b.w*13.))+b.w*60.);
c=vec4(mix(vec3(1.,.50,.12),vec3(1.,.86,.50),fract(b.w*3.7)),f*t);gl_PointSize=b.z*D*(.7+.5*(1.-k))*15.;gl_Position=vec4(q/S*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`;
const FL_SPK_F=`in vec4 c;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float e=1.-r;o=vec4((c.rgb*(exp(-r*9.)*.42*e)+vec3(1.,.95,.8)*exp(-r*70.)*1.3+c.rgb*exp(-r*34.))*c.a,0.);}`;

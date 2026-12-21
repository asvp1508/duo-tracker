/* ---------- Infinity collection: real-time shader backgrounds (WebGL fragment shaders) ----------
   One canvas inside #fx. It is drawn at a reduced resolution and stretched (the art is soft, so it looks the same) and capped at 30 fps.
   Paused while the tab is hidden or the study focus screen is open. If frames come in slow it lowers the resolution step by step and,
   as a last resort, freezes on a still frame. No WebGL: the CSS gradient in GLS[k].bg. Reduced motion: one still frame. */
const GLH=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 R;uniform float T;vec2 E;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+17.3));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 stars(vec2 p){vec3 c=vec3(0);for(int i=0;i<2;i++){float s=i==0?14.:32.;vec2 g=p*s+float(i)*9.1,id=floor(g),f=fract(g)-.5;float h=h21(id);vec2 o=(h22(id+3.)-.5)*.6;float d=length(f-o);c+=mix(vec3(.75,.82,1.),vec3(1.,.85,.7),h21(id+1.))*smoothstep(.09,.0,d)*step(.86,h)*(.55+.45*sin(T*(1.+h*2.)+h*40.));}return c;}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x),mid=vec2(0);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h22(n+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;mid=n+g;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),mid);}
vec3 scene(vec2 p,vec2 q);
void main(){E=.5*R/min(R.x,R.y);vec2 q=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);vec3 c=scene(p,q);
c*=1.-.4*pow(length(q-.5)*1.25,2.);c+=(h21(gl_FragCoord.xy+fract(T*7.))-.5)/160.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}
`;

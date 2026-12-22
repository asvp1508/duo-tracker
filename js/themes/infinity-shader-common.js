/* ---------- Infinity collection: real-time shader backgrounds (WebGL fragment shaders) ----------
   One canvas inside #fx, drawn at the sharpest size the graphics chip can keep up with (shader-pace.js, shader-timer.js).
   Paused while the tab is hidden or the study focus screen is open, never while scrolling. No WebGL: the CSS gradient in GLS[k].bg.
   Reduced motion: one still frame. */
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
vec3 stars(vec2 p){vec3 c=vec3(0);for(int i=0;i<3;i++){float k=float(i),s=10.+k*k*9.+k*5.;vec2 g=p*s+k*9.1,id=floor(g),f=fract(g)-.5-(h22(id+3.)-.5)*.7;float h=h21(id+k),b=h21(id+11.),d=dot(f,f)*(3600.-k*1100.);
c+=mix(vec3(.68,.8,1.),vec3(1.,.82,.64),h21(id+1.))*(exp(-d)+.12*exp(-d*.12)*step(.9,b))*step(.74,h)*(.22+1.3*pow(b,5.))*(.86+.14*sin(T*(.7+h)+h*40.));}return c;}
/* pn/pf: noise that repeats n times around a circle (no seam when x is an angle). n3/f3: the same in 3D, for the surface of a ball. */
float pn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,n),b=mod(i.x+1.,n);return mix(mix(h21(vec2(a,i.y)),h21(vec2(b,i.y)),f.x),mix(h21(vec2(a,i.y+1.)),h21(vec2(b,i.y+1.)),f.x),f.y);}
float pf(vec2 p,float n){float s=0.,a=.53;for(int i=0;i<4;i++){s+=a*pn(p,n);p=p*2.+vec2(0.,7.3);n*=2.;a*=.5;}return s;}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+1.),f.x),f.y),f.z);}
float f3(vec3 p){float s=0.,a=.53;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 tone(vec3 c){return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x),mid=vec2(0);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h22(n+g)-f;float d=dot(r,r);if(d<a){b=a;a=d;mid=n+g;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),mid);}
vec3 scene(vec2 p,vec2 q);
void main(){E=.5*R/min(R.x,R.y);vec2 q=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);vec3 c=scene(p,q);
c*=1.-.4*pow(length(q-.5)*1.25,2.);c+=(h21(gl_FragCoord.xy+fract(T*7.))-.5)/160.;gl_FragColor=vec4(clamp(c,0.,1.),1.);}
`;

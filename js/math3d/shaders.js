/* See the math: how the shape, the floor, the cut face and the lines are lit and coloured. The lights stay with the viewer, like turning
   a glazed sculpture on a stand in a photo studio. */
const M3_LOOK=`#version 300 es
precision highp float;out vec4 o;
uniform vec3 eye,right,up,fwd;
vec3 tone(vec3 c){c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
/* height colours: deep indigo, peacock, jade, honey, coral */
vec3 ramp(float t){t=clamp(t,0.,1.)*4.;vec3 a=vec3(.055,.06,.42),b=vec3(.0,.27,.55),c=vec3(.02,.50,.42),d=vec3(.95,.55,.12),e=vec3(.86,.12,.13);
  return t<1.?mix(a,b,smoothstep(0.,1.,t)):t<2.?mix(b,c,smoothstep(0.,1.,t-1.)):t<3.?mix(c,d,smoothstep(0.,1.,t-2.)):mix(d,e,smoothstep(0.,1.,t-3.));}
float box(vec2 p,vec2 c,vec2 h,float s){vec2 d=smoothstep(h+s,h-s,abs(p-c));return d.x*d.y;}
/* what a mirror would see: a big softbox up left, a tall strip light on the right, a dim room */
vec3 room(vec3 r,float s){vec3 v=vec3(dot(r,right),dot(r,up),-dot(r,fwd));vec2 p=v.xy/(abs(v.z)+.35);
  vec3 c=mix(vec3(.02,.03,.06),vec3(.16,.20,.30),smoothstep(-.7,1.,v.y));
  c+=vec3(1.,.96,.9)*3.6*box(p,vec2(-.85,1.05),vec2(.5,.34),s)*step(-.3,v.z);
  c+=vec3(.75,.88,1.)*2.2*box(p,vec2(1.25,.25),vec2(.11,.85),s)*step(-.3,v.z);
  c+=vec3(.5,.65,1.)*1.2*smoothstep(.55,1.,-v.z)*smoothstep(-.1,.8,v.y);return c;}
vec3 lit(vec3 base,vec3 N,vec3 V,float ao,float gloss){
  float nv=max(dot(N,V),0.);vec3 K=normalize(right*-.55+up*.75-fwd*.55),L=normalize(right*.9+up*.1-fwd*.3);
  float k=max((dot(N,K)+.25)/1.25,0.),l=max(dot(N,L),0.);ao=ao*ao*.75+ao*.25;
  vec3 multi=ao/(1.-base*.6*(1.-ao));/* light bouncing inside folds picks up the colour */
  vec3 c=base*multi*(vec3(1.5,1.42,1.32)*k*mix(.45,1.,ao)+vec3(.30,.42,.62)*l*.7+mix(vec3(.07,.08,.13),vec3(.30,.34,.44),dot(N,up)*.5+.5));
  float f=.045+.955*pow(1.-nv,5.);vec3 R=reflect(-V,N);
  return c+(room(R,.10)*f*1.15+room(R,.55)*.035)*gloss*mix(.25,1.,ao);}
`;
const M3_SHAPE_V=`#version 300 es
in vec3 p,n;in vec2 ao;uniform mat4 M;uniform vec3 S,C;uniform float flip;out vec3 q,w,N;out vec2 A;
void main(){q=p;w=(p-C)*S+C;N=n/S;A=ao;vec3 d=w;if(flip>-9.){d.z=2.*flip-d.z;}gl_Position=M*vec4(d,1.);}`;
const M3_SHAPE_F=M3_LOOK+`in vec3 q,w,N;in vec2 A;uniform vec4 cut;uniform vec3 G,C;uniform float T,flip,shade,box1;
float line(float c){float f=fwidth(c);return (1.-smoothstep(.5,1.6,abs(fract(c-.5)-.5)/f))*(1.-smoothstep(.12,.4,f));}
void main(){if(abs(q.z)>T+1e-4||max(abs(q.x),abs(q.y))>1.0001||dot(cut.xyz,w)>cut.w)discard;
  vec3 e=eye,n=normalize(N);if(flip>-9.){e.z=2.*flip-e.z;}
  vec3 V=normalize(e-w);float s=dot(n,V)<0.?-1.:1.;n*=s;float a=mix(1.,s>0.?A.x:A.y,shade);
  vec3 b=ramp(q.z/T*.5+.5);b=mix(b,b*vec3(.75,.7,1.15),pow(1.-max(dot(n,V),0.),2.)*.6);
  vec3 g=(q-C)*G,m=1.-smoothstep(.75,.97,abs(normalize(N*1.)));/* fine engraved grid */
  float L=max(line(g.x)*m.x,line(g.y)*m.y);if(box1>.5)L=max(L,line(g.z)*m.z);
  vec3 c=lit(b*(1.-.45*L),n,V,a,1.-.5*L);
  o=vec4(tone(c),1.);}`;
/* the floor: polished dark stone with the shape's soft shadow, see-through enough for the reflection */
const M3_FLAT_V=`#version 300 es
in vec3 p;in vec2 t;uniform mat4 M;out vec2 uv;out vec3 w;void main(){uv=t;w=p;gl_Position=M*vec4(p,1.);}`;
const M3_FLOOR_F=M3_LOOK+`in vec2 uv;in vec3 w;uniform sampler2D tex;uniform float shade,wide;
void main(){float r=length(w.xy)/wide,fade=smoothstep(1.,.25,r);float s=mix(1.,texture(tex,uv).r,shade);
  vec3 V=normalize(eye-w);float f=pow(1.-max(V.z,0.),3.);
  vec3 c=vec3(.035,.05,.085)*(.35+1.5*exp(-r*r*5.))*s*s;
  o=vec4(tone(c),(.90-.22*f)*fade*smoothstep(.0,.25,V.z));}`;
/* the cut: tex holds the signed distance to the shape in the slicing plane */
const M3_CUT_F=M3_LOOK+`in vec2 uv;in vec3 w;uniform sampler2D tex;uniform float solid;uniform vec3 tint;
void main(){float d=texture(tex,uv).r,px=length(vec2(length(dFdx(w)),length(dFdy(w))));
  float ln=1.-smoothstep(1.1,2.1,abs(d)/px),glow=exp(-abs(d)*26.)*.38;
  vec2 b=min(uv,1.-uv);float in1=solid*smoothstep(px,-px,d);
  float ring=smoothstep(.35,.5,abs(fract(d*14.)-.5));vec3 inner=mix(tint*.62,tint*.30,smoothstep(0.,-.5,d))*(1.-.16*ring);
  vec3 c=mix(vec3(.55,.8,1.)*.5,inner,in1);c=mix(tone(c),vec3(1.,.93,.75),max(ln,glow*(1.-in1)));
  o=vec4(c,max(max(in1,ln),max(glow,.05)));}`;
const M3_LINE_V=`#version 300 es
in vec4 p;in vec4 c;in float s;out vec4 k;out float e;void main(){k=c;e=s;gl_Position=p;}`;
const M3_LINE_F=`#version 300 es
precision highp float;in vec4 k;in float e;out vec4 o;void main(){o=vec4(k.rgb,k.a*(1.-smoothstep(.45,1.,abs(e))));}`;
const M3_BACK_V=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,.9999,1.);}`;
const M3_BACK_F=M3_LOOK+`in vec2 v;uniform vec2 mid;uniform float asp;
void main(){vec2 d=(v-mid)*vec2(asp,1.);float r=length(d*vec2(.75,1.));vec3 c=mix(vec3(.016,.026,.052),vec3(.004,.006,.014),smoothstep(0.,1.5,r));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/700.;o=vec4(tone(c),1.);}`;

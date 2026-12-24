/* Smooth noise for the one-subject shader themes. The noise in infinity-shader-common.js shows a faint grid up close; this one doesn't.
   gn = one layer, about -.5 to .5. gf = six layers. studio = a dark photo studio with two lamps, for metal to mirror. goldc = that light coming off gold. */
const GLN=`
vec2 g2(vec2 p){float a=h21(p)*6.2832;return vec2(cos(a),sin(a));}
float gn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(dot(g2(i),f),dot(g2(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(g2(i+vec2(0,1)),f-vec2(0,1)),dot(g2(i+1.),f-1.),u.x),u.y);}
float gf(vec2 p){float s=0.,a=.6;for(int i=0;i<6;i++){s+=a*gn(p);p=mat2(1.62,1.18,-1.18,1.62)*p+3.7;a*=.5;}return s;}
vec3 studio(vec3 d,float t){float w=.35*sin(t);vec3 c=mix(vec3(.1,.066,.045),vec3(.58,.49,.42),smoothstep(-.75,.9,d.y));c+=vec3(1.,.95,.88)*smoothstep(.42,.0,abs(d.y-.42+.25*d.x*w))*smoothstep(1.1,.1,abs(d.x+w))*1.35;
c+=vec3(1.,.86,.7)*smoothstep(.24,.0,abs(d.x-.62-.2*w))*smoothstep(.8,.1,abs(d.y+.1))*.8;return c+vec3(.2,.32,.6)*pow(max(-d.x,0.),3.)*.35;}
vec3 goldc(vec3 l){return l*mix(vec3(1.,.56,.15),vec3(1.,.79,.42),clamp(dot(l,vec3(.4)),0.,1.));}
`;

/* Day in sand, the drawing part. The glass and brass are real renders (img/sand): "empty" is the hourglass with nothing in it, "shine" is
   only what the glass reflects, "clear" says how much of the inside shows through. "rays" says, for each dot, where the line of sight enters
   the inside and which way the glass bends it, so the sand here is bent and hidden by the glass exactly like the real thing. */
const SAND_FS=`
out vec4 o;uniform vec2 uAt,uPic;uniform float uT,uTip,uTopH,uTopS,uFall,uPick;uniform vec4 uBox;uniform vec3 uNow,uPlain;
uniform sampler2D uEmpty,uShine,uClear,uRays,uGlass,uStrip;
const float S=${SAND_SLOPE.toFixed(3)},G=.0036;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float along(float z){return texture(uGlass,vec2((abs(z)*128.+.5)/129.,.5)).g*4.;}
float wall(float z){return texture(uGlass,vec2((abs(z)*128.+.5)/129.,.5)).r*.5;}
/* packed grains: returns the lean of the nearest one (xy), its id (z) and how deep the gap beside it is (w) */
vec4 grains(vec2 p,out vec2 c){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 d;vec3 k;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec3 r=h3(i+g);vec2 v=g+.5+(r.xy-.5)*.8-f;float e=dot(v,v)*(.75+.5*r.z);if(e<a){b=a;a=e;d=v;k=r;c=i+g+.5;}else if(e<b)b=e;}
  return vec4(-d,k.z,smoothstep(0.,.5,sqrt(b)-sqrt(a)));}
vec3 dye(float h){vec4 t=texelFetch(uStrip,ivec2(clamp((h+1.)*2048.,0.,2047.),0),0);return t.rgb*t.rgb;}
${SAND_FS_LIGHT}
void main(){
  vec2 px=(gl_FragCoord.xy-uAt)/uPic,uv=vec2(px.x+.5,.5-px.y);          /* place in the picture, 0 to 1 */
  vec3 bg=texture(uEmpty,clamp(uv,.001,.999)).rgb;
  vec2 b=(uv-uBox.xy)/uBox.zw;vec3 col=bg;float pick=0.;
  if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){float T=texture(uClear,b).r;
    if(T>.01){vec4 m=texture(uRays,b);float a=(m.x-.5)*6.2831853,z=m.y*2.-1.;vec2 e=m.zw*2.-1.;vec3 rd=normalize(vec3(e.x,sqrt(max(.01,1.-dot(e,e))),e.y));
      float R=wall(z)-.0005;vec3 ro=vec3(sin(a)*R,-cos(a)*R,z);vec4 s=sand(ro,rd,pick);
      vec3 sh=texture(uShine,b).rgb;vec3 lit=film(s.rgb);vec3 through=1.-(1.-sh)*(1.-lit*T);col=mix(bg,through,s.a*smoothstep(.0,.5,T));}}
  if(uPick>.5){o=vec4(pick/255.,0.,0.,1.);return;}
  /* the picture melts into the page colour at its edges, with a touch of noise so the dark tones don't band */
  vec2 ed=smoothstep(vec2(.5),vec2(.34,.36),abs(uv-.5));col=mix(vec3(.030,.024,.020),col,ed.x*ed.y);
  col+=(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/160.;o=vec4(col,1.);}`;

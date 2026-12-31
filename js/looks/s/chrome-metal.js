/* Liquid chrome: blobs that melt into each other, traced per pixel. What makes it read as metal is the room it reflects: hard-edged
   softboxes, a dark horizon, and its own blobs. */
const CHROME_FS=`uniform vec2 R;uniform float T,K;uniform vec4 B[9];
uniform float W;  // how much the skin ripples
uniform vec3 M,L1,L2,BG;uniform float I;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float map(vec3 p){float d=1e3;
  for(int i=0;i<9;i++){vec4 b=B[i];if(b.w>.004)d=smin(d,length(p-b.xyz)-b.w,min(.55,b.w*1.5+.06));}
  if(W>0.&&d<.4)d+=W*sin(p.x*2.6+T*1.3)*sin(p.y*2.3-T*1.1)*sin(p.z*2.9+T*.9);
  return d;}
vec3 nor(vec3 p,float e){vec2 h=vec2(1.,-1.)*e;return normalize(h.xyy*map(p+h.xyy)+h.yyx*map(p+h.yyx)+h.yxy*map(p+h.yxy)+h.xxx*map(p+h.xxx));}
float box(vec2 p,vec2 c,vec2 s,float f){vec2 q=abs(p-c)-s;return smoothstep(f,0.,max(q.x,q.y));}
vec3 room(vec3 d){
  float y=d.y,a=atan(d.x,d.z);
  vec3 c=mix(vec3(.012,.012,.016),vec3(.17,.175,.2),smoothstep(-.02,.75,y));       // wall going up
  c=mix(c,vec3(.13,.13,.145)*pow(max(1.+y,0.),2.2),smoothstep(.0,-.04,y));                       // floor under the horizon
  c+=vec3(1.9)*box(vec2(a,y),vec2(-.55,.58),vec2(.62,.17),.03);                    // big key softbox
  c+=L1*box(vec2(a,y),vec2(1.45,.28),vec2(.34,.36),.09);                           // coloured panel right
  c+=L2*box(vec2(a,y),vec2(-1.95,.12),vec2(.3,.46),.12);                           // coloured panel left
  c+=vec3(1.25)*box(vec2(a,y),vec2(.62,.16),vec2(.045,.5),.03);                    // thin strip light
  c+=vec3(.95)*box(vec2(abs(a),y),vec2(3.14,.5),vec2(.9,.03),.05)+vec3(.7)*box(vec2(abs(a),y),vec2(3.14,.72),vec2(1.1,.03),.02);
  c+=L2*.15*smoothstep(-.4,-1.,y);                                                 // bounce from below
  return c;}
void main(){vec2 u=(gl_FragCoord.xy*2.-R)/R.y;vec3 ro=vec3(0,0,9.),rd=normalize(vec3(u*2.,-9.));
  float v=length(u-vec2(.0,.1));vec3 back=BG*(1.15-.55*v)*smoothstep(2.6,.2,v);
  float t=6.2,near=1e3;bool hit=false;vec3 p;
  for(int i=0;i<72;i++){p=ro+rd*t;float d=map(p);near=min(near,d);if(d<.002*K){hit=true;break;}t+=d*.92;if(t>13.5)break;}
  float px=4.4/R.y;float al=hit?1.:smoothstep(px+.002,.002,near);
  vec3 c=back;
  if(al>0.){vec3 n=nor(p,.004);float f=1.-max(dot(n,-rd),0.);vec3 r=reflect(rd,n);
    vec3 e=vec3(0.);float s=.12;bool h2=false;vec3 q;
    for(int i=0;i<14;i++){q=p+n*.02+r*s;float d=map(q);if(d<.012){h2=true;break;}s+=d;if(s>3.2)break;}
    if(h2){vec3 m=nor(q,.01);e=room(reflect(r,m))*.78*M;}else e=room(r);
    // thin film: a little oil-slick colour, strongest where the surface turns away
    vec3 film=.5+.5*cos(6.283*(f*1.35+n.y*.25+vec3(0.,.33,.67)));
    vec3 tint=mix(M,vec3(1.),pow(f,4.));
    c=mix(back,e*tint*mix(vec3(1.),film*1.7,I*smoothstep(.1,.9,f)),al);}
  c=c*(1.+c*.18)/(1.+c*.62);c=pow(max(c,0.),vec3(.4545));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;
  o=vec4(c,1.);}`;

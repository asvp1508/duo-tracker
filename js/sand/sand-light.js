/* Day in sand: where a line of sight meets the sand, and how the grains there catch the light.
   The lights match the ones in the renders: a big window up on the left, a warm strip behind on the right, a soft one above. */
const SAND_FS_LIGHT=`
vec3 film(vec3 c){c*=1.25;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 light(vec3 al,vec3 n,vec4 g,float open,float spark){
  vec3 K=normalize(vec3(-.70,-.51,.51)),W=normalize(vec3(.83,.38,.40));
  float k=max(0.,dot(n,K)*.96+.04),w=max(0.,dot(n,W)*.8+.2);
  vec3 L=vec3(1.,.93,.84)*k*1.02+vec3(1.,.72,.45)*w*.34+vec3(.15,.125,.105)*(.6+.4*n.z)+vec3(.20,.11,.04)*max(0.,-n.z*.5+.3);
  float gap=mix(.60,1.,g.w);vec3 c=al*L*open*gap;
  /* a few grains are clear quartz and flash */
  c+=vec3(1.,.94,.84)*spark*k*open;return c;}
/* the sand up top is plain; the pile is dyed by when each grain fell, so its layers are the day in order */
vec3 tint(vec3 base,vec4 g){float v=g.z;vec3 c=base*(.68+.64*v);c=mix(c,vec3(dot(c,vec3(.33)))*1.5,step(.93,fract(v*7.3))*.5);return mix(c,c*.35,step(.955,fract(v*13.7)));}
const float E=.0012;
vec4 sand(vec3 ro,vec3 rd,out float pick){
  pick=0.;bool low=ro.z<0.;float h=low?uTip:uTopH,sl=low?-S:uTopS;vec3 p=ro;float t=0.; bool wallHit=false,hit=false;
  /* the falling thread, checked on the way */
  float tc=-dot(ro.xy,rd.xy)/dot(rd.xy,rd.xy);vec3 pc=ro+rd*tc;float dc=length(pc.xy);
  /* already under the surface where the line of sight comes in? then it's sand pressed against the glass */
  float r0=length(ro.xy),wob=(ns(ro.xy*9.+h*3.)-.5)*.007*smoothstep(.02,.2,r0);wallHit=ro.z<h+sl*sqrt(r0*r0+E)+wob;hit=wallHit;
  /* otherwise find where it meets the cone-shaped top, twice, so the second time knows how bumpy the sand is there */
  if(!hit){float H=h,s2=sl*sl;for(int i=0;i<2;i++){float zz=ro.z-H,A=rd.z*rd.z-s2*dot(rd.xy,rd.xy),B=zz*rd.z-s2*dot(ro.xy,rd.xy),C=zz*zz-s2*(r0*r0+E),q=B*B-A*C;hit=false;if(q<0.)break;q=sqrt(q);
      float t1=(-B-q)/A,t2=(-B+q)/A;if(t1>t2){float x=t1;t1=t2;t2=x;}
      if(t1>(low?-.03:0.)&&(zz+rd.z*t1)*sl>=0.){t=t1;hit=true;}else if(t2>0.&&(zz+rd.z*t2)*sl>=0.){t=t2;hit=true;}
      if(!hit)break;t=max(t,0.);p=ro+rd*t;H=h+(ns(p.xy*9.+h*3.)-.5)*.007*smoothstep(.02,.2,length(p.xy));}
    if(hit&&(abs(p.z)>.998||length(p.xy)>wall(p.z)+.006||low!=(p.z<0.)))hit=false;}
  vec4 res=vec4(0.);vec2 c;
  if(hit){float r=length(p.xy);vec3 rad=vec3(p.xy/max(r,1e-4),0.),n,u,v;vec2 q;
    if(wallHit){float e=.004,dr=(wall(abs(p.z)+e)-wall(abs(p.z)-e))/(2.*e);n=normalize(rad-vec3(0,0,sign(p.z)*dr));u=vec3(-rad.y,rad.x,0.);v=cross(n,u);
      q=vec2(atan(p.x,-p.y)*.40,along(p.z)*sign(p.z));}
    else{n=normalize(vec3(-rad.xy*sl*r/sqrt(r*r+E),1.));vec2 gr=vec2(ns(p.xy*46.+vec2(.6,0.))-ns(p.xy*46.-vec2(.6,0.)),ns(p.xy*46.+vec2(0.,.6))-ns(p.xy*46.-vec2(0.,.6)));n=normalize(n-vec3(gr*.16,0.));u=normalize(cross(vec3(0,1,0),n));v=cross(n,u);q=p.xy*vec2(1.,1.14);}
    vec4 g=grains(q/G,c);vec3 gn=normalize(n+(u*g.x+v*g.y)*.95);
    float lab=p.z+S*r;lab+=(ns(vec2(atan(p.x,-p.y)*3.2,p.z*7.))-.5)*.016+(h3(c).y-.5)*.010;if(!wallHit&&low)lab=h-.0015-abs(h3(c).y-.5)*.006;
    vec3 base=low?dye(min(lab,h-.001)):uPlain;if(low)pick=1.+floor(texelFetch(uStrip,ivec2(clamp((min(p.z+S*r,h-.001)+1.)*2048.,0.,2047.),0),0).a*255.+.5);
    float open=1.,mot=.90+.2*ns(q*70.);
    if(wallHit){float under=h+sl*r-p.z;open=mix(.80,1.,exp(-under*5.))*mix(1.,.62,smoothstep(.72,1.,abs(p.z)))*mix(.5,1.08,smoothstep(0.,.75,dot(n,-rd)));}
    else if(!low)open=mix(.50,1.,smoothstep(0.,.30,r))*.92;else open=mix(.66,1.,smoothstep(0.,.05,wall(p.z)-r));
    /* grains sliding down the pile, or into the hollow */
    float an=atan(p.x,-p.y),lane=floor(an*26.),run=r/.013+(low?-1.:1.)*uT*(5.+4.*h1(vec2(lane,3.)));float mv=step(.90,h1(vec2(lane,floor(run))))*exp(-r*(low?7.:11.))*(wallHit?0.:1.)*uFall*step(.35,g.w);
    vec3 al=tint(mix(base,vec3(dot(base,vec3(.35,.5,.15))),.14),g)*mot;if(low)al=mix(al,uNow*1.25,mv*.8);else al*=1.+mv*.5;
    float sp=step(.985,h3(c+7.).x)*pow(max(0.,dot(gn,normalize(vec3(-.42,-.86,.32)))),14.)*.9;
    res=vec4(light(al,gn,g,open,sp),1.);}
${SAND_FS_THREAD}
  return res;}
`;

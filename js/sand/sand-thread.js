/* Day in sand: the thread of falling sand, and the few grains that jump where it lands. */
const SAND_FS_THREAD=`
  if(uFall>.001&&low&&pc.z<.0&&pc.z>uTip-.012&&(!hit||tc<t+.03)){
    float drop=-pc.z,w=.0072+.0045*exp(-drop*22.)+.0028*drop,side=dot(pc.xy,vec2(rd.y,-rd.x))/length(rd.xy);
    /* grains speed up as they fall, so they're spaced by the square root of the drop */
    float fall=sqrt(drop+.004)*64.-uT*11.;vec4 g=grains(vec2(side/.0034+20.,fall*1.6),c);
    float body=smoothstep(w,w*.35,abs(side)+(h3(c).x-.5)*.0042),thin=mix(1.,.72,smoothstep(.05,.5,drop));
    float al=body*step(1.-thin,h3(c+3.).y)*uFall;vec3 n=normalize(vec3(side/w,-.8,.25)+vec3(g.x,0.,g.y)*.8);
    res=mix(res,vec4(light(tint(uNow,g)*1.1,n,g,1.,0.),1.),al);}
  if(uFall>.001&&low&&dc<.16){for(int i=0;i<16;i++){float k=float(i),q=uT*(1.7+.5*h1(vec2(k,1.)))+k*.37,c0=floor(q),f=fract(q);vec3 r=h3(vec2(k,c0));
      float a=r.x*6.283,s=.045+.075*r.y,tm=f*.9;vec3 at=vec3(cos(a)*s*tm,sin(a)*s*tm,uTip+.004+(.06+.10*r.z)*tm-.30*tm*tm);
      if(at.z<uTip-S*s*tm)continue;vec3 v=at-ro;float tt=dot(v,rd);float d=length(v-rd*tt);if(tt<t+.02||!hit)res=mix(res,vec4(tint(uNow,vec4(0.,0.,r.y,1.))*1.7,1.),smoothstep(.0028,.0014,d)*uFall);}}
`;

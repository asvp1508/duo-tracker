/* Odyssey collection, part 2: deep space (a star's boiling surface, a star nursery nebula, Earth at night from orbit),
   an endlessly morphing Julia fractal and a wormhole you fly through. */
Object.assign(GLS,{
solar:{bg:"radial-gradient(circle at 22% 55%,#fff6c8,#ffb43a 22%,#ff5a0a 34%,#7a1400 37%,#2a0500 46%,transparent 60%),#070100",f:`
vec3 scene(vec2 p,vec2 q){vec2 cen=vec2(-.6*E.x,-.08);float rad=.62;vec2 d=p-cen;float r=length(d)/rad;vec3 c=stars(p)*.3+vec3(.03,.005,0.);
float a=atan(d.y,d.x);vec2 cs=vec2(cos(a),sin(a));
if(r<1.){vec3 n=vec3(d/rad,sqrt(1.-r*r));vec2 uv=vec2(atan(n.x,n.z)+T*.012,asin(n.y))*2.;
vec2 w=vec2(fbm(uv*2.+T*.03),fbm(uv*2.+7.-T*.03));float g=smoothstep(0.,.3,vor(uv*24.+w*2.).x);float f=fbm(uv*3.+w*2.);
c=mix(vec3(.9,.22,.01),vec3(1.,.85,.45),clamp(f*.8+g*.3,0.,1.))*(.75+.25*g)*(1.-.5*smoothstep(.7,.76,fbm(uv*1.6+11.)));c*=.3+.8*pow(n.z,.45);c+=vec3(1.,.95,.8)*pow(f,5.)*.6;}
else{float o=r-1.;c+=vec3(1.,.45,.1)*exp(-o*6.)*(.4+.8*fbm(cs*3.+vec2(o*2.-T*.08,0.)))+vec3(1.,.35,.08)*.12/(o*o*30.+1.);
float pr=fbm(cs*7.+vec2(T*.02,o*5.-T*.15));c+=vec3(1.,.32,.08)*smoothstep(.55,.85,pr)*smoothstep(.35,.0,o)*1.8;}
return c+vec3(1.,.6,.3)*.012/(r*r+.01);}`},
nursery:{bg:"radial-gradient(50% 40% at 40% 45%,#2a8a9a88,transparent),radial-gradient(40% 35% at 65% 60%,#d0603a77,transparent),radial-gradient(30% 30% at 30% 70%,#b03a9a55,transparent),#04020a",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.012;vec2 x=rot(t*.4)*p*1.7;vec2 w=vec2(fbm(x+vec2(t,0.)),fbm(x+vec2(5.2,1.3)-t));
vec2 v=vec2(fbm(x+w*2.+vec2(1.7,9.2)+t*.6),fbm(x+w*2.+vec2(8.3,2.8)));float f=fbm(x+v*2.5);
vec3 c=mix(vec3(.02,.01,.04),vec3(.08,.55,.68),clamp(f*f*2.6,0.,1.));c=mix(c,vec3(.95,.38,.15),clamp(length(v)*.7-.35,0.,1.)*f);
c=mix(c,vec3(.8,.25,.7),clamp(w.y*w.y,0.,1.)*.45);c*=1.-.85*smoothstep(.45,.72,fbm(x*2.+w*1.5+3.));c=c*1.5+vec3(1.,.85,.7)*pow(f,3.)*1.6;
c+=stars(p*1.2)*.7;vec2 g=p*2.6,id=floor(g),o=fract(g)-.5-(h22(id)-.5)*.5;float h=h21(id+9.);
float sp=(smoothstep(.006,.0,abs(o.x))+smoothstep(.006,.0,abs(o.y)))*smoothstep(.22,.0,length(o))+.0009/(dot(o,o)+.0005);
return c+mix(vec3(.7,.85,1.),vec3(1.,.8,.6),h)*sp*step(.86,h)*(.7+.3*sin(T*1.5+h*30.));}`},
earth:{bg:"radial-gradient(130% 70% at 50% 125%,#000 0 74%,#3a8cff 75.5%,#123a8a 77%,transparent 82%),radial-gradient(20% 10% at 74% 47%,#fff3d6,#ffb36b55 40%,transparent),#010208",f:`
vec3 scene(vec2 p,vec2 q){p=rot(.1)*p;vec2 cen=vec2(0.,-1.45);float rad=1.5;vec2 d=p-cen;float r=length(d)/rad;vec3 L=normalize(vec3(.45,.35,-.82));
vec3 c=stars(p)*.9;vec2 sd=normalize(L.xy),sp=cen+sd*rad*1.005;float sn=max(dot(normalize(d),sd),0.);
if(r<1.){vec3 n=vec3(d/rad,sqrt(1.-r*r));vec2 uv=vec2(atan(n.x,n.z)+T*.006,asin(n.y))*2.;float land=smoothstep(.47,.53,fbm(uv*1.4));
float city=land*smoothstep(.45,.7,fbm(uv*5.+7.))*(.15+2.2*pow(vn(uv*120.),3.)+.8*pow(vn(uv*40.+3.),4.))*(.85+.15*sin(T*2.+uv.x*90.));float cl=smoothstep(.5,.8,fbm(uv*2.6+vec2(T*.004,0.)));
float dif=max(dot(n,L),0.),nt=smoothstep(.15,-.1,dot(n,L));vec3 day=mix(mix(vec3(.02,.08,.22),vec3(.16,.2,.09),land),vec3(.9),cl);
c=day*dif*1.6+vec3(1.,.68,.3)*city*nt*(1.-cl*.8)*1.3+vec3(.02,.03,.06)*cl*nt;c+=mix(vec3(.15,.4,1.),vec3(1.,.55,.25),pow(sn,6.))*pow(1.-n.z,3.)*(.35+sn);}
else{float o=r-1.;c+=mix(vec3(.15,.4,1.),vec3(1.,.6,.3),pow(sn,8.))*exp(-o*45.)*(.4+1.2*pow(sn,3.));}
vec2 s=p-sp;float m=smoothstep(.96,1.,r);c+=vec3(1.,.92,.8)*(.003/(dot(s,s)+.0004)+.0006/(abs(s.y)+.003)*smoothstep(.6,0.,abs(s.x)))*m;return c;}`},
julia:{bg:"radial-gradient(circle at 50% 50%,#0a0418 0 8%,#ffcf6a 10%,#ff4fa8 16%,#5a2aff 26%,#0d0a2a 40%,#04020c 70%)",f:`
vec3 scene(vec2 p,vec2 q){float a=T*.045+2.3;vec2 k=.7885*vec2(cos(a),sin(a)),z=rot(T*.015)*p*1.55;float n=0.,m=0.,tr=9.;
for(int i=0;i<110;i++){z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+k;m=dot(z,z);tr=min(tr,abs(length(z)-.6));if(m>256.)break;n+=1.;}
if(n>109.)return vec3(.03,.01,.06)+vec3(1.,.75,.35)*exp(-tr*14.)*.5;float sn=n-log2(log2(m))+4.,v=clamp(sn/40.,0.,1.);
vec3 c=.5+.5*cos(6.2832*(sn*.022+T*.01+vec3(.6,.75,.9)));return c*(.02+pow(v,1.7)*1.6)+vec3(1.,.8,.5)*exp(-tr*10.)*.35*v;}`},
tunnel:{bg:"radial-gradient(circle,#fff 0 2%,#7af0ff 4%,#2a8cff55 12%,transparent 22%),repeating-radial-gradient(circle,transparent 0 22px,#ff3df244 22px 25px),#04010c",f:`
vec3 scene(vec2 p,vec2 q){float t=T*.5;p-=.07*vec2(sin(t*.8),cos(t*.6));float r=length(p),a=atan(p.y,p.x),z=.3/max(r,.012)+t*2.;
float tw=a+z*.08+t*.1;vec2 cs=vec2(cos(tw),sin(tw));float f=fbm(cs*1.2+vec2(z*.35,z*.21)),g=fbm(cs*3.+vec2(z*.9,-z*.6)+f*2.);
float rib=pow(.5+.5*sin(z*2.2),24.),vein=pow(1.-abs(g*2.-1.),10.);vec3 A=vec3(.1,.85,1.),B=vec3(1.,.25,.85),h=mix(A,B,.5+.5*sin(z*.15));
vec3 c=(h*(f*f*.6+vein*.9)+mix(B,A,.5)*rib*(.3+f)*.7)*smoothstep(.04,.4,r);return c+vec3(.75,.85,1.)*.004/(r*r+.004)+h*.012/(r+.04);}`}
});

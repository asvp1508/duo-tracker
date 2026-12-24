/* Studio collection: one simple subject per theme, as true to life as possible (black marble, a gold mandala in relief, still water). */
Object.assign(GLS,{
marble:{bg:"linear-gradient(115deg,transparent 40%,#c9922e 40.4%,transparent 41.2%),linear-gradient(150deg,transparent 70%,#8f5f16 70.3%,transparent 70.9%),radial-gradient(circle at 40% 30%,#14161c,#050608 70%)",f:GLN+`
/* Black marble: gold leaf laid in the wide veins, hairline grey ones between, and a window light drifting over the polish. */
/* the bend is worked out once per point and shared by both sets of veins */
vec2 W(vec2 p){p=rot(.55)*p;return p+.55*vec2(gf(p*.9+3.),gf(p*.9+31.))+.05*vec2(gn(p*6.)+.5*gn(p*13.),gn(p*6.+9.)+.5*gn(p*13.+4.));}
float V(vec2 w){return gn(w*vec2(1.05,2.1)+7.);}
float V2(vec2 w){return gn(rot(-1.3)*w*vec2(1.9,3.3)+2.);}
vec3 scene(vec2 p,vec2 q){p*=1.15;float e=.0016;vec2 w0=W(p),w1=W(p+vec2(e,0.)),w2=W(p+vec2(0.,e));float a=V(w0),b=V2(w0);vec2 ga=vec2(V(w1)-a,V(w2)-a)/e;float gb=length(vec2(V2(w1)-b,V2(w2)-b)/e);
float da=abs(a)/max(length(ga),.35),db=abs(b)/max(gb,1.1),px=1.3/min(R.x,R.y);
float cl=gf(p*1.6+vec2(gf(p*1.1),gf(p*1.1+7.))*1.2),fine=gf(p*9.);
vec3 c=mix(vec3(.009,.0098,.0125),vec3(.05,.053,.064),smoothstep(-.35,.6,cl+.25*fine));
c+=vec3(.06,.062,.07)*exp(-da*16.)*(.5+fine)*smoothstep(-.2,.4,cl);
float wb=.0011*(.3+1.6*smoothstep(-.3,.4,gn(p*2.3)));c+=vec3(.3,.31,.33)*smoothstep(wb+px,wb-px*.4,db)*smoothstep(-.15,.35,gn(p*1.3+4.))*.4*smoothstep(.35,1.2,gb)+vec3(.07)*smoothstep(.35,1.2,gb)*exp(-db*90.)*smoothstep(-.1,.4,gn(p*1.3+4.));
float pr=smoothstep(-.32,.42,gn(p*1.25+11.)+.35*gn(p*5.)),w=.0008+.0125*pr*pr,m=smoothstep(w+px,w-px,da)*smoothstep(.02,.12,pr);
/* polished stone: one long window light drifting across */
float t=T*.07;vec2 l=vec2(.75*sin(t),.35*cos(t*.8));vec2 u=rot(.5)*(p-l);float sb=exp(-u.x*u.x*5.)*exp(-u.y*u.y*.9);
c+=vec3(.75,.85,1.)*sb*.055;
/* gold leaf in the wide veins: slightly domed, hammered, catching the light */
float dn=clamp(da/w,0.,1.);vec2 gd=ga/max(length(ga),.01)*sign(a);vec2 hm=vec2(gn(p*70.),gn(p*70.+9.))*.34+vec2(gn(p*24.),gn(p*24.+5.))*.4;vec3 n=normalize(vec3(gd*dn*dn*.9+hm,1.));
vec3 L=normalize(vec3(l-p,.75)),h=normalize(L+vec3(0.,0.,1.));float s=pow(max(dot(n,h),0.),26.),df=max(dot(n,L),0.),up=.5+.5*n.y;
vec3 gold=vec3(1.,.66,.25)*(.1+.3*df*df+.22*up*up)+vec3(1.,.83,.5)*s*1.35;
c*=1.-.55*smoothstep(w+.012,w,da)*(1.-m)*pr;c=mix(c,gold,m);return tone(c*1.25);}`},
relief:{bg:"radial-gradient(circle at 50% 50%,#c9922e 0 4%,#4a2e0c 5% 12%,#a8741e 13% 26%,transparent 34%),#08090c",f:`
/* one ring of lotus petals: n petals between r0 and r1. x = height, y = how deep inside the petal */
float ring(float r,float a,float n,float of,float r0,float r1,float wd){float s=6.2832/n;a=mod(a+of*s,s)-.5*s;vec2 q=r*vec2(cos(a),sin(a));float t=(q.x-r0)/(r1-r0);if(t<=0.||t>=1.)return 0.;
float w=wd*pow(t,.55)*pow(1.-t,.62)*1.95,d=w-abs(q.y);if(d<=0.)return 0.;float k=d/max(wd,.001),rim=smoothstep(0.,.13,k),cup=smoothstep(.13,.34,k);
float mid=exp(-pow(q.y/(wd*.055),2.))*smoothstep(.05,.25,t)*smoothstep(.93,.6,t),vn1=.5+.5*cos((abs(q.y)/max(w,.001)-t*.9)*26.);
return .55+rim*.5-cup*.3*(1.-.5*t)+mid*.2+vn1*.05*cup+t*.16;}
float bead(float r,float a,float n,float r0,float sz){float s=6.2832/n;a=mod(a,s)-.5*s;vec2 q=r*vec2(cos(a),sin(a))-vec2(r0,0.);float d=1.-dot(q,q)/(sz*sz);return d>0.?sqrt(d):0.;}
float band(float r,float r0,float w){float d=1.-pow((r-r0)/w,2.);return d>0.?sqrt(d):0.;}
float H(vec2 p){float r=length(p);if(r>.48)return 0.;float a=atan(p.y,p.x),h=0.;
h=max(h,ring(r,a,32.,0.,.354,.475,.034)*.75);h=max(h,ring(r,a,32.,.5,.354,.455,.03)*.95);
h=max(h,band(r,.352,.0085)*1.25);h=max(h,bead(r,a,72.,.335,.0068)*1.2);h=max(h,band(r,.3185,.0065)*1.25);
h=max(h,ring(r,a,16.,0.,.178,.318,.05)*1.);h=max(h,ring(r,a,16.,.5,.178,.293,.044)*1.22);
h=max(h,band(r,.176,.007)*1.6);h=max(h,bead(r,a,36.,.162,.0066)*1.55);
h=max(h,ring(r,a,8.,0.,.052,.156,.047)*1.35);h=max(h,ring(r,a,8.,.5,.052,.13,.036)*1.6);
h=max(h,band(r,.05,.006)*1.95);h=max(h,bead(r,a,12.,.037,.0062)*1.9);h=max(h,bead(r,a,1.,.0,.024)*2.2);return h;}
vec3 env(vec3 d){float y=d.y*.5+.5;vec3 c=mix(vec3(.05,.03,.02),vec3(.5,.42,.36),smoothstep(.2,1.,y));c+=vec3(1.,.95,.88)*smoothstep(.2,.02,abs(d.y-.36))*smoothstep(.8,.2,abs(d.x+.1))*1.7;return c+vec3(.18,.3,.55)*pow(max(-d.x,0.),3.)*.6;}
vec3 scene(vec2 p,vec2 q){float K=1.;p/=K;float sp=T*.012;vec2 g=rot(sp)*p;float px=.75/min(R.x,R.y),e=max(px,.0009);
float h=H(g),z=.011;vec2 gr=vec2(H(g+vec2(e,0.))-H(g-vec2(e,0.)),H(g+vec2(0.,e))-H(g-vec2(0.,e)))/(2.*e)*z;gr=clamp(gr,-3.,3.)*rot(sp);
float ao=0.;if(length(p)<.5)for(int i=0;i<8;i++){float a=float(i)*.785+.3;ao+=max(H(g+.013*vec2(cos(a),sin(a)))-h,0.);}ao=exp(-ao*.17);
float r=length(p),in1=smoothstep(.0,.35,h);vec2 st=vec2(fbm(p*140.),fbm(p*140.+7.))-.5,sl=vec2(fbm(p*9.),fbm(p*9.+4.))-.5;
float t=T*.16;vec3 L=normalize(vec3(.85*cos(t),.6+.25*sin(t*.7),.62)-vec3(p,0.));
/* background: dark honed stone */
vec3 ns=normalize(vec3(-st*.35-sl*.12,1.));vec3 c=vec3(.034,.036,.044)*(.55+.9*fbm(p*5.)+.35*st.x)*(.35+1.5*max(dot(ns,L),0.));c+=vec3(.05,.055,.07)*pow(max(dot(reflect(vec3(0.,0.,-1.),ns),L),0.),10.)*.6;c*=mix(.4,1.,ao);
/* old gold, polished on the high edges, darker and rougher in the hollows */
vec3 n=normalize(vec3(-gr*.8-st*.07-sl*.12,1.)),v=normalize(vec3(-p*.35,1.)),rf=reflect(-v,n);float pol=smoothstep(.35,1.5,fract(h*.999)+.4);float s=max(dot(rf,L),0.);
vec3 al=mix(vec3(.72,.4,.12),vec3(1.,.7,.31),clamp(ao*1.1,0.,1.));vec3 go=al*(env(rf)*.62+max(dot(n,L),0.)*.32)+vec3(1.,.8,.48)*(pow(s,60.)*2.6+pow(s,10.)*.42);go*=mix(.18,1.,ao)*(.82+.4*fbm(p*22.));
c=mix(c,go,in1);return tone(c*1.15)*smoothstep(1.35,.1,r*.9);}`},
pond:{bg:"radial-gradient(70% 50% at 55% 0%,#4a5a66,transparent),linear-gradient(#12303f,#04090e 70%)",f:`
/* Rings from single drops, spreading the way real ones do: a packet of short waves that widens, slows and fades. */
vec2 drop(vec2 x,float k){float P=15.,t=T+k*P/3.,i=floor(t/P),a=t-i*P;vec2 h=h22(vec2(i*1.7+3.,k*7.+1.)),c=vec2((h.x-.5)*1.7,1.05+(k-1.)*.55+(h.y-.5)*.4);vec2 d=x-c;float r=length(d)+.004,f=.02+.17*a,w=.045+.042*a,u=(r-f)/w;
float A=exp(-u*u*.8)*exp(-a*.2)*smoothstep(0.,.3,a)*smoothstep(P,P-3.,a)/(1.+r*.8);return d/r*A*cos((r-f)*(95./(1.+a*.3))+.6*u);}
vec2 swell(vec2 x){vec2 g=vec2(0.);float a=.011,f=1.1;for(int i=0;i<6;i++){float k=float(i),an=k*2.4+.6;vec2 d=vec2(cos(an),sin(an));g+=d*cos(dot(x,d)*f+T*sqrt(f)*.4+k*3.+1.2*vn(x*f*.4+k))*a;f*=1.6;a*=.72;}return g;}
/* what the water mirrors: a dusk sky, one soft bright area low down, dark overhead */
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.3,.46,.6),vec3(.02,.065,.11),smoothstep(.28,.8,y));c=mix(c,vec3(.006,.018,.034),smoothstep(.68,.98,y));vec2 u=vec2(d.x-.12,(y-.5)*1.5);return c+vec3(1.,.8,.6)*exp(-dot(u,u)*9.)*.5;}
vec3 scene(vec2 p,vec2 q){vec3 d=normalize(vec3(p.x,p.y-1.12,1.2));float t=-1.12/d.y;vec2 x=vec2(d.x,d.z)*t;vec2 g=swell(x);for(int i=0;i<3;i++)g+=drop(x,float(i))*.2;
vec3 n=normalize(vec3(-g.x,1.,-g.y)),r=reflect(d,n);float f=.03+.97*pow(1.-max(dot(-d,n),0.),4.);vec3 c=vec3(.001,.007,.011)+sky(r)*(f*1.5+.13);return tone(c*1.45*mix(1.,.28,smoothstep(.7,.97,q.y)));}`}
});

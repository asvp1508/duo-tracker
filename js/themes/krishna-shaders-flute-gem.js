/* Krishna collection, part 2: his bamboo flute under one soft light, and the Kaustubha gem. */
Object.assign(GLS,{
flute:{bg:"linear-gradient(149deg,transparent 43%,#5a2e10 44%,#d08a3c 48%,#6a3812 54%,transparent 56%),radial-gradient(circle at 40% 35%,#101a34,#03050b 70%)",f:GLN+`
float bump(float x,float w){x/=w;return exp(-x*x);}
float bnd(float s,float a,float b){return smoothstep(a-.0016,a+.0016,s)*smoothstep(b+.0016,b-.0016,s);}
/* the flute's half width along its length: bamboo joints, and gold collars standing a little proud */
float gm(float s){return max(bnd(s,-.47,-.385),bnd(s,.44,.5));}
float W(float s){float w=.071*(1.+.2*s);w*=1.+.045*bump(s+.62,.013)-.03*bump(s+.6,.02)+.05*bump(s-.7,.013)-.03*bump(s-.72,.02);float g=gm(s);
float e=bnd(s,-.47,-.46)+bnd(s,-.395,-.385)+bnd(s,.44,.449)+bnd(s,.491,.5);return w*(1.+.055*g+.04*e);}
vec3 lamp(vec3 d,float w){float y=d.y*.8-d.x*.35,x=d.x*.8+d.y*.35;vec3 c=mix(vec3(.012,.016,.03),vec3(.1,.12,.18),smoothstep(-.6,.9,d.y));c+=vec3(1.,.93,.82)*smoothstep(.2,.02,abs(y-.52))*smoothstep(.75+w,.15,abs(x+.05))*2.1;return c+vec3(.25,.38,.8)*smoothstep(.16,.0,abs(y+.72))*.22;}
vec3 scene(vec2 p,vec2 q){float an=atan(E.y*.6,E.x*.92);vec2 d=vec2(cos(an),sin(an)),b=vec2(-d.y,d.x),c0=vec2(.02,-.02);float s=dot(p-c0,d),v=dot(p-c0,b),px=1./min(R.x,R.y),w=W(s),t=T*.12;vec2 lo=vec2(-.35+.22*sin(t),.42+.06*cos(t*.8));
/* dark cloth under it, with a pool of light and the flute's own shadow */
vec2 st=vec2(gn(p*210.),gn(p*210.+7.))+.6*vec2(gn(p*90.),gn(p*90.+3.));float pool=exp(-dot(p-lo*.55,p-lo*.55)*2.6);vec3 c=vec3(.02,.027,.052)*(.14+1.4*pool)*(1.+.4*st.x+.5*gf(p*3.));
float sd=v+w*.75,shd=1.-.94*smoothstep(1.9,.35,abs(sd)/w);c*=shd;c+=vec3(.3,.14,.04)*exp(-max(v-w,0.)*26.)*step(w,v)*.028*pool;
float x=v/w;if(abs(x)<1.+2.*px/w){x=clamp(x,-.9995,.9995);float ph=asin(x),z=cos(ph),e=.0012,dw=(W(s+e)-W(s-e))/(2.*e),g=gm(s);
/* bamboo skin: long fibres, streaks and tiny pores, darker towards the joints */
vec2 uv=vec2(s,ph*.075);float f1=gn(vec2(uv.x*5.,uv.y*330.)),f2=gn(vec2(uv.x*14.+3.,uv.y*900.)),f3=gf(vec2(uv.x*2.2,uv.y*34.)),po=smoothstep(.28,.42,gn(vec2(uv.x*46.,uv.y*620.)));
float jt=bump(s+.62,.05)+bump(s-.7,.05),ln=bump(s+.612,.0032)+bump(s-.708,.0032);
vec3 al=mix(vec3(.33,.125,.03),vec3(.7,.36,.105),clamp(.55+f3*1.1+f1*.42+f2*.25,0.,1.));al*=1.-.4*po;al*=1.-.55*jt;al*=1.-.75*ln;
vec3 n=normalize(vec3(-dw-f1*.02,x+(f1*.045+f2*.03)*z,z));
/* finger holes, burnt at the edge, with the inside wall catching light */
float hs=clamp(floor((s+.29)/.118+.5),0.,5.),hc=-.29+hs*.118;vec2 ho=vec2(s-hc,(ph-.2)*w);float hr=.0225*(1.+.2*s),hd=length(ho)/hr,in1=0.,sk=0.;
if(g<.5){sk=smoothstep(1.75,1.,hd);al*=1.-.62*sk*sk;float be=smoothstep(1.22,1.02,hd)*step(.9,hd);n=normalize(n-vec3(ho/hr*be*.7,0.));in1=smoothstep(1.+1.4*px/hr,1.-1.4*px/hr,hd);}
/* gold collars: rolled edges and a worked rope pattern between them */
if(g>.5){float m=s<0.?-.4275:.47,hw=s<0.?.0325:.021,k=(s-m)/hw;float wv=sin(ph*9.+k*3.1)*sin(ph*9.-k*3.1),ed=smoothstep(1.,.86,abs(k));n=normalize(n+vec3(cos(ph*18.)*sin(k*6.2)*.16,wv*.16,0.)*ed+vec3(gn(vec2(s*130.,ph*9.)),gn(vec2(s*130.+4.,ph*9.)),0.)*.07);}
vec3 nw=vec3(d*n.x+b*n.y,n.z),V=normalize(vec3(-p*.35,1.)),r=reflect(-V,nw),L=normalize(vec3(lo,.62)-vec3(p,w*z));float df=max(dot(nw,L),0.),fr=.045+.95*pow(1.-max(dot(nw,V),0.),5.);
vec3 ev=lamp(r,.2+.1*sin(t)),bo;float fall=.45+.9*exp(-dot(p-lo*.5,p-lo*.5)*1.5);
if(g>.5)bo=ev*vec3(1.,.62,.22)*.62+vec3(1.,.6,.2)*(df*.3+pow(max(dot(r,L),0.),12.)*.5)+vec3(.035,.018,.005);
else{bo=al*(df*1.15+.035)+ev*fr*(1.-.6*sk)*(1.+f1*.4)*.95;bo+=vec3(1.,.8,.5)*pow(max(dot(r,L),0.),18.)*.1;}
vec3 iw=vec3(.2,.075,.02)*smoothstep(-.1,1.,-ho.y/hr)*smoothstep(.45,1.,hd)*.55*max(L.z,0.)+vec3(.002);bo=mix(bo,iw,in1);
bo*=fall*(.4+.6*smoothstep(-1.,-.2,x));bo*=1.-.5*max(bump(s+.3775,.007),max(bump(s+.4775,.007),max(bump(s-.4325,.007),bump(s-.5075,.007))))*(1.-g);
c=mix(c,bo,smoothstep(1.+px/w,1.-px/w,abs(v/w)));}
return tone(c*1.35);}`},
kaustubha:{bg:"radial-gradient(circle at 50% 50%,#ff7a4a 0 2%,#c0102a 8%,#4a0210 24%,#12030a 44%,#050205 70%)",f:GLN+`
/* A cut ruby, traced for real: light bends in, bounces between the facets and comes back out redder the further it went. */
vec2 el=vec2(1.,.84);
void pl(vec3 n,float k,vec3 o,vec3 d,inout float t,inout vec3 m){float a=dot(n,d);if(a>1e-4){float s=(k-dot(n,o))/a;if(s<t){t=s;m=n;}}}
/* the way out from inside: every facet is one plane */
float hit(vec3 o,vec3 d,out vec3 m){float t=9.;m=vec3(0.,0.,1.);pl(m,.33,o,d,t,m);for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 c=vec2(cos(a),sin(a)),e=vec2(cos(a+.3927),sin(a+.3927)),g=vec2(cos(a+.19),sin(a+.19)),h=vec2(cos(a-.19),sin(a-.19));
float kc=length(c*el),ke=length(e*el),kg=length(g*el),kh=length(h*el);pl(vec3(c*.62,.785),.62*kc,o,d,t,m);pl(vec3(e*.42,.9075),.42*ke+.1,o,d,t,m);pl(vec3(g*.76,.65),.76*kg+.012,o,d,t,m);pl(vec3(h*.76,.65),.76*kh+.012,o,d,t,m);
pl(vec3(c*.66,-.751),.66*kc+.02,o,d,t,m);pl(vec3(g*.77,-.638),.77*kg+.035,o,d,t,m);pl(vec3(h*.77,-.638),.77*kh+.035,o,d,t,m);}
/* the thin polished rim is an oval cylinder */
vec2 a=o.xy/el,c=d.xy/el;float A=dot(c,c)+1e-6,B=dot(a,c),s=(-B+sqrt(max(B*B-A*(dot(a,a)-.955),0.)))/A;if(s<t){t=s;m=normalize(vec3((a+c*s)/el,0.));}return t;}
vec3 env(vec3 d){float w=.3*sin(T*.13);vec3 c=vec3(.012,.012,.02)+vec3(.12,.11,.14)*smoothstep(-.2,1.,d.y);c+=vec3(1.,.96,.92)*smoothstep(.3,.0,abs(d.x+.4+w))*smoothstep(.26,.0,abs(d.y-.5))*3.4;c+=vec3(1.,.9,.8)*pow(max(dot(d,normalize(vec3(.5,-.35,.8))),0.),14.)*3.2+vec3(1.)*pow(max(dot(d,normalize(vec3(-.45,-.55,.7))),0.),30.)*4.+vec3(1.)*pow(max(dot(d,normalize(vec3(.1,.5,.86))),0.),50.)*4.;c+=vec3(.8,.85,1.)*smoothstep(.1,.03,abs(d.x-.66+w*.5))*smoothstep(.6,.3,abs(d.y))*1.1;return c;}
vec3 gem(vec3 o,vec3 d,mat2 r1,mat2 r2){
/* from outside in: start past the stone and look back for the last plane crossed going in */
vec3 m,b=vec3(0.);float ti=-9.,te=9.;vec3 nn=vec3(0.);
{vec3 f;float s;
#define Q(N,K) {f=N;s=dot(f,d);float x=(K-dot(f,o))/s;if(s<0.){if(x>ti){ti=x;nn=f;}}else te=min(te,x);}
Q(vec3(0.,0.,1.),.33)for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 c=vec2(cos(a),sin(a)),e=vec2(cos(a+.3927),sin(a+.3927)),g=vec2(cos(a+.19),sin(a+.19)),h=vec2(cos(a-.19),sin(a-.19));float kc=length(c*el),ke=length(e*el),kg=length(g*el),kh=length(h*el);
Q(vec3(c*.62,.785),.62*kc)Q(vec3(e*.42,.9075),.42*ke+.1)Q(vec3(g*.76,.65),.76*kg+.012)Q(vec3(h*.76,.65),.76*kh+.012)Q(vec3(c*.66,-.751),.66*kc+.02)}}
{vec2 a=o.xy/el,c=d.xy/el;float A=dot(c,c)+1e-6,B=dot(a,c),D=B*B-A*(dot(a,a)-.955);if(D<0.)return vec3(-1.);D=sqrt(D);float s=(-B-D)/A;if(s>ti){ti=s;nn=normalize(vec3((a+c*s)/el,0.));}te=min(te,(-B+D)/A);}
if(ti>te)return vec3(-1.);vec3 x=o+d*ti,rf=reflect(d,nn);rf.yz=r2*rf.yz;rf.xy=r1*rf.xy;float fr=.076+.924*pow(1.-max(dot(-d,nn),0.),5.);b+=env(rf)*fr;
vec3 k=refract(d,nn,.568),th=vec3(1.-fr);float pul=.85+.15*sin(T*.5);
for(int i=0;i<6;i++){float s=hit(x-k*1e-3,k,m);s=max(s,0.);vec3 ab=exp(-s*vec3(.42,2.1,1.6));
/* the glow at its heart, added up along this stretch of the path */
vec3 z=x-vec3(0.,0.,-.12);float bb=dot(z,k),hh=sqrt(max(dot(z,z)-bb*bb,0.)+.008),gl=(atan((bb+s)/hh)-atan(bb/hh))/hh;b+=th*vec3(1.,.085,.03)*gl*.018*pul;
th*=ab;x+=k*s;vec3 ou=refract(k,-m,1.76);if(dot(ou,ou)>.1){float f=.076+.924*pow(1.-max(dot(ou,m),0.),5.);vec3 w=ou;w.yz=r2*w.yz;w.xy=r1*w.xy;b+=th*(1.-f)*env(w)*vec3(1.,.42,.4)*1.5;th*=f;}k=reflect(k,m);}
return b;}
vec3 scene(vec2 p,vec2 q){float S=2.75,t=T*.1;vec2 g=p*S;float r=length(p*vec2(.88,1.));
vec3 c=vec3(.3,.012,.02)*exp(-r*4.6)*.55+vec3(.012,.006,.011)*(1.+gf(p*2.5));
/* its setting: a gold bezel with a ring of tiny beads, seen from above */
float R0=length(g/el),dR=(R0-1.)*.92,px=S/min(R.x,R.y);if(dR>-.12&&dR<.24){float a=atan(g.y/el.y,g.x/el.x),k=(dR-.03)/.045,h1=clamp(1.-k*k,0.,1.);vec2 o1=normalize(g/(el*el)),tn=vec2(-o1.y,o1.x);vec3 n=vec3(0.,0.,1.);float m=smoothstep(1.+px/.045,1.-px/.045,abs(k));n=vec3(o1*k*.92,sqrt(max(1.-k*k*.85,.02)));
float s=6.2832/64.,ab=(mod(a,s)-.5*s),rr=.036;vec2 b=vec2(ab*mix(1.,.84,abs(cos(a))),(dR-.109));float bl=length(b)/rr;if(bl<1.){n=vec3((o1*b.y+tn*b.x)/rr,sqrt(1.-bl*bl));m=smoothstep(1.,1.-px/rr,bl);}
float k3=(dR-.158)/.014;if(abs(k3)<1.){n=vec3(o1*k3*.9,sqrt(1.-k3*k3*.8));m=smoothstep(1.,1.-px/.014,abs(k3));}
n=normalize(n+vec3(gn(g*40.),gn(g*40.+7.),0.)*.12);vec3 rf=reflect(normalize(vec3(g*.06,-1.)),n);vec3 e=env(rf)*.62+vec3(.05)+vec3(1.)*pow(max(dot(rf,normalize(vec3(-.5,.6,.65))),0.),8.)*.55;c*=1.-.6*smoothstep(.3,.1,dR);c=mix(c,e*vec3(1.,.6,.22)+vec3(.5,.02,.01)*max(-dot(n.xy,o1),0.)*.35,m);}
if(length(g*vec2(.9,1.))<1.12){float an=t*1.6,tl=.07*cos(t*1.3)-.02;mat2 a=rot(an),b=rot(tl);vec3 acc=vec3(0.);float cv=0.,o=.25/min(R.x,R.y)*S;for(int i=0;i<2;i++){vec2 s=g*.835+(i==0?vec2(o,o*.4):-vec2(o,o*.4));vec3 ro=vec3(s,3.),rd=normalize(vec3(s*.05,-1.));
ro.yz=ro.yz*b;rd.yz=rd.yz*b;vec3 h=gem(ro,rd,a,b);if(h.x>=0.){acc+=h;cv+=.5;}}c=mix(c,acc*.5/max(cv,.5),cv*smoothstep(.985,.965,R0));}
return tone(c*1.5);}`}
});

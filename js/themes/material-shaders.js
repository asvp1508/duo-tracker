/* More of the Studio collection: black opal, one oil-lamp flame, and a mandala carved in sandalwood. */
Object.assign(GLS,{
opal:{bg:"radial-gradient(circle at 30% 30%,#0f8f6a55,transparent 30%),radial-gradient(circle at 65% 55%,#2a4cff55,transparent 32%),radial-gradient(circle at 50% 75%,#ff4a2a44,transparent 24%),#05070c",f:GLN+`
vec3 hue(float x){x=clamp(x,0.,1.);vec3 c=vec3(smoothstep(.52,.86,x)+.35*smoothstep(.16,.0,x),smoothstep(.12,.42,x)*smoothstep(.98,.62,x),smoothstep(.5,.24,x));c=mix(c,c.gbr,.12)+vec3(.03,.08,.09);return c;}
/* One layer of the stone: patches of stacked silica, each tilted its own way, so each lights up its own colour as the light moves. */
float g3(vec2 p){return .6*gn(p)+.3*gn(rot(.6)*p*2.1+3.7)+.15*gn(rot(1.2)*p*4.3+7.);}
vec3 fire(vec2 p,float k,vec2 l,float so,vec2 wp){p+=wp+vec2(gn(p*4.+k),gn(p*4.+k+2.))*.09;vec3 v=vor(p);vec2 h=h22(v.yz+k*3.1),h2=h22(v.yz+k*7.7+2.);vec2 tl=(h-.5)*2.;
float a=dot(tl,l),ph=.5+.42*sin(a*3.2+h2.x*6.28)+.12*wp.x*3.,br=pow(.5+.5*sin(a*4.1+h2.y*6.28),1.7);vec2 g=rot(h.x*6.28)*p;
float st=.85+.3*gn(vec2(g.x*1.2,g.y*13.))+.22*gn(vec2(g.x*3.,g.y*40.)),cl=smoothstep(-.32,.4,gn(p*1.9+h*5.));return hue(ph)*br*st*cl*smoothstep(0.,so,v.x);}
vec3 scene(vec2 p,vec2 q){float t=T*.075;vec2 l=vec2(sin(t),cos(t*.83)),dr=vec2(t*.05,0.);vec2 pr=l*.03;
vec2 wp=vec2(gn(p*4.4),gn(p*4.4+5.))*.3;float cv=g3(p*1.15+4.),m1=g3(p*2.6+31.);vec3 c=mix(vec3(.004,.006,.011),vec3(.012,.02,.034),smoothstep(-.4,.5,cv));
float veil=smoothstep(-.4,.12,g3(p*1.1+9.+dr)),veil2=smoothstep(-.35,.2,g3(p*1.8+20.));
c+=fire(p*2.6+pr*.6,1.,l,.2,wp)*.2*veil;c+=fire(p*6.+pr*1.6+3.,2.,l*1.2,.06,wp.yx)*.6*veil*veil2;c+=fire(p*14.+pr*4.+8.,3.,l*1.4,.07,-wp)*.55*smoothstep(-.2,.3,m1);c+=fire(p*34.+pr*9.+2.,4.,l*1.7,.1,wp)*.5*smoothstep(.12,-.35,m1);
c*=.55+.6*smoothstep(-.3,.4,gn(p*7.));
/* polished dome: a faint curve and one soft window of light */
vec3 n=normalize(vec3(p*.55+vec2(gn(p*2.),gn(p*2.+4.))*.03,1.)),r=reflect(vec3(0.,0.,-1.),n);vec2 w=(r.xy-vec2(-.42+.12*l.x,.36+.06*l.y));w=rot(.3)*w;c+=vec3(.8,.9,1.)*(smoothstep(.24,.0,abs(w.x))*smoothstep(.17,.0,abs(w.y))*.075+.012*smoothstep(-.2,.9,r.y));
return tone(c*1.9*mix(1.,.5,smoothstep(.76,1.,q.y)));}`},
flame:{bg:"radial-gradient(ellipse 3% 12% at 50% 50%,#fff2c0,#ffb040 50%,transparent),radial-gradient(circle at 50% 55%,#7a3208 0,#1c0a03 26%,#050302 60%)",f:GLN+`
/* One oil lamp. The clay bowl is a real 3D shape lit only by its flame; the flame is thin glowing gas, so it adds light and hides nothing. */
vec3 fl;float fk;
float smx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float smn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
/* x = distance, y = 0 clay, 1 oil, 2 wick, 3 floor */
vec2 map(vec3 p){float a=atan(p.z,p.x),sp=exp(-pow(a/.42,2.)),r=length(p.xz)/(1.+.34*sp),y=p.y-.018*sp;vec2 k=vec2(r,y);float ou=(length(k/vec2(.2,.115))-1.)*.1,in1=(length((k-vec2(0.,.012))/vec2(.182,.1))-1.)*.09;
float d=smx(smx(ou,-in1,.012),y-.004,.012);d=smx(d,-.098-y,.01);d=max(d,-9.);float rib=.0012*sin(y*230.)*smoothstep(-.09,-.03,y)*smoothstep(-.004,-.02,y);d=(d-rib)*.72;vec2 m=vec2(d,0.);
float oil=max(abs(p.y+.03)-.001,in1*.8);if(oil<m.x)m=vec2(oil,1.);vec3 w=p-vec3(.11,-.03,0.);float h=clamp(dot(w,vec3(.86,.51,0.))/.142,0.,1.);float wk=(length(w-vec3(.122,.0725,0.)*h)-.0066-.0006*sin(h*46.+atan(w.z,w.y-h*.0725)*2.))*.7;if(wk<m.x)m=vec2(wk,2.);
float f=p.y+.098;if(f<m.x)m=vec2(f,3.);return m;}
vec3 nor(vec3 p){vec2 e=vec2(.0009,-.0009);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
/* flame, side on: y runs 0 to 1 from wick to tip */
vec4 fla(vec2 u,float px){float H=.235*(1.+.035*sin(T*1.7)+.02*sin(T*4.3+1.)),y=u.y/H;float sw=(gn(vec2(T*.55,2.))*.05+gn(vec2(T*1.9-y*1.1,5.))*.022)*y*y;float x=(u.x-sw)/H;if(y<-.12||y>1.15)return vec4(0.);
if(y>1.02||y<-.075)return vec4(0.);float w=.158*pow((y+.075)/.36,.55)*mix(1.,pow(1.-clamp((y-.2)/.82,0.,1.),.92),smoothstep(.12,.42,y));float e=abs(x)/max(w,.004),in1=clamp(1.-e*e,0.,1.),th=sqrt(in1);float sf=smoothstep(1.,.72,e);
float lum=smoothstep(.1,.42,y)*mix(1.,.0,smoothstep(.6,1.03,y));float dk=exp(-pow(x/.052,2.)-pow((y-.1)/.15,2.));vec3 hot=mix(vec3(1.,.36,.05),vec3(1.,.78,.36),smoothstep(.1,.75,th));hot=mix(hot,vec3(1.,.88,.58),smoothstep(.55,1.,th)*smoothstep(.2,.5,y)*smoothstep(1.,.6,y));
vec3 c=hot*sf*lum*(.35+.85*th)*(1.-.55*dk);c+=vec3(.5,.17,.03)*sf*(1.-lum)*.2*(1.-dk*.6);c+=vec3(.05,.16,.85)*smoothstep(.34,-.02,y)*smoothstep(-.09,.0,y)*smoothstep(1.06,.8,e)*(.2+.8*pow(min(e,1.),3.))*.5;return vec4(c,sf*lum);}
vec3 scene(vec2 p,vec2 q){p-=vec2(max(E.x-.5,0.)-.02,-.25);p/=1.15;float px=1./min(R.x,R.y);fk=1.+.05*sin(T*1.7)+.05*gn(vec2(T*2.3,1.));fl=vec3(.245,.165,0.);
/* camera a little above, looking down */
float ti=.36;vec3 ro=vec3(p.x+.11,p.y*cos(ti)+1.6*sin(ti),1.6*cos(ti)-p.y*sin(ti)),rd=vec3(0.,-sin(ti),-cos(ti));float t=1.1,m=-1.;vec3 c=vec3(0.),x;
float tf=(ro.y+.098)/sin(ti);if(abs(p.x+.0)<.36&&p.y<.13&&p.y>-.24){for(int i=0;i<70;i++){vec2 h=map(ro+rd*t);if(h.x<.0005){m=h.y;break;}t+=h.x;if(t>tf)break;}}if(m<0.){t=tf;m=3.;}x=ro+rd*t;
vec3 n=m>2.5?vec3(0.,1.,0.):nor(x),l=fl-x;float d2=dot(l,l);l/=sqrt(d2);float at=.03/(d2+.012)*fk;
/* soft shadow of the bowl on the table */
float s=1.;{float u=.012;for(int i=0;i<22;i++){float h=map(x+n*.002+l*u).x;s=min(s,7.*h/u);u+=clamp(h,.006,.05);if(u*u>d2*.8||s<.01)break;}s=clamp(s,0.,1.);if(m>1.5&&m<2.5)s=1.;s=.05+.95*s;}
vec3 al;float sp=0.;if(m<.5){float g=gf(x.xz*26.+x.y*30.),g2=gn(vec2(atan(x.z,x.x)*30.,x.y*300.));al=mix(vec3(.3,.09,.035),vec3(.52,.19,.075),.5+g*.8+g2*.25);n=normalize(n+vec3(gn(x.xy*160.),gn(x.yz*160.),gn(x.xz*160.))*.16);sp=.05;al*=mix(1.,.28,smoothstep(.09,.03,length(x-vec3(.25,.0,0.))));}
else if(m<1.5){al=vec3(.11,.045,.008);n=normalize(vec3(gn(x.xz*30.+T*.2)*.03,1.,gn(x.xz*30.+4.)*.03));sp=1.2;}else if(m<2.5){float h=clamp((x.y+.03)/.072,0.,1.);al=mix(vec3(.5,.4,.26),vec3(.012),smoothstep(.55,.9,h));c+=vec3(1.,.2,.02)*smoothstep(.93,1.,h)*.22;}
else{float g=gf(vec2(x.x*3.,x.z*34.)),g2=gn(vec2(x.x*14.,x.z*260.));al=vec3(.2,.085,.035)*(.8+.9*g+.4*g2);n=normalize(vec3(g2*.05,1.,g*.12));sp=.22;}
float df=max(dot(n,l),0.);c+=al*vec3(1.,.6,.24)*(df*s*at*3.4+at*.09+.012);vec3 r=reflect(rd,n);c+=vec3(1.,.62,.24)*pow(max(dot(r,l),0.),m>.5&&m<1.5?90.:14.)*sp*s*at*1.4;c*=mix(1.,smoothstep(2.2,.2,length(x.xz)),step(2.5,m));if(m>1.5&&m<2.5)c*=mix(1.,.5,smoothstep(.0,.05,x.y));
/* the flame, its glow in the air and its light caught in the eye */
vec2 u=p-vec2(.232-.11,(.165-.045)*0.+.0415*cos(ti)-.0+.005);vec4 f=fla(u,px);c=c*(1.-.55*f.a)+f.rgb*1.35;float g=length((u-vec2(0.,.1))*vec2(1.25,.85));c+=(vec3(1.,.5,.16)*exp(-g*17.)*.3+vec3(1.,.36,.08)*exp(-g*5.2)*.085+vec3(.8,.25,.06)*exp(-g*2.)*.016)*fk;
return tone(c*1.3);}`},
sandalwood:{bg:"radial-gradient(circle at 50% 50%,#a86a38 0 4%,#4a2812 5% 12%,#8a5228 13% 26%,#3a1e0c 27% 34%,#6a3c1c 35% 44%,#241207)",f:GLN+`
float dome(float d,float w){d=clamp(d/w,0.,1.);return sqrt(d*(2.-d));}
/* n carved petals between r0 and r1: a raised lip, a scooped middle and a spine */
float pet(float r,float a,float n,float of,float r0,float r1,float wd,float sh){float s=6.2832/n;a=mod(a+of*s,s)-.5*s;vec2 q=r*vec2(cos(a),sin(a));float t=(q.x-r0)/(r1-r0);if(t<=0.||t>=1.)return 0.;float w=wd*pow(t,.42)*pow(1.-t,sh)*1.75,d=w-abs(q.y);if(d<0.)return 0.;
float k=d/wd;return dome(d,wd*.16)*.62-.3*smoothstep(.16,.42,k)*(1.-.45*t)+.3*exp(-pow(q.y/(wd*.07),2.))*smoothstep(.06,.3,t)*smoothstep(.95,.55,t)+.16*t;}
float bnd(float r,float r0,float w){return dome(w-abs(r-r0),w);}
float bead(float r,float a,float n,float r0,float z){float s=6.2832/n;a=mod(a,s)-.5*s;float d=length(r*vec2(cos(a),sin(a))-vec2(r0,0.));return d<z?sqrt(1.-d*d/(z*z)):0.;}
/* a running vine: a wave with a curl and a leaf in every bend */
float vine(float r,float a,float n,float r0,float am){float s=6.2832/n,k=a/s,sg=mod(floor(k*2.),2.)<1.?1.:-1.;float c=r-r0-am*sin(k*6.2832),h=dome(.0052-abs(c)*.8,.0052);float f=(fract(k*2.)-.5)*.5*s*r0;vec2 q=vec2(f,(r-r0+am*.28*sg)*sg);float l=length(q),an=atan(q.y,q.x);
float sp=abs(l-.0032*(an+3.1416)-.002);h=max(h,dome(.0036-sp,.0036)*step(l,.0225)*.95);return max(h,bead(l,0.,1.,0.,.0062));}
float M(vec2 p){float r=length(p),a=atan(p.y,p.x),h=0.;
if(r<.2){h=max(h,pet(r,a,8.,0.,.045,.185,.05,.55)*1.);h=max(h,pet(r,a,8.,.5,.04,.142,.036,.55)*1.35);h=max(h,bnd(r,.045,.007)*1.45);h=max(h,bead(r,a,10.,.03,.0062)*1.4);h=max(h,bead(r,a,1.,0.,.02)*1.7);}
h=max(h,bnd(r,.196,.0075)*1.1);h=max(h,bead(r,a,48.,.2125,.0062)*.9);h=max(h,bnd(r,.2265,.005)*1.);
if(r>.23&&r<.3)h=max(h,vine(r,a,14.,.2645,.0155)*.85);h=max(h,bnd(r,.302,.0055)*1.05);
if(r>.3){h=max(h,pet(r,a,24.,0.,.306,.418,.031,.5)*.85);h=max(h,pet(r,a,24.,.5,.306,.385,.022,.5)*1.15);}h=max(h,bnd(r,.428,.007)*1.1);h=max(h,bead(r,a,90.,.446,.0068)*.95);h=max(h,bnd(r,.4635,.0065)*1.1);
/* past the wheel: rows of the same petals, fading into plain wood */
if(r>.47){h=max(h,pet(r,a,32.,0.,.474,.62,.04,.5)*.8);h=max(h,pet(r,a,32.,.5,.474,.572,.027,.5)*1.1);h=max(h,bnd(r,.634,.008));h=max(h,bead(r,a,110.,.655,.008)*.9);h=max(h,bnd(r,.676,.008));if(r>.684)h=max(h,pet(r,a,40.,0.,.688,.86,.046,.5)*.8);if(r>.684)h=max(h,pet(r,a,40.,.5,.688,.8,.03,.5)*1.05);h=max(h,bnd(r,.876,.009));h=max(h,step(.885,r)*.75);}return h;}
/* the block itself: long grain with tight growth rings */
float grain(vec2 p){float w=p.y*1.+.09*gn(vec2(p.x*.9,p.y*2.6))+.025*gn(vec2(p.x*3.,p.y*9.));float g=sin(w*150.+3.*gn(vec2(p.x*.7,w*8.)));return .5+.5*g*(.5+gn(vec2(p.x,w*14.))*1.2);}
vec3 scene(vec2 p,vec2 q){p/=1.06;float px=.75/min(R.x,R.y),e=max(px,.0008),z=.0135,h=M(p);vec2 g=vec2(M(p+vec2(e,0.))-h,M(p+vec2(0.,e))-h)/e*z;g=clamp(g,-2.4,2.4);
float t=T*.14;vec3 lp=vec3(.68*cos(t),.12+.56*sin(t),.4),L=normalize(lp-vec3(p,0.));
float ao=0.;for(int i=0;i<5;i++){float a=float(i)*1.2566+.2;ao+=1.6*max(M(p+.012*vec2(cos(a),sin(a)))-h,0.);}ao=exp(-ao*.24);float sh=0.;for(int i=1;i<5;i++){float s=float(i)*.0062;sh=max(sh,(M(p+normalize(L.xy)*s)-h)*z-s*L.z/length(L.xy));}sh=1.-smoothstep(0.,.0075,sh);
float gr=grain(p),fb=gn(vec2(p.x*26.,p.y*420.)),fb2=gn(vec2(p.x*60.,p.y*900.)),cl=gf(p*2.2+3.);vec3 al=mix(vec3(.3,.125,.045),vec3(.6,.31,.135),clamp(.42+.38*gr+.5*cl+.25*fb,0.,1.));
al*=1.-.3*smoothstep(.2,.4,gn(vec2(p.x*18.,p.y*300.)+9.));al*=mix(vec3(.42,.3,.24),vec3(1.),smoothstep(.0,1.,ao*.6+.4*smoothstep(0.,.8,h)));
/* chisel marks in the flats, softened edges on the high points */
vec2 ch=vec2(gn(p*48.),gn(p*48.+5.))*.12*(1.-smoothstep(0.,.3,h));vec3 n=normalize(vec3(-g*.95-ch-vec2(0.,fb*.075+fb2*.05),1.)),V=normalize(vec3(-p*.4,1.)),H=normalize(L+V);
float df=max(dot(n,L),0.),nh=max(dot(n,H),0.),at=1.3/(.7+1.5*dot(lp-vec3(p,0.),lp-vec3(p,0.)));vec3 c=al*(df*sh*at*1.55+.05*ao*(1.+n.y*.6));c+=vec3(1.,.72,.45)*(pow(nh,16.)*.085+pow(nh,70.)*.09)*sh*at*(1.+fb*1.2)*smoothstep(-.1,.7,h);c+=al*vec3(1.,.5,.25)*(1.-sh)*at*.05;
return tone(c*.8*mix(1.,.55,smoothstep(.78,1.,q.y)));}`}
});

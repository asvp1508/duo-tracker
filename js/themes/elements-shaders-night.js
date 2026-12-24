/* Elements collection, part 3: small lights in the dark (firefly forest, diya river). */
Object.assign(GLS,{
grove:{bg:"repeating-linear-gradient(90deg,#02090a 0 14px,transparent 14px 70px,#041210 70px 78px,transparent 78px 130px),radial-gradient(40% 40% at 60% 38%,#bfeee088,transparent),linear-gradient(#0a2a2c,#123c38 60%,#020a09)",f:`
/* Seven rows of trees, far to near, with mist between them. Nearer rows slide past faster, so it feels like a slow walk. */
vec3 scene(vec2 p,vec2 q){vec2 M=vec2(E.x*.22,E.y*.26);float m=length(p-M);vec3 mist=vec3(.1,.3,.29),c=mix(vec3(.05,.17,.18),vec3(.015,.05,.065),smoothstep(-.3,.7,p.y))+vec3(.5,.85,.76)*(exp(-m*3.2)*.55+exp(-m*m*60.)*.35)+vec3(1.,1.,.92)*smoothstep(.052,.046,m)*.75;
float an=atan(p.y-M.y,p.x-M.x);for(int i=0;i<7;i++){float k=float(i),t=k/6.,s=mix(8.5,1.25,pow(t,.75)),u=(p.x+T*.0035*(1.+k*k*.35))*s+k*7.3,wob=(vn(vec2(p.y*s*.55,k+floor(u)))-.5)*.1;float gy=-.2-.27*t-(E.y-.5)*.55*t+.05*vn(vec2(u*1.3,k))+.035*vn(vec2(u*7.,k+2.))*(.4+t)+.02*abs(vn(vec2(u*31.,k))-.5);
float id=floor(u),h=h21(vec2(id,k+2.)),x=fract(u)-.5-(h-.5)*.45-wob-(p.y+.2)*(h-.5)*.12*s*.4,ax=abs(x),y=(p.y-gy)*s;float w=(.045+.05*h)*(1.+1.1*exp(-max(y,0.)*3.5))*(1.-.05*y),px=1.5*s/min(R.x,R.y);
float tr=smoothstep(px,-px,ax-w),z=fract(y*.85+h*3.-ax*1.1-.22*vn(vec2(x*5.,id))),bt=.055*max(1.-ax*2.3,0.);tr=max(tr,smoothstep(px,-px,abs(z-.5)-bt)*step(.9,y)*step(ax,.45)*step(.3,h21(vec2(id,floor(y*.85+h*3.-ax*1.1)))));
float lf=fbm(vec2(u*2.6+T*.012,p.y*s*2.6+k*5.)),can=smoothstep(.0,.06+px,lf-1.04+smoothstep(.02,E.y*1.15,p.y)*(.62+.22*t));tr=max(tr,can*step(0.,y));tr=max(tr,smoothstep(px*.6,-px*.6,(p.y-gy)*s));
vec3 dk=mix(mist*(.95-.6*t),vec3(.003,.011,.012),pow(t,.55));float rim=smoothstep(w*.25,w,x*sign(M.x-p.x))*step(ax,w*1.05)*exp(-m*2.2);dk+=vec3(.35,.7,.6)*rim*.35*(1.-.4*t)+vec3(.05,.13,.1)*vn(vec2(x*70.,y*5.))*tr*(1.-t)*.4;c=mix(c,dk,tr);
float f=fbm(vec2(p.x*1.6+T*.018*(1.+k*.3)+k*3.,p.y*3.4+k));c=mix(c,mist*(1.05+.9*exp(-m*2.4)),smoothstep(.35,.85,f)*smoothstep(.28,-.28,p.y-gy-.05)*.3*(1.-t*.55));}
float ry=pow(vn(vec2(an*11.,T*.03))*.6+vn(vec2(an*27.,2.-T*.04))*.4,2.);c+=vec3(.3,.62,.54)*ry*exp(-m*2.1)*smoothstep(.05,.25,m)*.55;
for(int i=0;i<4;i++){float k=float(i),s=11.-k*2.6;vec2 g=p*s+vec2(T*.03*k,k*4.),id=floor(g);float h=h21(id+k*13.);vec2 o=fract(g)-.5-.27*vec2(sin(T*(.25+.3*h)+h*40.),cos(T*(.2+.35*h)+h*70.));float d=dot(o,o),on=pow(.5+.5*sin(T*(.6+h)+h*90.),3.);
float cut=smoothstep(.25,.05,d);c+=vec3(.95,1.,.35)*on*step(.62,h)*smoothstep(.36,-.12,p.y-(E.y-.5)*.4)*(exp(-d*(1500.-k*260.))*1.7+exp(-d*60.)*.24+exp(-d*14.)*.07*cut)*cut;}return tone(c*1.1);}`},
diya:{bg:"radial-gradient(circle at 24% 70%,#ffc15c 0 1%,#ff8a2a66 4%,transparent 10%),radial-gradient(circle at 70% 78%,#ffd27a 0 1.4%,#ff8a2a77 5%,transparent 13%),radial-gradient(circle at 50% 60%,#ffc15c 0 .7%,transparent 6%),linear-gradient(#070820,#231a44 46%,#5a2f3e 50%,#0c0b22 54%,#05050f)",f:`
/* Leaf boats with a flame, set out in rows down the river and drifting toward you; each one lights the water under it. */
float sp(float x,float w,float h){float a=abs(x)/w;return a>1.?0.:h*(pow(1.-a,.8)*.72+.1*step(a,.5)+.05*step(a,.24)+.22*smoothstep(.07,.0,a));}
float bank(float x){float u=x*2.1+3.,i=floor(u),f=fract(u)-.5,h=h21(vec2(i,4.)),b=.028+.02*step(.45,h21(vec2(floor(x*9.),1.)));b=max(b,sp(f-(h-.5)*.3,.075+.05*h,.09+.12*h)*step(.35,h));b=max(b,sp(f+.3*h,.05,.08));return max(b,.022+.016*floor(3.*vn(vec2(x*6.,9.)))/2.);}
vec3 far(vec2 p,float mo){vec3 c=mix(vec3(.34,.17,.24),vec3(.055,.05,.16),smoothstep(0.,.26,p.y));c=mix(c,vec3(.012,.014,.05),smoothstep(.18,.75,p.y))+stars(p*1.2)*smoothstep(.12,.4,p.y);vec2 m=p-vec2(E.x*.48,.3);float r=length(m);
c+=vec3(1.,.9,.72)*mo*smoothstep(.036,.033,r)*(.75-.3*fbm(m*50.))+vec3(.6,.45,.45)*exp(-r*7.)*.32;float b=bank(p.x),y=p.y;if(y<b){vec2 g=vec2(p.x*85.,y*110.),i=floor(g),f=fract(g)-.5;float h=h21(i+3.);
c=mix(vec3(.085,.05,.085),vec3(.035,.022,.05),y/b)+vec3(1.,.55,.18)*exp(-dot(f,f)*14.)*step(.84,h)*(.6+.4*sin(T*(1.+h)+h*50.))*1.2;}return c+vec3(.5,.24,.16)*exp(-y*16.)*.4;}
vec3 scene(vec2 p,vec2 q){float hy=p.y-E.y*.24;if(hy>0.)return tone(far(vec2(p.x,hy),1.));float y=-hy,z=.42/(y+.004);float wv=(vn(vec2(p.x*z*2.6,z*3.4+T*.35))-.5)+(vn(vec2(p.x*z*7.,z*9.-T*.6))-.5)*.5;vec2 rp=vec2(p.x+wv*.025,y*1.05+wv*.05*smoothstep(0.,.2,y)+.002);
vec3 c=far(max(rp,vec2(-9.,0.)),0.)*mix(.75,.3,smoothstep(0.,.5,y))+vec3(.006,.008,.024);c*=.8+.7*wv;float tt=T*.07,ft=fract(tt);vec3 fr=vec3(0.);
for(int i=17;i>=0;i--){float k=float(i),Z=.34/(1.24*E.y)*exp(.235*(k+1.-ft)),row=k+floor(tt),y0=-.42/Z,w=1.02;float fd=smoothstep(0.,1.2,k+1.-ft)*smoothstep(18.,13.,k+1.-ft);
float u=p.x*Z/w+h21(vec2(row,3.))*7.+.05*sin(T*.3+row),id=floor(u),h=h21(vec2(id,row));if(h<.38)continue;float jx=(h21(vec2(id,row+9.))-.5)*.42;vec2 d=vec2((fract(u)-.5-jx)*w,(hy-y0)*Z-.012*sin(T*1.1+h*40.));d*=1.75;
float ed=smoothstep(.5,.3,abs(fract(u)-.5)),fk=.86+.14*sin(T*(5.+h*3.)+h*60.)*sin(T*3.1+h*20.),fg=exp(-Z*.055)*fd;
float bl=length(vec2(d.x,(d.y-.012)*2.6)),px=2.*Z/min(R.x,R.y);vec3 gw=vec3(1.,.5,.13)*fk;c+=gw*(.02/(dot(d-vec2(0.,.06),d-vec2(0.,.06))+.05)*.55)*ed*fg*step(-.42,d.y)*smoothstep(-.42,0.,d.y);
if(d.y<.03){float sx=d.x+wv*.13*smoothstep(0.,-.4,d.y);c+=gw*exp(-sx*sx*110.)*exp(d.y*2.7)*(.45+1.5*max(wv+.25,0.))*1.05*ed*fg*smoothstep(.03,-.05,d.y);}
if(d.y>-.09&&d.y<.24&&abs(d.x)<.16){float an=atan(d.y-.012,d.x),pe=.108+.013*abs(sin(an*9.));float bo=smoothstep(px,-px,bl-pe);vec3 bc=mix(vec3(.05,.13,.045),vec3(1.,.3,.02),smoothstep(-.012,.012,d.y)*(.45+.55*abs(sin(an*9.))));bc*=.12+1.05*exp(-bl*15.)*fk+.1*smoothstep(-.02,.05,d.y);bc*=.7+.6*vn(vec2(an*24.,bl*50.));
float cu=smoothstep(px,-px,length(vec2(d.x,(d.y-.024)*1.9))-.052);bc=mix(bc,vec3(.62,.24,.09)*(.4+1.2*smoothstep(-.02,.05,d.y)),cu);c=mix(c,bc,bo*fd);
vec2 f=d-vec2(.006*sin(T*4.+h*30.)*smoothstep(.03,.14,d.y),.05);float fy=clamp(f.y/.115,0.,1.),fw=.024*sqrt(fy+.02)*(1.-fy)*1.75,fm=smoothstep(px+.006,-px,abs(f.x)-fw)*step(0.,f.y)*step(f.y,.115);c+=mix(vec3(1.,.82,.42),vec3(1.,.45,.1),fy)*fm*2.3*fk*fd+vec3(1.,.6,.2)*exp(-dot(f-vec2(0.,.04),f-vec2(0.,.04))*260.)*.5*fd;}}
return tone(c*1.1);}`}
});

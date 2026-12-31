/* ---------- Glass: colour drifting behind thick slabs of glass, and a glass ball ----------
   X = the big word, Q = the slabs on Today (each bends what's behind it), L = the ball, A B C = the colours of the place you're in,
   V = how much of the word, slabs and ball is left (it goes as you scroll). */
GLS.glass={bg:"linear-gradient(160deg,#c8380f,#5a0a48 55%,#d98a2e)",px:[1.1e6,2.4e6],fast:1,f:`uniform float k,V,N;uniform sampler2D X;uniform vec4 Q[9];uniform vec4 L;uniform vec3 A,B,C;
vec3 back(vec2 p){vec2 u=p/R.y;float a=vn(u*1.3+vec2(T*.07,-T*.05)),b=vn(u*1.7+a*1.6+vec2(-T*.06,T*.04)),w=sin((u.x*.9+u.y*1.7+b*2.6+T*.12)*3.1);
 vec3 c=mix(A,B,smoothstep(-.9,.9,w));c=mix(c,C,smoothstep(.45,.95,b));c*=(.62+.5*a)*mix(.62,1.,smoothstep(0.,170.*k,p.y))*mix(.66,1.,V);
 return mix(c,vec3(1.22),texture2D(X,vec2(p.x/R.x,1.-p.y/R.y)).a*.97*V);}
float rb(vec2 p,vec4 q,out vec2 n,float r){vec2 h=q.zw*.5,d=p-(q.xy+h),b=abs(d)-h+r,s=vec2(d.x<0.?-1.:1.,d.y<0.?-1.:1.);
 n=(b.x>0.&&b.y>0.)?normalize(b)*s:(b.x>b.y?vec2(s.x,0.):vec2(0.,s.y));return length(max(b,0.))+min(max(b.x,b.y),0.)-r;}
vec3 scene(vec2 p,vec2 q0){p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 n=vec2(0),m;float on=0.,cut=1.,edge=0.,sh=0.;
 if(V>.01)for(int i=0;i<9;i++){if(float(i)>=N)break;vec4 q=Q[i];if(p.y<q.y-40.*k||p.y>q.y+q.w+60.*k||p.x<q.x-40.*k||p.x>q.x+q.z+40.*k)continue;float r=min(min(q.w,q.z)*.5,30.*k),d=rb(p,q,m,r);
  if(d<.5){cut=clamp(.5-d,0.,1.);float e=clamp(1.+d/(15.*k),0.,1.);on=1.;edge=e;n=m*e*e;break;}
  sh=max(sh,exp(-max(rb(p-vec2(0.,9.*k),q,m,r),0.)/(12.*k)));}
 vec2 off=-n*46.*k*V,dl=p-L.xy;float l=length(dl)/max(L.z,1.),ball=0.;
 if(l<1.&&on<.5&&V>.01){on=ball=1.;float z=sqrt(1.-l*l);n=dl/L.z;edge=pow(l,6.);off=-n*L.z*(.3+.42*(1.-z));}
 vec3 c;if(on>.5){vec3 g=vec3(back(p+off*.93).r,back(p+off).g,back(p+off*1.08).b);float li=dot(n,normalize(vec2(-.5,-.85)));
  g+=pow(max(li,0.),2.)*edge*1.1+pow(max(-li,0.),3.)*edge*.5;g=mix(g,g*.82+.03,1.-edge);
  if(ball>.5)g+=smoothstep(.17,0.,length((n-vec2(-.36,-.46))*vec2(1.,1.6)))*.8;
  float x=ball>.5?smoothstep(1.,1.-3./max(L.z,1.),l):cut;c=mix(back(p),g,x*V);}
 else c=back(p)*(1.-.34*sh*V);
 return c;}`};

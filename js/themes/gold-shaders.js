/* Live backgrounds for the Gold collection. One subject each, close up, so all the detail goes into looking real. They are lit low on purpose:
   text has to stay readable on top. */
Object.assign(GLS,{
liquid:{bg:"linear-gradient(120deg,#1a0f04,#8f5f16 30%,#3a2208 48%,#c9922e 62%,#1a0f04)",f:GLN+`
/* Molten gold folding over itself: a smooth height field, bent by its own waves, mirroring the lamps. */
float H(vec2 p){float t=T*.055;p*=1.5;for(int i=1;i<6;i++){float k=float(i);p+=.62/k*cos(p.yx*k*1.25+vec2(t*(1.+k*.23),t*.8-k*1.7)+k*k);}return sin(p.x*1.15+p.y*.6)*.5+.5*sin(p.y*1.3-p.x*.35);}
vec3 scene(vec2 p,vec2 q){float e=.004,h=H(p);vec2 g=vec2(H(p+vec2(e,0.))-h,H(p+vec2(0.,e))-h)/e;vec3 n=normalize(vec3(-g*.3,1.)),v=normalize(vec3(-p*.4,1.6)),r=reflect(-v,n);
vec3 c=goldc(studio(r,T*.1))*(.75+.25*smoothstep(-1.,.6,h));c+=vec3(1.,.8,.5)*pow(max(dot(r,normalize(vec3(-.35,.5,.8))),0.),90.)*.9;return tone(c*.82*mix(1.,.5,smoothstep(.72,1.,q.y)));}`},
srigold:{bg:"radial-gradient(circle at 50% 50%,#c9922e 0 2%,#3a2208 3% 30%,#a8741e 31% 32%,transparent 40%),#0a0605",f:GLN+`
/* The Sri Yantra as goldsmith's work: nine triangles in round wire, two rings of petals and a beaded rim, set on dark lacquer. */
float sg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
float tri(vec2 p,float b,float a,float w){p.x=abs(p.x);return min(sg(p,vec2(0.,b),vec2(w,b)),sg(p,vec2(w,b),vec2(0.,a)));}
float wire(float d,float w){float k=1.-d*d/(w*w);return k>0.?sqrt(k):0.;}
/* one petal: full width where it starts, curving in to a point. u runs across it, t from base to tip */
float petal(float r,float a,float n,float r0,float r1){float s=6.2832/n,t=(r-r0)/(r1-r0);if(t<0.||t>1.)return 0.;a=abs(mod(a,s)-.5*s);float k=pow(1.-pow(t,2.1),.95),hw=.5*s*r*k,x=a*r,d=(hw-x)*mix(1.,.62,t);if(d<0.)return 0.;
float in1=smoothstep(.0095,.0135,d);return max(wire(d-.0036,.0036)*1.15,in1*(.42+.5*t+.3*pow(x/max(hw,.001),2.)));}
float H(vec2 p){float r=length(p);if(r>.485)return 0.;float a=atan(p.y,p.x),h=0.;if(r<.292){float d=9.;p.y=-p.y;d=min(d,tri(p,-0.2137,0.0356,0.1649));d=min(d,tri(p,-0.1425,0.2137,0.1954));d=min(d,tri(p,-0.0831,0.2850,0.2726));d=min(d,tri(p,-0.0475,0.1425,0.0937));d=min(d,tri(p,-0.0119,0.0712,0.0712));d=min(d,tri(p,0.0356,-0.1425,0.0943));d=min(d,tri(p,0.0712,-0.2850,0.2760));d=min(d,tri(p,0.1425,-0.2137,0.1954));d=min(d,tri(p,0.2137,-0.0831,0.1649));h=wire(d,.0042);h=max(h,wire(r,.0085)*1.4);}
h=max(h,wire(r-.291,.0048)*1.3);h=max(h,petal(r,a,8.,.2965,.375));h=max(h,wire(r-.38,.0042)*1.3);h=max(h,petal(r,a+.19635,16.,.385,.449));h=max(h,wire(r-.4545,.0042)*1.3);
float s=6.2832/108.;a=mod(a,s)-.5*s;vec2 q=r*vec2(cos(a),sin(a))-vec2(.468,0.);h=max(h,wire(length(q),.0072)*1.2);return max(h,wire(r-.4795,.0045)*1.2);}
vec3 scene(vec2 p,vec2 q){float px=.75/min(R.x,R.y),e=max(px,.0007),h=H(p);vec2 g=clamp(vec2(H(p+vec2(e,0.))-H(p-vec2(e,0.)),H(p+vec2(0.,e))-H(p-vec2(0.,e)))/(2.*e)*.0042,-2.5,2.5);float t=T*.14,r0=length(p);vec3 L=normalize(vec3(.8*cos(t),.55+.3*sin(t*.7),.62)-vec3(p,0.)),v=normalize(vec3(-p*.5,1.));
float sh=0.;for(int i=1;i<5;i++)sh+=max(H(p+L.xy*float(i)*.0036)-h,0.);sh=exp(-sh*.5);
/* lacquer: deep red-black, polished, with a soft reflection of the lamp */
vec3 nl=normalize(vec3(vec2(gn(p*3.),gn(p*3.+5.))*.06,1.)),rl=reflect(-v,nl);vec3 c=mix(vec3(.05,.007,.006),vec3(.016,.006,.007),smoothstep(.1,.6,r0))*(.6+.7*max(dot(nl,L),0.))+vec3(.9,.75,.6)*pow(max(dot(rl,L),0.),14.)*.045;c*=.3+.7*sh;
vec3 n=normalize(vec3(-g+vec2(gn(p*70.),gn(p*70.+7.))*.014+vec2(gn(p*4.),gn(p*4.+7.))*.1,1.)),r=reflect(-v,n);vec3 go=goldc(studio(r,t)*.8+vec3(1.,.93,.85)*(pow(max(dot(r,L),0.),40.)*1.8+max(dot(n,L),0.)*.2))*(.45+.55*sh);
return tone(mix(c,go,smoothstep(.0,.3,h))*1.15)*smoothstep(1.4,.2,r0);}`}
});

/* Sierra: Bierstadt's 1868 valley as the opening titles of a film. Tasks are the credits. The timer pulls back to widescreen. */
say20("sierra",{
  today:()=>`<div class="ttl"><p>${D.name} presents</p><h1>${v("word")}<br>left today</h1></div><div class="cr">${rows(t=>`<small>${t.s}</small><b>${t.t}</b>`)}</div>
    <div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")} of ${D.waterGoal}</b><small>Water</small></button><div><b>${v("study")}</b><small>Studied</small></div></div>`,
  focus:()=>`<div class="btm"><h2>${v("time")}</h2><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div></div>`,
  async start(K){const cv=document.createElement("canvas");cv.className="cv";K.root.prepend(cv);const im=await K.img("img/looks/sierra/sierra.webp");if(!K.on)return;
    const G=glaze(K,cv,im,`uniform float F,L;void main(){vec2 u=uv();if(u.y<0.||u.y>1.||u.x<0.||u.x>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec2 a=vec2(1.685,1.);
      float lake=smoothstep(.775,.80,u.y)*smoothstep(.93,.88,u.y+.12*smoothstep(.45,.75,u.x))*smoothstep(.70,.55,u.x);float sky=smoothstep(.50,.25,u.y)*smoothstep(.20,.33,u.x);
      vec2 w=vec2(fb(u*a*vec2(4.,6.)+vec2(T*.035,0.)),fb(u*a*5.-vec2(T*.03,T*.02)+4.))-.47;vec2 d=w*vec2(.040,.030)*sky;d.x+=sin(u.y*420.+T*2.2+n(u*vec2(30.,90.))*5.)*.0013*lake;d.y+=sin(u.y*300.-T*1.6)*.0010*lake;
      float f1=smoothstep(.012,.004,abs(u.x-.2015-.012*(u.y-.3)))*smoothstep(.27,.30,u.y)*smoothstep(.60,.55,u.y);float f2=smoothstep(.016,.004,abs(u.x-.235))*smoothstep(.60,.63,u.y)*smoothstep(.74,.70,u.y);float f3=smoothstep(.009,.003,abs(u.x-.459))*smoothstep(.70,.71,u.y)*smoothstep(.77,.76,u.y);
      float fall=f1+f2+f3;vec3 c=texture2D(I,u+d).rgb;c+=c*fall*(n(vec2(u.x*260.,u.y*46.-T*7.))-.35)*.55;
      vec2 p=(u-vec2(.475,.44))*a;float an=atan(p.x,p.y);float r=length(p);float ray=pow(fb(vec2(an*5.+T*.045,T*.05)),1.6)*exp(-r*2.1);float l=dot(c,vec3(.33));c+=vec3(1.,.83,.50)*ray*(.42+F*.75)*(.25+l*1.5);
      float mist=fb(u*a*vec2(3.5,9.)+vec2(-T*.05,T*.01)+w)*exp(-pow((u.y-.70)/.085,2.))*smoothstep(.62,.35,abs(u.x-.42)*2.);c=mix(c,vec3(.80,.74,.60),mist*.42);
      c+=vec3(1.,.9,.65)*lake*pow(n(vec2(u.x*150.+T*.8,u.y*420.-T*.7)),9.)*1.1;
      float g=u.x*1.685-u.y*.5;c+=c*vec3(1.4,1.1,.6)*exp(-pow((g-L*2.6+.5)*3.2,2.))*step(.001,L);c=mix(c,c*c*(3.-2.*c),.28);gl_FragColor=vec4(c,1.);}`,{fx:.47,fy:.5,cap:2e6});if(!G)return;K.G=G;K.L=0;let f=0,fx=.47,z=1,X=0,dr=null;
    K.listen(cv,"pointerdown",e=>dr=PX(e));K.listen(null,"pointermove",e=>{if(dr===null)return;X-=(PX(e)-dr)/K.W*.28;dr=PX(e);X=Math.max(-.3,Math.min(.35,X))});K.listen(null,"pointerup",()=>dr=null);
    K.frame((t,dt)=>{const F=D.tab==="focus",w=K.wide;f=ease(f,F?(D.running?1:.4):.12,dt,1.1);z=ease(z,F?(w?1.0:.30):(w?1.10:1.0),dt,1.7);fx=ease(fx,F?.5:(w?.5:.47)+X+(w?.02:.045)*Math.sin(t*.09),dt,F?1.7:4);if(K.L)K.L=K.L>=1?0:Math.min(1,K.L+dt*.5);
      G.zoom=z;G.fx=fx;G.fy=.5;G.top=.34;G.draw({F:f,L:K.L})})},
  say(K,w,t){if(w==="task"&&t.done)K.L=.001},size(K){K.G?.size()}});

/* Dragon: Hokusai's descending dragon. It opens at the tail and follows the body down to the head. The smoke keeps moving. */
say20("dragon",{
  today:()=>`<h1>${D.day}</h1><p class="lead">${v("word")} left</p><div class="low"><div class="tks">${rows(t=>`<b>${t.t}<svg viewBox="0 0 200 14" preserveAspectRatio="none"><path d="M1 8C30 3 52 9 84 6S150 9 199 4L196 9C150 12 120 9 84 10S30 9 1 11Z"/></svg></b><small>${t.w}</small><i>済</i>`)}</div>
    <div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")}/${D.waterGoal}</b><small>Water</small></button><div><b>${v("study")}</b><small>Studied</small></div><div><b>${D.streak}</b><small>Days</small></div></div></div>`,
  focus:()=>`<div class="btm"><h2>${v("time")}</h2><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div></div>`,
  async start(K){const cv=document.createElement("canvas");cv.className="cv";K.root.prepend(cv);const im=await K.img("img/looks/dragon/dragon.webp");if(!K.on)return;
    const G=glaze(K,cv,im,`uniform float F,O;void main(){vec2 u=uv();vec2 a=vec2(1.,4.86);float l0=dot(texture2D(I,u).rgb,vec3(.33));
      float br=sin(u.y*22.-T*1.1);u.x+=br*.0035*(1.+F);vec2 w=vec2(fb(u*a*4.+vec2(T*.07,-T*.12)),fb(u*a*4.-vec2(T*.06,T*.10)+5.))-.47;
      vec3 c=texture2D(I,u).rgb;float hi=texture2D(I,u+vec2(.004,.0009)).r-texture2D(I,u-vec2(.004,.0009)).r;float body=smoothstep(.05,.13,abs(hi));vec3 s=texture2D(I,u+w*vec2(.10,.022)*(1.+F)).rgb;c=mix(s,c,clamp(.45+body,0.,1.));
      float sm=fb(u*a*2.6+w*2.2+vec2(-T*.10,T*.16));c*=mix(1.,.45+sm*1.1,.55);
      float lt=.5+.5*sin(u.y*9.+T*.6);float l=dot(c,vec3(.33));c+=c*smoothstep(.35,.7,l)*lt*.55*(1.+F);
      vec2 e=(u-vec2(.565,.667))*a;c+=vec3(1.,.10,.03)*exp(-dot(e,e)*1500.)*(.30+F*.7)*(.7+.3*sin(T*2.3));
      float ink=fb(u*a*3.+w)+q.y*.0;c*=smoothstep(ink-.05,ink+.22,O);c=pow(c*1.12,vec3(1.18));gl_FragColor=vec4(c,1.);}`,{fx:.5,fy:.2,cap:2e6});if(!G)return;K.G=G;let f=0,o=0,y=.20,z=1,x=.5;K.y0=.20;
    K.frame((t,dt)=>{const F=D.tab==="focus",go=F?(K.wide?.70:.655):(K.wide?.70:.80);o=ease(o,1.1,dt,.8);f=ease(f,F?(D.running?1:.4):0,dt,1.2);if(t>.5)y=ease(y,go,dt,K.dive?1.0:1.15);z=ease(z,F&&!K.wide?1.22:1,dt,1.4);x=ease(x,F&&!K.wide?.62:.5,dt,1.4);Object.assign(G,{fy:y,zoom:z,fx:x});G.draw({F:f,O:o})});K.jump=()=>{y=.16;o=.2}},
  say(K,w,x){if(w==="run"&&x&&!CALM)K.jump?.()},size(K){K.G?.size()}});

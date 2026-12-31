/* Aurora: Frederic Church's 1865 painting. The sky is the painting itself, flowing. A finished task sends a wave of light across it. */
say20("aurora",{
  today:()=>`<div class="top"><p>${D.day}, ${D.date}</p><h1>${v("word")}<br>left tonight</h1></div>
    <div class="low"><div class="tks">${rows(t=>`<i></i><b>${t.t}</b><small>${t.w}</small>`)}</div><div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")} of ${D.waterGoal}</b><small>Glasses</small></button><div><b>${v("study")}</b><small>Studied</small></div><div><b>${v("gap")}</b><small>${v("ahead")}</small></div></div></div>`,
  focus:()=>`<h2 class="clock">${v("time")}</h2><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div>`,
  async start(K){const cv=document.createElement("canvas");cv.className="cv";K.root.prepend(cv);const im=await K.img("img/looks/aurora/aurora.webp");if(!K.on)return;
    const G=glaze(K,cv,im,`uniform float F,E,P;uniform vec2 S;void main(){vec2 u=uv();float sky=smoothstep(.60,.30,u.y-.16*smoothstep(.45,.95,u.x))*smoothstep(-.02,.06,u.y);
      vec2 w=vec2(fb(u*vec2(5.,3.)+vec2(T*.05,T*.03)),fb(u*vec2(4.,6.)-vec2(T*.04,T*.05)+9.))-.47;vec2 d=w*vec2(.055,.085)*sky*(1.+F*.8);
      float sea=smoothstep(.70,.74,u.y);d+=vec2(sin(u.y*190.+T*1.4+n(u*30.)*3.)*.0011,0.)*sea*(1.+u.y);
      vec3 c=texture2D(I,u+d).rgb;float l=dot(c,vec3(.3,.5,.2));float ray=.5+.5*sin(u.x*46.+fb(vec2(u.x*9.,T*.22))*9.);
      float band=sky*smoothstep(.20,.52,l)*(.75+.55*fb(vec2(u.x*7.-T*.12,u.y*2.)));c+=c*band*(.10+ray*.42)*(.7+F);
      float ring=abs(length((u-S)*vec2(1.5,1.))-E*1.5);c+=(c*2.2+vec3(.01,.05,.045))*exp(-ring*ring*90.)*step(.001,E)*(1.-E)*(.25+sky);
      c*=1.+F*.12;c=mix(c,1.-exp(-c*1.35),.75);float g=dot(c,vec3(.33));c=mix(vec3(g),c,1.45);c+=(h(gl_FragCoord.xy+T)-.5)*.018;gl_FragColor=vec4(pow(c,vec3(.94)),1.);}`,{fx:.36,fy:.5,cap:1.9e6});if(!G)return cv.replaceWith(im);
    K.G=G;K.E=0;K.S=[.5,.5];let f=0,z=1;K.frame((t,dt)=>{const F=D.tab==="focus";f=ease(f,F?.35+D.secs/D.goal*.9:.12,dt,1);z=ease(z,F?1.5:1,dt,1.3);G.zoom=z;G.fy=.5-(z-1)*.55;G.fx=(K.wide?.5:.30+.05*Math.sin(t*.07));if(K.E)K.E=Math.min(1,K.E+dt*.55);if(K.E===1)K.E=0;G.draw({F:f,E:K.E,S:K.S})})},
  say(K,w,t){if(w==="task"&&t.done&&K.G){K.E=.01;K.S=[.35,.3]}},size(K){K.G?.size()}});

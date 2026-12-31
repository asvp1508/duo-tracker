/* Gold screens: Sotatsu's Waves at Matsushima, about 1628. Six panels stand folded; starting the timer opens them flat. */
const WVN=6;
say20("waves",{
  today:()=>`<div class="stage"><div class="scr">${Array.from({length:WVN},(_,i)=>`<div class="pn" style="--i:${i}"><i></i></div>`).join("")}</div><div class="scr ref" aria-hidden="true">${Array.from({length:WVN},(_,i)=>`<div class="pn" style="--i:${i}"><i></i></div>`).join("")}</div></div>
    <h1><span>${D.day}</span></h1><div class="low"><div class="tks">${rows(t=>`<b>${t.t}</b><small>${t.w}</small>`)}</div><div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")}/${D.waterGoal}</b><small>Water</small></button><div><b>${v("left")}</b><small>To do</small></div><div><b>${D.streak}</b><small>Days</small></div></div></div>`,
  focus:()=>`<div class="sheet"><div class="btm"><h2>${v("time")}</h2><div><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div></div></div></div>`,
  async start(K){const S=$$(".scr",K.root),st=$(".stage",K.root);let f=0,x=.5,X=.5,drag=null,vx=0,un=1;
    K.listen(st,"pointerdown",e=>{drag=PX(e);vx=0;st.setPointerCapture(e.pointerId)});K.listen(st,"pointermove",e=>{if(drag===null)return;const d=(PX(e)-drag)/K.W;drag=PX(e);X-=d*.6;vx=-d*.6});K.listen(null,"pointerup",()=>drag=null);K.listen(null,"pointercancel",()=>drag=null);
    const cv=document.createElement("canvas");cv.className="sea";$(".focus",K.root).prepend(cv);
    K.frame((t,dt)=>{un=ease(un,0,dt,1.6);if(drag===null&&!CALM)X+=vx*(vx*=.95)*0+Math.cos(t*.16)*dt*.016;X=Math.max(.05,Math.min(.95,X));x=ease(x,X,dt,7);const an=46+30*un+Math.sin(t*.5)*1.2;for(const s of S){s.style.setProperty("--a",an+"deg");s.style.setProperty("--x",(.5-x))}});
    const im=await K.img("img/looks/waves/w.webp");if(!K.on)return;const G=glaze(K,cv,im,`uniform float F;void main(){vec2 u=uv();vec2 d=vec2(fb(u*vec2(14.,9.)+vec2(T*.18,0.)),fb(u*vec2(12.,10.)-vec2(0.,T*.15)+5.))-.47;vec3 c0=texture2D(I,u).rgb;
      float mx=max(c0.r,max(c0.g,c0.b)),mn=min(c0.r,min(c0.g,c0.b));float sea=smoothstep(.30,.42,mx)*smoothstep(.60,.38,(mx-mn)/mx)*step(c0.b,c0.r);d*=vec2(.012,.02)*F*(.25+.75*sea);d.y+=sin(u.x*30.+T*.9)*.0022*F;vec3 c=texture2D(I,u+d).rgb;
      float foam=smoothstep(.62,.80,mn);c+=foam*.12*F*(.5+.5*sin(T*1.6+u.x*40.));float sheen=smoothstep(.10,.0,abs(fract(u.x*.8+u.y*.25-T*.05)-.5));c+=c*sheen*.22;gl_FragColor=vec4(c,1.);}`,{fx:.62,fy:.55,cap:1.9e6,zoom:1.07});if(!G)return;K.G=G;let p=.5;
    K.frame((t,dt)=>{if(D.tab!=="focus")return;f=ease(f,D.running?1.25:.55,dt,1);p=ease(p,.30+.45*D.secs/D.goal,dt,.8);G.fx=p;G.draw({F:f})})},
  say(K,w,t){if(w==="task"&&t.done){const i=$(`.scr .pn:nth-child(${t.id%WVN+1}) i`,K.root);i.animate([{filter:"brightness(1)"},{filter:"brightness(1.8)",offset:.3},{filter:"brightness(1)"}],{duration:1100})}},size(K){K.G?.size()}});

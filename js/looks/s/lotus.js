/* Lotus: one flower, 83 rendered moments between bud and full bloom. It opens as the day gets done. */
const LTN=83;
say20("lotus",{
  today:()=>`<h1>${v("word")} left</h1><div class="low"><div class="tks">${rows(t=>`<b>${t.t}</b><small>${t.w}</small>`)}</div><div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")} of ${D.waterGoal}</b><small>Water</small></button><div><b>${v("study")}</b><small>Studied</small></div><div><b>${D.streak}</b><small>Days</small></div></div></div>`,
  focus:()=>`<h2>${v("time")}</h2><div class="btm"><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div></div>`,
  start(K){const cv=document.createElement("canvas");cv.className="lt";cv.width=760;cv.height=912;const mt=document.createElement("canvas");mt.className="mo";K.root.prepend(cv,mt);const c=cv.getContext("2d"),m=mt.getContext("2d"),F=K.reel("img/looks/lotus/r",LTN,760,912);
    let f=0,vf=0,last=-1,px=0,X=0;K.listen(null,"pointermove",e=>X=PX(e)/K.W-.5);
    const size=()=>{const d=Math.min(2,devicePixelRatio||1);mt.width=K.W*d;mt.height=K.H*d;K.d=d};size();K.sz=size;const S=Array.from({length:46},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.6,p:Math.random()*6.3,s:.004+Math.random()*.012}));K.burst=[];
    const near=i=>{for(let k=0;k<LTN;k++){if(F.has(i-k))return i-k;if(F.has(i+k))return i+k}return -1};
    K.frame((t,dt)=>{const P=D.tab==="focus"?D.secs/D.goal:.10+.90*D.doneN()/6;const to=P*(LTN-1);vf+=((to-f)*7-vf*5.2)*dt;f=Math.max(0,Math.min(LTN-1,f+vf*dt));const a=near(f|0),b=near(Math.min(LTN-1,(f|0)+1)),k=Math.abs(vf)>1.5?f-(f|0):Math.round(f-(f|0));
      if(a>=0&&Math.abs(f-last)>.012){last=f;c.globalAlpha=1;F.put(c,a,cv.width,cv.height);if(b!==a&&b>=0){c.globalAlpha=k;F.put(c,b,cv.width,cv.height)}}
      px=ease(px,X,dt,2);cv.style.setProperty("--px",px*-14+"px");cv.style.setProperty("--s",1+Math.sin(t*.7)*.008);m.setTransform(K.d,0,0,K.d,0,0);m.clearRect(0,0,K.W,K.H);
      for(const s of S){s.y-=s.s*dt*(D.running?3:1);if(s.y<0)s.y=1;const x=(s.x+Math.sin(t*.3+s.p)*.02)*K.W,y=s.y*K.H*.7;m.fillStyle=`rgba(255,205,190,${.32*(.5+.5*Math.sin(t*1.3+s.p))})`;m.beginPath();m.arc(x,y,s.r,0,7);m.fill()}
      K.burst=K.burst.filter(b=>(b.l-=dt*.55)>0);for(const b of K.burst){b.vy+=dt*26;b.vx*=.985;b.x+=b.vx*dt;b.y+=b.vy*dt;m.fillStyle=`rgba(255,190,120,${b.l})`;m.beginPath();m.arc(b.x,b.y,b.r*b.l+.3,0,7);m.fill()}})},
  say(K,w,t){if(w!=="task"||!t.done||CALM)return;const x=K.W*(K.wide?.68:.5),y=K.H*(K.wide?.47:.30);for(let i=0;i<64;i++){const a=Math.random()*6.28,s=30+Math.random()*150;K.burst.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7-70,l:.6+Math.random()*.5,r:1+Math.random()*2})}},size(K){K.sz?.()}});

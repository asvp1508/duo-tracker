/* Grove: Krishna entertains his companions, Guler, about 1760. The painting is shown exactly as it is. Only gold notes from the flute move over it. */
say20("grove",{
  today:()=>`<div class="folio"><div class="win"><img src="img/looks/grove/grove.webp" alt="Krishna playing the flute under a tree, with companions and cows"><canvas></canvas></div>
    <div class="txt"><h1>${v("word")} left</h1><p>${D.day}. ${D.test}.</p><div class="tks">${rows(t=>`<i></i><b>${t.t}</b><small>${t.w}</small>`)}</div></div>
    <div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")}/${D.waterGoal}</b><small>Water</small></button><div><b>${D.streak}</b><small>Day streak</small></div><div><b>${v("gap")}</b><small>${v("ahead")}</small></div></div></div>`,
  focus:()=>`<div class="long"><img src="img/looks/grove/grove.webp" alt=""></div><canvas class="nt"></canvas><div class="slab"><h2>${v("time")}</h2><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div></div>`,
  start(K){const L=$(".long img",K.root);let pan=0;K.no=[];
    const fit=c=>{const r=BOX(c),k=Math.min(2,devicePixelRatio||1);c.width=r.width*k;c.height=r.height*k;const g=c.getContext("2d");g.setTransform(k,0,0,k,0,0);return[g,r.width,r.height]};
    let a=fit($(".win canvas",K.root)),b=fit($(".nt",K.root));K.fit=()=>{a=fit($(".win canvas",K.root));b=fit($(".nt",K.root))};
    const from=()=>{const f=D.tab==="focus",i=f?L:$(".win img",K.root),r=BOX(i),c=(f?$(".nt",K.root):$(".win",K.root)).getBoundingClientRect();return[r.left+r.width*.405-c.left,r.top+r.height*.502-c.top]};
    K.puff=n=>{const [x,y]=from();for(let i=0;i<n;i++)K.no.push({x,y,vx:-14-Math.random()*46,vy:-8-Math.random()*22,a:0,l:2.6+Math.random()*2.4,s:1+Math.random()*2.3,p:Math.random()*6})};let next=.6;
    K.frame((t,dt)=>{const f=D.tab==="focus";pan=ease(pan,f?D.secs/D.goal:.38,dt,1);if(f){const w=L.offsetWidth-K.W;L.style.transform=`translate3d(${-w*(.15+.5*pan)-Math.sin(t*.12)*w*.03}px,0,0)`}
      if((next-=dt)<0){next=.22;K.puff(1)}const [g,W,H]=f?b:a;g.clearRect(0,0,W,H);K.no=K.no.filter(o=>(o.a+=dt)<o.l);for(const o of K.no){o.x+=(o.vx+Math.sin(t*2+o.p)*16)*dt;o.y+=(o.vy+Math.cos(t*1.6+o.p)*12)*dt;const q=Math.sin(o.a/o.l*3.1416);g.globalAlpha=q;g.fillStyle="#ffd873";g.beginPath();g.arc(o.x,o.y,o.s*(.6+q*.6),0,7);g.fill();g.globalAlpha=q*.22;g.beginPath();g.arc(o.x,o.y,o.s*4,0,7);g.fill()}g.globalAlpha=1})},
  say(K,w,t){if(w==="task"&&t.done)K.puff(46);if(w==="tab")K.no=[]},size(K){K.fit()}});

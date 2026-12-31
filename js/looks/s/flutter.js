/* Butterflies: a sheet of painted ones from the 1800s. Each task has its own, wings half shut until it is finished. */
const FLN=["blue","swal","tort","uran","eyes","moth"],flB=(k,c="")=>`<div class="bf ${c}" data-k="${k}"><i class="l" style="background-image:url(img/looks/flutter/${k}.webp)"></i><i class="r" style="background-image:url(img/looks/flutter/${k}.webp)"></i></div>`;
say20("flutter",{
  today:()=>`<h1>${v("word")}<br><em>left</em></h1><div class="case">${rows(t=>`<span class="pin">${flB(FLN[t.id])}</span><b>${t.t}</b><small>${t.w}</small>`)}</div>
    <div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")} of ${D.waterGoal}</b><small>Glasses</small></button><div><b>${v("study")}</b><small>Studied</small></div><div><b>${D.streak} days</b><small>In a row</small></div></div>`,
  focus:()=>`<div class="hero">${flB("blue","big")}</div><div class="btm"><h2>${v("time")}</h2><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div></div>`,
  start(K){const all=$$(".tk",K.root).map((el,i)=>({el,b:$(".bf",el),i,a:70,x:0,y:0,r:0,fly:null,z:1})),big=$(".big",K.root),L=$(".l",big),R=$(".r",big);K.all=all;let ba=60,bp=0;
    const set=(b,a)=>{b.children[0].style.transform=`rotateY(${a}deg)`;b.children[1].style.transform=`rotateY(${-a}deg)`;b.style.setProperty("--sh",.35+.65*Math.cos(a*.0174))};
    K.frame((t,dt)=>{for(const o of all){const d=D.tasks[o.i].done;let ta=d?14+12*Math.sin(t*1.1+o.i*1.7):58+7*Math.sin(t*.8+o.i*2.1);
        if(o.fly!==null){o.fly+=dt/2.9;const p=o.fly;if(p>=1){o.fly=null;o.el.classList.remove("fl")}else{const e=Math.sin(p*Math.PI),k=p*6.283;ta=34+44*Math.sin(t*25);const tx=(K.W/2-o.cx)*e+Math.sin(k)*K.W*.30*e,ty=(K.H*.36-o.cy)*e-Math.sin(k*2)*K.H*.12*e;const vx=tx-o.x,vy=ty-o.y;o.x=tx;o.y=ty;o.r+=((Math.atan2(vx,-vy)*57.3*e)-o.r)*Math.min(1,dt*7);o.z=1+e*.75;o.a=ta}}
        else{o.x=ease(o.x,0,dt,8);o.y=ease(o.y,0,dt,8);o.r=ease(o.r,0,dt,8);o.z=ease(o.z,1,dt,8);o.a=ease(o.a,ta,dt,3.2)}
        set(o.b,o.a);o.b.style.transform=`translate3d(${o.x}px,${o.y}px,0) rotate(${o.r}deg) scale(${o.z})`}
      if(D.tab==="focus"){bp+=dt*(D.running?5.2:1.1);const w=D.running?.5-.5*Math.cos(bp):.5-.5*Math.cos(bp);ba=ease(ba,D.running?6+w*62:14+w*20,dt,14);set(big,ba);big.style.transform=`translateY(${(D.running?-Math.cos(bp-1)*-12:0)}px) rotate(${Math.sin(t*.5)*3}deg)`}})},
  say(K,w,t){if(w!=="task"||!t.done)return;const o=K.all[t.id],r=BOX(o.el.querySelector(".pin"));o.cx=r.left+r.width/2;o.cy=r.top+r.height/2;if(!CALM){o.fly=0;o.el.classList.add("fl")}
    if(!D.left())K.all.forEach((q,i)=>setTimeout(()=>{const r=BOX(q.el.querySelector(".pin"));q.cx=r.left+r.width/2;q.cy=r.top+r.height/2;q.fly??=0;q.el.classList.add("fl")},i*170))}});

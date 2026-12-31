/* Tiger: a magazine cover. The headline sits behind the head. In focus the room goes dark and the timer brings the face back into the light. */
say20("tiger",{
  today:()=>`<div class="art"><img class="bg" src="img/looks/tiger/tiger.webp" alt=""><h1 class="mast">${D.day}</h1><img class="cut" src="img/looks/tiger/cut.webp" alt=""></div><i class="shade"></i>
    <p class="iss"><b>No. ${D.streak}</b> ${D.date}, day ${D.streak} in a row</p>
    <div class="lines"><h2>${v("word")} ${"<em>"}left today</em></h2><div class="tks">${rows(t=>`<b>${t.t}</b><small>${t.w}</small>`)}</div></div>
    <div class="foot"><button data-lwgo><small>${D.subject}</small><b>${v("time")}</b></button><button data-act="water"><small>Water</small><b>${v("water")}<i>/${D.waterGoal}</i></b></button><div><small>${v("ahead")}</small><b>${v("gap")}</b></div></div>`,
  focus:()=>`<div class="dark"><img src="img/looks/tiger/tiger.webp" alt=""></div><p class="hint">${D.subject}</p><h2 class="clock">${v("time")}</h2><p class="under">Every minute brings the face closer to the light.</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div>`,
  start(K){const r=K.root,c=$(".cut",r),m=$(".mast",r),bg=$(".bg",r),dk=$(".dark",r);let x=0,y=0,X=0,Y=0,g=0;
    K.listen(null,"pointermove",e=>{X=PX(e)/K.W-.5;Y=PY(e)/K.H-.5});
    K.frame((t,dt)=>{const sway=Math.sin(t*.5)*.35;x=ease(x,X+sway*.4,dt,3);y=ease(y,Y,dt,3);const br=1+Math.sin(t*.9)*.004;
      if(D.tab==="today"){c.style.transform=`translate3d(${-x*10}px,${-y*6}px,0) scale(${1.004*br})`;bg.style.transform=c.style.transform;m.style.transform=`translate3d(${x*14}px,${y*6}px,0)`}
      else{const want=.08+.92*D.secs/D.goal;g=ease(g,want,dt,1.4);const f=1+.03*Math.sin(t*7)*Math.sin(t*2.3);dk.style.setProperty("--r",(16+g*62)*f+"%")}})},
  say(K,w,t){if(w==="task"&&t.done){const c=$(".cut",K.root);c.animate([{filter:"brightness(1)"},{filter:"brightness(1.9) saturate(1.25)",offset:.25},{filter:"brightness(1)"}],{duration:900,easing:"ease-out"})}}});

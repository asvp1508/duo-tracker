/* Watch: a movement I modelled part by part. The wheels turn in a loop of 48 rendered moments; the hands show the real time. */
const WTN=48;
say20("watch",{
  today:()=>`<div class="low"><h1>${v("word")} left</h1><div class="tks">${rows(t=>`<i></i><b>${t.t}</b><small>${t.w}</small>`)}</div><div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")} of ${D.waterGoal}</b><small>Water</small></button><div><b>${v("study")}</b><small>Studied</small></div><div><b>${D.streak}</b><small>Days</small></div></div></div>`,
  focus:()=>`<div class="low"><h2>${v("time")}</h2><p>${D.subject}</p><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div></div>`,
  start(K){K.root.insertAdjacentHTML("afterbegin",`<div class="wt"><img src="img/looks/watch/still.webp" alt=""><canvas width="760" height="760"></canvas><div class="hs"><img class="h" src="img/looks/watch/h.webp" alt=""><img class="m" src="img/looks/watch/m.webp" alt=""><img class="s" src="img/looks/watch/s.webp" alt=""></div></div>`);
    const c=$("canvas",K.root).getContext("2d"),F=K.reel("img/looks/watch/r",WTN,760,760),H=$(".h",K.root),M=$(".m",K.root),S=$(".s",K.root);let ph=0,sp=1,last=-1,full=false,h=300,m=300,wind=0;K.kick=()=>wind=1;
    K.frame((t,dt)=>{sp=ease(sp,D.tab==="focus"?(D.running?1.5:.25):1,dt,2)+wind*2.2*dt;wind=Math.max(0,wind-dt*.7);ph=(ph+dt*(9*sp+wind*46))%WTN;const i=ph|0;full=full||F.all();if(full&&i!==last){last=i;F.put(c,i,760,760)}
      const n=new Date(),s=n.getSeconds()+n.getMilliseconds()/1000;let th,tm,ts;if(D.tab==="focus"){const left=(D.goal-D.secs)/60;th=0;tm=left*6;ts=D.running?s*6:0}else{tm=(n.getMinutes()+s/60)*6;th=(n.getHours()%12+n.getMinutes()/60)*30;ts=s*6}
      h=ease(h,th,dt,2.6);m=ease(m,tm,dt,2.6);H.style.transform=`rotate(${h}deg)`;M.style.transform=`rotate(${m}deg)`;S.style.transform=`rotate(${Math.floor(ts*8/6)/8*6}deg)`;H.style.opacity=ease(+H.style.opacity||0,D.tab==="focus"?0:1,dt,4)})},
  say(K,w,x){if((w==="task"&&x.done)||(w==="run"&&x))K.kick?.()}});

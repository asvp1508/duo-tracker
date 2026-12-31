/* Night drive: two rendered dials. The needles are your day and your study hours; they sweep when you open it and when you start. */
const clD=(k,inner)=>`<div class="dl ${k}"><img src="img/looks/cluster/${k}.webp" alt=""><i class="nd"></i><div class="c">${inner}</div></div>`;
say20("cluster",{
  today:()=>`${clD("rev",`<b>${v("left")}</b><small>left</small>`)}${clD("speed",`<b>${v("study")}</b><small>studied</small>`)}<div class="low"><div class="tks">${rows(t=>`<i></i><b>${t.t}</b><small>${t.w}</small>`)}</div><div class="foot"><button data-lwgo class="st">Start ${D.subject}</button><button data-act="water"><b>${v("water")}/${D.waterGoal}</b><small>Water</small></button><div><b>${D.streak}</b><small>Days</small></div></div></div>`,
  focus:()=>`${clD("rev",`<b>${v("time")}</b><small>${D.subject}</small>`)}<div class="road"><i></i></div><div class="btns"><button data-act="play">${v("play")}</button><button data-go="today">Back</button></div>`,
  start(K){const q=s=>$(s+" .nd",K.root),N=[[q(".today .rev"),0,0],[q(".today .speed"),0,0],[q(".focus .rev"),0,0]];K.sweep=.9;const rd=$(".road i",K.root);let sp=0,off=0,last="";
    K.frame((t,dt)=>{K.sweep=Math.max(0,K.sweep-dt);const f=D.tab==="focus";if(f&&last!=="focus"&&!CALM)K.sweep=.8;last=D.tab;const tg=[D.doneN()/6,Math.min(1,D.study/360),D.secs/D.goal+(D.running?.012*Math.sin(t*23)+.008*Math.sin(t*37):0)];
      N.forEach((n,i)=>{if((i===2)!==f)return;const to=K.sweep>0?1:tg[i];n[2]+=((to-n[1])*62-n[2]*10.5)*dt;n[1]=Math.max(0,Math.min(1.01,n[1]+n[2]*dt));n[0].style.transform=`rotate(${-135+270*n[1]}deg)`});
      sp=ease(sp,D.running?1:0,dt,.9);off=(off+dt*sp*420)%120;if(f){rd.style.backgroundPositionY=off+"px";rd.parentNode.style.opacity=.18+.82*sp}})},
  say(K,w,x){if(w==="run"&&x&&!CALM)K.sweep=.55}});

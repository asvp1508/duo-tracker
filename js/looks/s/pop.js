/* Blast: flat loud colour, a number as big as the screen, and tasks with weight. Tap one and it bursts, or throw them if you're bored. */
const PILL=["#1a0500","#ffd400","#ff9fdb","#2230ff","#c6ff1a","#fff4ea"],PILL_INK=["#fff4ea","#1c1500","#260016","#fff","#0f1a00","#1a0500"];
old("pop",{cap:0,html:()=>`<h1 class="huge">${v("left")}</h1><div class="side"><h2>${v("things")}</h2><p>Tap one, or throw them around.</p><div class="acts"><button data-lwgo>${v("time")} ${D.subject}</button><button data-act="water">${v("water")}/${D.waterGoal} water</button></div></div><div class="spot"></div><div class="pit">${rows(t=>`<b>${t.t}</b><small>${t.w}</small>`)}</div><div class="fin"></div>`,
  start(K){const host=$(".pit",K.app),fin=$(".fin",K.app),el=t=>$(`[data-task="${t.id}"]`,K.app);let P,thrown=0;
    const drop=(t,y)=>{const b=el(t),w=(host.append(b),b.offsetWidth);P.add(b,w/2+10+Math.random()*Math.max(0,K.W-w-20),y,(Math.random()-.5)*.4)},shelf=t=>{const b=el(t);b.style.transform="";fin.append(b)};
    const thump=()=>$(".huge",K.app).animate([{transform:"scale(1.16,.84)"},{transform:"scale(.95,1.07)",offset:.45},{transform:"none"}],{duration:380,easing:"ease-out"});
    P=pit(host,K.W,host.offsetHeight);D.tasks.forEach((t,i)=>{const b=el(t);b.style.setProperty("--c",PILL[i]);b.style.setProperty("--k",PILL_INK[i]);t.done?shelf(t):drop(t,-40-i*70)});
    document.fonts.load("800 18px Archivo").catch(()=>{}).then(()=>K.on&&P.fit());
    const at=e=>{const r=BOX(host);return[PX(e)-r.left,PY(e)-r.top]};
    K.listen(host,"pointerdown",e=>{const b=e.target.closest(".tk");if(b)P.grab(b,...at(e))});K.listen(null,"pointermove",e=>{if(P.move(...at(e)))thrown=1});
    for(const n of ["pointerup","pointercancel"])K.listen(null,n,()=>{if(P.drop())setTimeout(()=>thrown=0,60)});
    /* a throw isn't a tap */
    K.listen(host,"click",e=>{if(thrown){e.stopPropagation();e.preventDefault();thrown=0}},{capture:true});
    return{size(){P.size(K.W,host.offsetHeight)},frame(t,dt){P.frame(dt||.016)},
      on(w,t){if(w==="water")thump();if(w!=="task")return;const a=K.at||{x:K.W/2,y:K.H/2},r=BOX(host);if(t.done){const b=el(t);P.take(b);P.boom(a.x-r.left,a.y-r.top,6);K.bits(a.x,a.y,[PILL[t.id],"#fff4ea","#1a0500"]);shelf(t)}else drop(t,-40);thump()}}}});

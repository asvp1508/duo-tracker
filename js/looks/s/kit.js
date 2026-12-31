/* The frame the older looks share: one canvas behind the words, your finger, a picture size that follows the device, and the plain rows.
   A look gives old(key,{cap,anywhere,hover,html,start(K)}) where start returns {frame(t,dt), on(what,x), tab(), size()}. */
const bigText=()=>String(D.left());
const kitFoot=()=>`<div class="foot"><button data-lwgo><b>${v("time")}</b><small>${D.subject}</small></button><button data-act="water"><b>${v("water")}/${D.waterGoal}</b><small>Water</small></button><div><b>${v("study")}</b><small>Studied</small></div><div><b>${D.streak}</b><small>Days</small></div></div>`;
const kitToday=()=>`<div class="spot"></div><div class="lead"><h1>${v("left")} ${v("things","em")}</h1><div class="tasks">${rows(t=>`<i></i><b>${t.t}</b><small>${t.w}</small>`)}</div>${kitFoot()}</div>`;
function old(key,def){say20(key,{today:def.html||kitToday,focus:()=>"",
  start(K){const app=K.app=K.root,cv=K.cv=document.createElement("canvas");cv.className="gl";app.prepend(cv);
    Object.assign(K,{ptr:{x:-999,y:-999,px:-999,py:-999,down:false},q:1,cap:def.cap||2.4e6,avg:16,slow:0,n:D.left(),bits:kitBits,
      spot(){const r=BOX($(".spot",app));return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height,r:Math.min(r.width,r.height)/2}},
      txt(s){const e=document.createElement("textarea");e.innerHTML=s;return e.value}});
    kitSize(K);K.sc=def.start(K);if(!K.sc){app.classList.add("nogl");return}K.sc.size?.();K.sc.tab?.(true);
    K.listen(app,"pointerdown",e=>{const x=PX(e),y=PY(e);K.at={x,y};if(e.target.closest("button")&&!def.anywhere)return;Object.assign(K.ptr,{x,y,px:x,py:y,down:true})});
    K.listen(null,"pointermove",e=>{if(K.ptr.down||e.pointerType==="mouse"&&def.hover){K.ptr.x=PX(e);K.ptr.y=PY(e);if(K.ptr.px<-900){K.ptr.px=K.ptr.x;K.ptr.py=K.ptr.y}}});
    for(const n of ["pointerup","pointercancel"])K.listen(null,n,()=>K.ptr.down=false);
    let last=0;K.frame((t,dt)=>{const now=performance.now(),ms=now-last;last=now;
      /* a device that can't keep up gets a smaller picture, not a slower one */
      if(ms<200&&def.cap!==0){K.avg=K.avg*.94+ms*.06;if(K.avg>21){if(++K.slow>28&&K.q>.25){K.q*=.72;K.slow=0;K.avg=16;kitSize(K);K.sc.size?.()}}else K.slow=0}
      if(K.n!==D.left()){K.n=D.left();K.sc.tab?.(true)}
      K.sc.frame(t,Math.min(.034,dt));K.ptr.px=K.ptr.x;K.ptr.py=K.ptr.y})},
  say(K,w,x){if(K.sc){K.n=D.left();K.sc.on?.(w,x)}},
  size(K){if(!K.sc)return;clearTimeout(K.rz);K.rz=setTimeout(()=>{if(!K.on)return;kitSize(K);K.sc.size?.();K.sc.tab?.(true)},80)}})}
function kitSize(K){const d=Math.min(2,devicePixelRatio||1)*Math.min(1,SZ.z||1),k=Math.min(d,Math.sqrt((K.cap||2.4e6)*K.q/(K.W*K.H)));K.k=k;K.cv.width=Math.round(K.W*k);K.cv.height=Math.round(K.H*k)}
/* scraps of colour thrown from one spot */
function kitBits(x,y,cols){if(CALM)return;const l=document.createElement("div");l.className="bits";this.app.append(l);for(let i=0;i<26;i++){const b=document.createElement("i"),a=Math.random()*6.283,d=90+Math.random()*190,s=9+Math.random()*16;b.style.cssText=`left:${x}px;top:${y}px;background:${cols[i%cols.length]};width:${s}px;height:${s}px;border-radius:${i%3?50:12}%`;l.append(b);
  const X=Math.cos(a)*d,Y=Math.sin(a)*d;b.animate([{transform:"translate(-50%,-50%)"},{transform:`translate(${X}px,${Y-60}px) rotate(${a*80}deg)`,offset:.45,easing:"ease-in"},{transform:`translate(${X*1.25}px,${Y+240}px) rotate(${a*170}deg) scale(0)`}],{duration:760,easing:"cubic-bezier(.1,.8,.3,1)",fill:"both"})}setTimeout(()=>l.remove(),800)}
const spring=(o,k,to,dt,s=140,c=14)=>{const n=k+"v";o[n]=(o[n]||0)+((to-o[k])*s-(o[n]||0)*c)*dt;o[k]+=o[n]*dt};

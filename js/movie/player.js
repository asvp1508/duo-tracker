/* ---------- one second a day: playing the clips as one movie ----------
   The next two clips are always loaded in their own <video> while one plays, so there is no gap. They stay
   muted (phones only start sound from a tap); each clip's sound is decoded and played through one AudioContext, which the
   tap on Play unlocks and which the saved file can record too. Everything is drawn on one canvas. */
const PL_TITLE=1400,PL_CLIP=1000,PL_END=700;
function plStart(cv,days,{title,rec,onTime,onDone,onGap}){
  const {W,H}=frSize(days),g=cv.getContext("2d");cv.width=W;cv.height=H;
  const total=PL_TITLE+days.length*PL_CLIP+PL_END,P={W,H,total,paused:false,dead:false,muted:false,days};
  let ac=null,out=null,vol=null,slot=[],cur=null,i=-1,t=0,last=0,raf=0,gap=false;
  try{ac=new (window.AudioContext||window.webkitAudioContext)();vol=ac.createGain();vol.connect(ac.destination);out=ac.createMediaStreamDestination();
    /* a silent hum, because a recording doesn't start until its sound does and would lose the title */
    const hum=ac.createConstantSource();hum.offset.value=0;hum.connect(out);hum.start();ac.resume().catch(()=>{})}catch(e){}
  P.audio=out&&out.stream;
  const free=c=>{if(!c)return;c.v.pause();URL.revokeObjectURL(c.v.src);c.v.removeAttribute("src");if(c.src)try{c.src.stop()}catch(e){}};
  /* loads clip n; a clip that can't be had or opened comes back without a picture and is skipped */
  async function load(n){const d=days[n],c={d,v:null,a:null,src:null};if(!d)return null;
    const buf=await secGet(d);if(!buf||P.dead)return {...c,bad:true};
    const v=c.v=mkVideo(new Blob([buf],{type:SEC.m[d].mt}));
    try{if(v.readyState<2)await mkWait(v,"loadeddata",6e3)}catch(e){free(c);return {...c,v:null,bad:true}}
    if(P.dead){free(c);return c}
    if(ac)try{c.a=await ac.decodeAudioData(buf.slice(0))}catch(e){}
    return c}
  const ready=n=>{const s={n,c:null,done:false};s.p=load(n).then(c=>{s.c=c;s.done=true;if(P.dead&&c&&c.v)free(c)});slot.push(s);return s};
  function sound(c){if(!ac||!c.a)return;const s=c.src=ac.createBufferSource(),f=ac.createGain(),n=ac.currentTime;s.buffer=c.a;
    f.gain.setValueAtTime(0,n);f.gain.linearRampToValueAtTime(1,n+.02);f.gain.setValueAtTime(1,n+.97);f.gain.linearRampToValueAtTime(0,n+1);
    s.connect(f);f.connect(vol);if(out)f.connect(out);s.start(n,0,1)}
  /* moves on to the next clip that opens. False while it's still loading. */
  function next(){for(;;){const s=slot.find(x=>x.n===i+1);if(i+1>=days.length){i=days.length;return true}
      if(!s||!s.done)return false;slot.splice(slot.indexOf(s),1);i++;ready(i+2);
      if(s.c&&!s.c.bad){const was=cur;cur=s.c;free(was);cur.v.play().catch(()=>{});sound(cur);return true}
      P.missed=(P.missed||0)+1}}
  const wait=on=>{if(on===gap)return;gap=on;if(onGap)onGap(on);if(rec)rec(on)};
  function frame(now){if(P.dead)return;raf=requestAnimationFrame(frame);const dt=last?Math.min(100,now-last):0;last=now;if(P.paused)return;
    if(!wait.on)t+=dt;
    if(i<0){const f=slot[0]&&slot[0].c;if(t<PL_TITLE)frTitle(g,f&&f.v,W,H,title,secPl(days.length),t/PL_TITLE);else if(wait.on=!next())wait(true);else{wait(false);t-=PL_TITLE;t=Math.min(t,100)}}
    else if(i<days.length&&t>=PL_CLIP){if(wait.on=!next())wait(true);else{wait(false);t=Math.min(t-PL_CLIP,100)}}
    if(i>=0&&cur)frClip(g,cur.v,W,H,cur.d);
    if(i>=days.length){frFade(g,W,H,t/PL_END);if(t>=PL_END){cancelAnimationFrame(raf);P.over=true;onDone(P);return}}
    if(onTime)onTime(i<0?t:PL_TITLE+Math.min(i,days.length)*PL_CLIP+t,i)}
  P.pause=on=>{if(P.paused===on||P.over)return;P.paused=on;last=0;if(rec)rec(on);if(ac)(on?ac.suspend():ac.resume()).catch(()=>{});if(cur)on?cur.v.pause():cur.v.play().catch(()=>{})};
  P.card=()=>frTitle(g,cur&&cur.v,W,H,title,secPl(days.length),1);
  P.mute=on=>{P.muted=on;if(vol)vol.gain.value=on?0:1};
  P.stop=()=>{if(P.dead)return;P.dead=true;cancelAnimationFrame(raf);free(cur);slot.forEach(s=>s.c&&s.c.v&&free(s.c));if(ac)ac.close().catch(()=>{})};
  ready(0);ready(1);raf=requestAnimationFrame(frame);return P}

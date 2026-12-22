/* ---------- focus sounds ----------
   Made live with Web Audio, so there are no sound files to load. Per device: localStorage .fsnd = {k, v}. */
const FSOUNDS=[["off","Off"],["rain","Rain"],["lofi","Lo-fi"],["bells","Temple bells"],["fire","Fire"],["ocean","Ocean"],["brown","Brown noise"]];
let FSN=null;
const fsPref=()=>Object.assign({k:"off",v:.5},lsGet(".fsnd",{}));
function fsNoise(ctx,kind){const n=ctx.sampleRate*3,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let l=0,p=[0,0,0];for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==="brown"){l=(l+.02*w)/1.02;d[i]=l*3.5}else if(kind==="pink"){p[0]=.99765*p[0]+w*.099;p[1]=.963*p[1]+w*.2965;p[2]=.57*p[2]+w*1.0526;d[i]=(p[0]+p[1]+p[2]+w*.1848)*.16}else d[i]=w}
  const s=ctx.createBufferSource();s.buffer=b;s.loop=true;return s}
function fsStop(){if(!FSN)return;const F=FSN;FSN=null;clearInterval(F.iv);try{F.out.gain.setTargetAtTime(0,F.ctx.currentTime,.3)}catch(e){}setTimeout(()=>{try{F.ctx.close()}catch(e){}},1200)}
function fsPlay(k,v){fsStop();if(!k||k==="off")return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=new AC(),out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);out.gain.setTargetAtTime(v,ctx.currentTime,.8);
  const F={ctx,out,k,iv:0};FSN=F;const t=()=>ctx.currentTime;
  const filt=(type,f,q)=>{const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;if(q)x.Q.value=q;return x};
  const bed=(kind,chain,g)=>{const s=fsNoise(ctx,kind),gg=ctx.createGain();gg.gain.value=g;let n=s;for(const c of chain){n.connect(c);n=c}n.connect(gg);gg.connect(out);s.start();return gg};
  const blip=(f,dur,g,type="sine",at=t())=>{const o=ctx.createOscillator(),e=ctx.createGain();o.type=type;o.frequency.value=f;e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+.005);e.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(e);e.connect(out);o.start(at);o.stop(at+dur+.05)};
  const pop=(g,f)=>{const s=fsNoise(ctx,"white"),e=ctx.createGain(),h=filt("bandpass",f,4);e.gain.setValueAtTime(g,t());e.gain.exponentialRampToValueAtTime(.0001,t()+.04+Math.random()*.05);s.connect(h);h.connect(e);e.connect(out);s.start();s.stop(t()+.12)};
  if(k==="rain"){bed("pink",[filt("highpass",500),filt("lowpass",7000)],.9);bed("brown",[filt("lowpass",400)],.5);F.iv=setInterval(()=>{for(let i=0;i<3;i++)if(Math.random()<.6)setTimeout(()=>pop(.25+Math.random()*.3,2500+Math.random()*3000),Math.random()*200)},220)}
  if(k==="brown")bed("brown",[filt("lowpass",900)],1.1);
  if(k==="ocean"){const g=bed("brown",[filt("lowpass",1200)],.2),g2=bed("pink",[filt("bandpass",900,.6)],.05);const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=.09;lg.gain.value=.6;lfo.connect(lg);lg.connect(g.gain);const lg2=ctx.createGain();lg2.gain.value=.12;lfo.connect(lg2);lg2.connect(g2.gain);lfo.start()}
  if(k==="fire"){bed("brown",[filt("lowpass",500)],.7);F.iv=setInterval(()=>{if(Math.random()<.35)pop(.3+Math.random()*.6,800+Math.random()*2500);if(Math.random()<.05)for(let i=0;i<4;i++)setTimeout(()=>pop(.2,2000+Math.random()*2000),i*30)},90)}
  if(k==="bells"){const drone=[110,165];drone.forEach(f=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.value=.025;o.connect(g);g.connect(out);o.start()});
    const PENT=[440,493.9,554.4,659.3,740,880];const ring=()=>{const f=PENT[Math.floor(Math.random()*PENT.length)]/(Math.random()<.5?2:1);[[1,.16,7],[2.76,.05,3],[5.4,.025,1.5],[8.9,.01,.8]].forEach(([m,g,d])=>blip(f*m,d,g))};ring();F.iv=setInterval(()=>{if(Math.random()<.45)ring()},2600)}
  if(k==="lofi"){bed("white",[filt("highpass",3000)],.012);const PROG=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,349.2]];let i=0;
    const lp=filt("lowpass",1400);lp.connect(out);
    const chord=()=>{const at=t()+.05,c=PROG[i++%PROG.length];c.forEach((f,j)=>{const o=ctx.createOscillator(),e=ctx.createGain();o.type="triangle";o.frequency.value=f/2;o.detune.value=(Math.random()-.5)*12;e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(.05,at+.4);e.gain.setTargetAtTime(0,at+3.2,.5);o.connect(e);e.connect(lp);o.start(at);o.stop(at+5)});
      blip(c[0]/4,.5,.25,"sine",at);blip(c[0]/4,.4,.18,"sine",at+2);[1,3].forEach(b=>{const s=fsNoise(ctx,"white"),e=ctx.createGain(),h=filt("highpass",6000);e.gain.setValueAtTime(.05,at+b);e.gain.exponentialRampToValueAtTime(.0001,at+b+.08);s.connect(h);h.connect(e);e.connect(out);s.start(at+b);s.stop(at+b+.1)})};
    chord();F.iv=setInterval(chord,4000)}}
function fsBar(){const p=fsPref();return `<div class="fsnd"><label class="fsel">🎧<select data-fs="k" aria-label="Focus sound">${FSOUNDS.map(([k,l])=>`<option value="${k}"${p.k===k?" selected":""}>${l}</option>`).join("")}</select></label>${p.k!=="off"?`<input type="range" data-fs="v" min="0" max="1" step="0.05" value="${p.v}" aria-label="Volume">`:""}<button class="fdis" data-act="distr" aria-label="I got distracted">😵‍💫 Got distracted</button></div>`}
document.addEventListener("input",e=>{const f=e.target.dataset&&e.target.dataset.fs;if(f!=="v")return;const p=fsPref();p.v=+e.target.value;lsSet(".fsnd",p);if(FSN)FSN.out.gain.setTargetAtTime(p.v,FSN.ctx.currentTime,.1)});
document.addEventListener("change",e=>{const f=e.target.dataset&&e.target.dataset.fs;if(f!=="k")return;const p=fsPref();p.k=e.target.value;lsSet(".fsnd",p);fsPlay(p.k,p.v);const b=document.querySelector("#focus .fsndw");if(b)b.innerHTML=fsBar()});

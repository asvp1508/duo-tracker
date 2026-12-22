/* Krishna's flute, the sound: a bamboo flute and a soft tanpura made live with Web Audio (no files). The notes are Raag Bhoopali
   (Sa Re Ga Pa Dha), five notes that always sound good together, low on the left and high on the right. */
const FL_SA=293.66,FL_NOTES=[3/4,5/6,1,9/8,5/4,3/2,5/3,2,9/4,5/2,3].map(r=>r*FL_SA);
function fluteSound(){
  const c=sndCtx();if(!c)return null;const out=c.createGain(),dry=c.createGain(),wet=c.createConvolver(),wg=c.createGain(),comp=c.createDynamicsCompressor(),rate=c.sampleRate;
  out.gain.value=.9;dry.gain.value=.75;wg.gain.value=.55;
  /* the echo of a wide lake at night: noise dying away over three seconds, darker as it goes */
  const ir=c.createBuffer(2,rate*3,rate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<d.length;i++){const k=i/d.length;lp+=(Math.random()*2-1-lp)*(.55-.48*k);d[i]=lp*Math.pow(1-k,3.2)}}wet.buffer=ir;
  dry.connect(out);wet.connect(wg).connect(out);out.connect(comp).connect(c.destination);
  const noise=c.createBuffer(1,rate*2,rate),nd=noise.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const wave=c.createPeriodicWave(new Float32Array(7),new Float32Array([0,1,.40,.15,.06,.03,.012])),h=new Float32Array(26);for(let i=1;i<26;i++)h[i]=Math.pow(i,-.75)*(i%5?1:1.5);const string=c.createPeriodicWave(new Float32Array(26),h);
  const pluck=(f,at,v)=>{const o=c.createOscillator(),g=c.createGain(),l=c.createBiquadFilter();o.setPeriodicWave(string);o.frequency.value=f;l.type="lowpass";l.Q.value=2;l.frequency.setValueAtTime(f*3,at);l.frequency.linearRampToValueAtTime(f*9,at+.5);l.frequency.exponentialRampToValueAtTime(f*2,at+4);
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.03);g.gain.exponentialRampToValueAtTime(.0001,at+4.6);o.connect(l).connect(g);g.connect(dry);g.connect(wet);o.start(at);o.stop(at+4.7)};
  let iv=0,next=0,i=0,mute=lsGet(".flMute",0)===1;
  const drone=()=>{if(iv)return;next=c.currentTime+.1;iv=setInterval(()=>{while(next<c.currentTime+1.4){pluck([FL_SA*.75,FL_SA,FL_SA,FL_SA/2][i++%4],next,.022);next+=1.15}},400)};
  const F={drone,get mute(){return mute},setMute:m=>{mute=m;lsSet(".flMute",m?1:0);out.gain.setTargetAtTime(m?0:.9,c.currentTime,.05)},
    /* one breath: note() glides to a note the way fingers slide off the holes, level() is how hard you blow */
    voice(f){const t=c.currentTime,o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter(),vib=c.createOscillator(),vg=c.createGain(),n=c.createBufferSource(),bp=c.createBiquadFilter(),ng=c.createGain();
      o.setPeriodicWave(wave);o.frequency.setValueAtTime(f*.97,t);o.frequency.setTargetAtTime(f,t,.03);lp.type="lowpass";lp.frequency.value=3600;g.gain.value=0;vib.frequency.value=5.1;vg.gain.setValueAtTime(0,t);vg.gain.setTargetAtTime(f*.0065,t+.35,.4);vib.connect(vg).connect(o.frequency);
      n.buffer=noise;n.loop=true;bp.type="bandpass";bp.frequency.value=f*1.5;bp.Q.value=2.2;ng.gain.value=.10;ng.gain.setTargetAtTime(.035,t+.05,.09);n.connect(bp).connect(ng).connect(g);o.connect(g);g.connect(lp);lp.connect(dry);lp.connect(wet);o.start();vib.start();n.start();
      return {note:x=>{const t=c.currentTime;o.frequency.setTargetAtTime(x,t,.038);vg.gain.setTargetAtTime(x*.0065,t,.2);bp.frequency.setTargetAtTime(x*1.5,t,.04)},
        level:v=>g.gain.setTargetAtTime(v*.17,c.currentTime,.06),stop:()=>{const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.16);for(const x of [o,vib,n])x.stop(t+1.4)}}},
    close(){clearInterval(iv);out.gain.setTargetAtTime(0,c.currentTime,.12);setTimeout(()=>{try{out.disconnect();comp.disconnect()}catch(e){}},900)}};
  out.gain.value=mute?0:.9;return F}

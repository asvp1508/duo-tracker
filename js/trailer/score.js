/* ---------- Your trailer: the music ----------
   Written for the cut and rendered once in the browser, so there's no sound file and every hit lands on a scene change.
   D minor, a bar each of Dm, B flat, F and C, a held breath, then D major for the last shot. */
const TR_CH=[[146.83,174.61,220],[116.54,174.61,233.08],[130.81,174.61,220],[130.81,164.81,196]];
async function trScore(film){
  const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!AC)return null;
  const rate=44100,T=film.total,end=film.end,x=new AC(2,Math.ceil(rate*T),rate),dry=x.createGain(),wet=x.createGain(),out=x.createGain();
  const press=x.createDynamicsCompressor();press.threshold.value=-16;press.ratio.value=4;dry.connect(press);press.connect(out);out.connect(x.destination);
  const hall=x.createConvolver(),n=Math.floor(rate*2.6),ir=x.createBuffer(2,n,rate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
  hall.buffer=ir;wet.gain.value=.32;wet.connect(hall);hall.connect(press);
  out.gain.setValueAtTime(.68,0);out.gain.setValueAtTime(.68,Math.max(0,T-1.6));out.gain.linearRampToValueAtTime(0,T);
  const noise=x.createBuffer(1,rate*3,rate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const filt=(type,f)=>{const b=x.createBiquadFilter();b.type=type;b.frequency.value=f;return b};
  /* one note: fades in over `a`, holds until at+len, then rings out over `r` */
  const note=(f,at,len,g,{type="sine",a=.01,r=.2,cut=0,to=0,pan=0,send=1}={})=>{const o=x.createOscillator(),e=x.createGain(),p=x.createStereoPanner?x.createStereoPanner():x.createGain();o.type=type;o.frequency.setValueAtTime(f,at);if(to)o.frequency.exponentialRampToValueAtTime(to,at+.14);
    e.gain.setValueAtTime(0,at);e.gain.linearRampToValueAtTime(g,at+a);e.gain.setValueAtTime(g,Math.max(at+a,at+len));e.gain.exponentialRampToValueAtTime(.0001,Math.max(at+a,at+len)+r);if(p.pan)p.pan.value=pan;
    if(cut){const q=filt("lowpass",cut);o.connect(q);q.connect(e)}else o.connect(e);e.connect(p);p.connect(dry);if(send)p.connect(wet);o.start(at);o.stop(Math.min(T,Math.max(at+a,at+len)+r+.05))};
  const hiss=(at,len,g,type,f0,f1,rise)=>{const s=x.createBufferSource(),e=x.createGain(),q=filt(type,f0);s.buffer=noise;s.loop=true;q.frequency.setValueAtTime(f0,at);q.frequency.exponentialRampToValueAtTime(f1,at+len);
    e.gain.setValueAtTime(rise?.0001:g,at);e.gain.exponentialRampToValueAtTime(rise?g:.0001,at+len);s.connect(q);q.connect(e);e.connect(dry);e.connect(wet);s.start(at);s.stop(at+len)};
  const drum=(at,g)=>{note(115,at,.03,.8*g,{to:46,r:.75});hiss(at,.12,.28*g,"lowpass",1400,200)};
  const bell=(f,at,g,pan)=>[[1,1,2.4],[2.76,.28,1.1],[5.4,.1,.5]].forEach(([m,v,r])=>note(f*m,at,.01,g*v,{r,a:.004,pan}));

  /* a low drone from the first second, like a tanpura held under everything */
  [[73.42,.12],[73.7,.1],[110,.07]].forEach(([f,g])=>note(f,.02,end-.7,g,{type:"sawtooth",a:2,r:.3,cut:260}));
  const bars=Math.round(end/TR_BAR);
  for(let b=1;b<bars;b++){const at=b*TR_BAR,ch=TR_CH[(b-1)%4],k=b/bars,hush=b===bars-1;
    ch.forEach((f,i)=>[-3,3].forEach(d=>note(f*Math.pow(2,d/1200),at,TR_BAR-(hush?.9:.3),.028+.02*k,{type:"sawtooth",a:.35,r:.45,cut:500+1100*k,pan:(i-1)*.5+d*.05})));
    note(ch[0]/2,at,TR_BAR-(hush?.9:.2),.15,{type:"triangle",a:.03,r:.2});
    for(let i=0;i<(hush?5:8);i++){const f=[ch[0],ch[2],ch[1]*2,ch[2],ch[0]*2,ch[2],ch[1]*2,ch[2]][i]*2;note(f,at+i*TR_BEAT/2,.02,(.035+.045*k)*(i%2?.7:1),{type:"triangle",r:.28,cut:2600,pan:i%2?.35:-.35})}
    for(let i=0;i<(hush?3:4);i++)drum(at+i*TR_BEAT,i?(.16+.2*k):.45)}
  film.scenes.forEach(s=>{if(s.at&&s.at<end)drum(s.at,.75)});
  hiss(end-TR_BAR,TR_BAR-.32,.2,"bandpass",300,5200,true);

  /* the last shot */
  drum(end,1.5);drum(end+.02,.8);hiss(end,2.4,.13,"highpass",5200,2200);
  [73.42,146.83,220,293.66,369.99,440].forEach((f,i)=>[-4,4].forEach(d=>note(f*Math.pow(2,d/1200),end,3.3,i?.05:.11,{type:"sawtooth",a:.05,r:1.6,cut:i?2200:400,pan:(i%2?1:-1)*i*.12})));
  [587.33,739.99,880,1174.66,880,1108.73,1174.66].forEach((f,i)=>bell(f,end+TR_BEAT*(i+1)*.5+(i>3?TR_BEAT*.5:0),.075,i%2?.4:-.4));
  return x.startRendering()}

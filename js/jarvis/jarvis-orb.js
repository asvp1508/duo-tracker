/* ---------- Talk with Duo: the orb (Dec 24) ----------
   A slow ball of dots in the theme's colour that ripples with each word. jvBeat(n) gives it a push. */
let jvPush=0;const jvBeat=n=>{jvPush=Math.max(jvPush,n)};
function jvOrb(cv){const N=620,c=cv.getContext("2d"),px=Math.min(2,devicePixelRatio||1),W=cv.width=cv.height=Math.round(300*px),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const P=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963;return [Math.cos(a)*r,y,Math.sin(a)*r]});
  let col="",kr0=null,amp=0,spin=0,was=0;
  const draw=ts=>{if(!cv.isConnected||!JV)return;requestAnimationFrame(draw);const dt=Math.min(50,ts-was||16);was=ts;
    jvPush*=Math.pow(.994,dt);amp+=(jvPush-amp)*Math.min(1,dt/90);const st=JV.st,T=ts/1e3;if(!calm)spin+=dt*(st==="think"?.0022:.00035);
    const ring=krOn();if(ring!==kr0){kr0=ring;col=getComputedStyle(cv).color}const wave=calm?0:.02+amp*.2,R=W*(ring?.39:st==="rest"?.27:.31),cs=Math.cos(spin),sn=Math.sin(spin);c.clearRect(0,0,W,W);c.fillStyle=col;
    for(const [x,y,z] of P){const w=1+wave*(Math.sin(x*4+T*2.6)+Math.sin(y*5-T*3.1)+Math.sin(z*4+T*2.1))/2,X=(x*cs-z*sn)*w,Z=(x*sn+z*cs)*w,d=(Z+1.4)/2.4,s=px*(.7+1.9*d);if(ring&&Math.hypot(X,y*w)<.8)continue;
      c.globalAlpha=Math.max(.08,Math.min(1,d*d*(st==="rest"?.55:1)));c.fillRect(W/2+X*R-s/2,W/2+y*w*R-s/2,s,s)}};
  requestAnimationFrame(draw)}

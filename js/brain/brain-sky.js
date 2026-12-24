/* The brain check picture: a total eclipse. The covered sun waits in the dark with its thin corona; the signal is the sun
   breaking out. Everything is painted once into small canvases, so each frame is only a few drawImage calls and the
   signal lands on the exact frame it should. */
const brcNoise=n=>{const v=Array.from({length:n},Math.random);return a=>{const x=(a%n+n)%n,i=x|0,f=x-i,s=f*f*(3-2*f);return v[i]*(1-s)+v[(i+1)%n]*s}};
const brcCv=n=>{const c=document.createElement("canvas");c.width=c.height=n;return c};
/* one picture, N wide, moon radius R = N/8: streamers that follow the sun's edge, long at the sides and short at the poles */
function brcCorona(N){const c=brcCv(N),x=c.getContext("2d"),im=x.createImageData(N,N),D=im.data,R=N/8,A=brcNoise(9),B=brcNoise(34),C=brcNoise(150);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=i-N/2+.5,dy=j-N/2+.5,r=Math.hypot(dx,dy)/R;if(r<.97||r>4)continue;
    const a=Math.atan2(dy,dx)/6.2832+.5,q=r-1,bend=q*.012,side=.55+.45*Math.abs(dx/(r*R));
    const s=.5*A((a+bend)*9)+.32*B((a-bend)*34)+.18*C(a*150),reach=(.28+1.1*s*s)*side;
    let v=Math.exp(-Math.max(0,q)/reach*1.5)*(.45+.75*s)+.9*Math.exp(-Math.max(0,q)*16);v*=Math.min(1,(4-r)/1.2)*Math.min(1,(r-.97)/.05);
    const p=(j*N+i)*4,w=Math.min(1,v);D[p]=214+41*w;D[p+1]=226+22*w;D[p+2]=255-14*w;D[p+3]=Math.min(255,v*215)}
  x.putImageData(im,0,0);return c}
/* the uncovered sun: a white disc in a warm glow that thins out smoothly (a little random grain hides the colour steps) */
function brcSun(N){const c=brcCv(N),x=c.getContext("2d"),im=x.createImageData(N,N),D=im.data,R=N/8;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const r=Math.hypot(i-N/2+.5,j-N/2+.5)/R;if(r>=4)continue;const q=Math.max(0,r-1.03),p=(j*N+i)*4;
    const a=(r<1.03?1:.8*Math.exp(-q*2.4)+.2*Math.exp(-q*1.1))*Math.min(1,(4-r)/1.8),w=Math.min(1,Math.exp(-q*3.2));
    D[p]=255;D[p+1]=132+120*w;D[p+2]=52+190*w*w;D[p+3]=a*255+(r>1.1?Math.random()-.5:0)}
  x.putImageData(im,0,0);return c}
function brcStars(W,H){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),n=Math.round(W*H/9000);
  for(let i=0;i<n;i++){const m=Math.random()**4;x.fillStyle=`rgba(${215+40*Math.random()|0},228,255,${.12+.6*m})`;x.beginPath();x.arc(Math.random()*W,Math.random()*H,.5+1.1*m,0,7);x.fill()}return c}
/* draw(lit, fade): lit = the sun is out; fade 1..0 = the moon sliding back after a tap */
function brcSky(cv){const x=cv.getContext("2d"),cor=brcCorona(640),sun=brcSun(640);let W,H,stars,z,cy;
  const size=()=>{const d=Math.min(2,devicePixelRatio||1);W=cv.width=Math.round(innerWidth*d);H=cv.height=Math.round(innerHeight*d);stars=brcStars(W,H);z=Math.min(W*1.5,H*1.05)};size();
  const pic=(p,a,k)=>{if(a<=0)return;const n=z*(k||1);x.globalAlpha=Math.min(1,a);x.drawImage(p,W/2-n/2,cy-n/2,n,n)};
  return {size,draw(lit,fade,t,y){cy=H*y;x.globalAlpha=1;x.fillStyle="#03050c";x.fillRect(0,0,W,H);const on=lit?1:fade;
    x.globalAlpha=1-on*.8;x.drawImage(stars,0,0);pic(cor,reduce?.85:.82+.06*Math.sin(t/1700));
    if(!lit){x.globalAlpha=1;x.fillStyle="#020308";x.beginPath();x.arc(W/2,cy,z/8,0,7);x.fill()}
    pic(sun,on,1);x.globalAlpha=1}}}

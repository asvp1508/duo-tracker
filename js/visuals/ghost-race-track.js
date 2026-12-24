/* ===== The ghost race track (Stats): three lanes of light at night. You're the bright light in your theme's colour, the
   ghost is the pale one. Lights glide from where they last were, so a new log visibly moves you. Sprites only, no blurs. ===== */
let grRAF=0,grPos=null;
const GR_GHOST="#cfe0ff";
function startGhostRace(){cancelAnimationFrame(grRAF);const cv=document.getElementById("grCv"),L=cv&&grLap(S);if(!L)return;
  const R=grLanes(S,L),ctx=cv.getContext("2d"),me=vxVar("--red")||"#ff7aa8",ink="#fff",rnd=vxRand(41),dpr=Math.min(1.75,devicePixelRatio||1);
  const from=grPos||R.map(()=>[0,0]),to=R.map(l=>[l.at,l.gat]);let W=0,H=0,bg=null,vis=true,last=0,t0=0;grPos=to;
  const stars=[...Array(46)].map(()=>[rnd(),rnd(),rnd()*1.2+.4]);
  const X0=()=>16,X1=()=>W-24,laneY=i=>H*(.3+i*.265),px=p=>X0()+14+(X1()-X0()-14)*p;
  /* everything that never moves is painted once */
  function paint(){bg=document.createElement("canvas");bg.width=cv.width;bg.height=cv.height;const b=bg.getContext("2d");b.scale(dpr,dpr);
    const g=b.createLinearGradient(0,0,0,H);g.addColorStop(0,"#070a1c");g.addColorStop(1,"#12142f");b.fillStyle=g;b.fillRect(0,0,W,H);
    b.fillStyle="#fff";for(const [x,y,s] of stars){b.globalAlpha=.12+s*.2;b.fillRect(x*W,y*H,s,s)}
    b.globalAlpha=1;b.font="600 12px Manrope,sans-serif";
    R.forEach((l,i)=>{const y=laneY(i);b.strokeStyle="rgba(255,255,255,.16)";b.lineWidth=1.5;b.beginPath();b.moveTo(X0(),y);b.lineTo(X1(),y);b.stroke();
      b.fillStyle="rgba(255,255,255,.78)";b.fillText(l.n,X0(),y-H*.115)});
    const c=5,top=laneY(0)-c*3,n=Math.ceil((laneY(2)+c*3-top)/c);for(let r=0;r<n;r++)for(let k=0;k<2;k++){b.fillStyle=(r+k)%2?"rgba(255,255,255,.8)":"rgba(255,255,255,.14)";b.fillRect(X1()+k*c,top+r*c,c,c)}}
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;if(W<2||H<2)return;cv.width=W*dpr;cv.height=H*dpr;paint();if(reduce)draw(1,0)};
  const ro=new ResizeObserver(size),io=new IntersectionObserver(e=>{vis=e[0].isIntersecting});
  function light(p,y,col,ghost,t,i){const x=px(p),len=Math.min(x-X0(),W*(ghost?.16:.24)),k=reduce?1:1+Math.sin(t*(ghost?1.6:2.6)+i*2)*.07;
    ctx.globalAlpha=ghost?.45:.95;const g=ctx.createLinearGradient(x-len,0,x,0);g.addColorStop(0,vxA(col,0));g.addColorStop(1,vxA(col,.9));ctx.fillStyle=g;ctx.fillRect(x-len,y-(ghost?1:1.5),len,ghost?2:3);
    const s=(ghost?30:46)*k;ctx.globalAlpha=ghost?.6:1;ctx.drawImage(vxSprite(col),x-s/2,y-s/2,s,s);
    if(ghost){ctx.globalAlpha=.75;ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,6*k,0,7);ctx.stroke()}
    else if(!reduce)for(let j=0;j<5;j++){const q=(t*.5+j*.2+i*.13)%1,sx=x-q*len;ctx.globalAlpha=(1-q)*.7;ctx.fillStyle=ink;ctx.fillRect(sx,y+Math.sin(j*9+q*5)*5,1.4,1.4)}}
  function draw(m,t){if(W<2||H<2||!bg)return;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.drawImage(bg,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalCompositeOperation="lighter";
    R.forEach((l,i)=>{const y=laneY(i),at=j=>from[i][j]+(to[i][j]-from[i][j])*m;if(l.ghost)light(at(1),y,GR_GHOST,true,t,i);if(l.mine)light(at(0),y,me,false,t,i)})}
  ro.observe(cv);io.observe(cv);size();if(reduce)return;
  const loop=now=>{if(!cv.isConnected){ro.disconnect();io.disconnect();return}
    if(vis&&!document.hidden&&W>1&&now-last>32&&!(typeof uiBusy==="function"&&uiBusy())){t0=t0||now;last=now;draw(1-Math.pow(1-Math.min(1,(now-t0)/1400),3),now/1000)}grRAF=requestAnimationFrame(loop)};
  grRAF=requestAnimationFrame(loop)}

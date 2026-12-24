/* ---------- Your trailer: the last shot ----------
   Your month as a gold mandala. One big petal per day, longer the more you studied; the ring inside it is workouts, the arcs
   are nights of sleep and the beads on the rim are to-dos. Two months never draw the same flower. */
function trMandala(f,cx,cy,R,p){const {c,D}=f,n=D.days.length,mx=Math.max(1,...D.study),step=Math.PI*2/n,wide=Math.min(R*.2,R*step*.62);
  c.save();c.translate(cx,cy);c.rotate(-Math.PI/2+p*.035-.12);c.lineJoin="round";
  const up=(i,at)=>trOut((p-at-i/n*.9)/.7),ring=(r,at,a=.55)=>{c.globalAlpha=a*trC((p-at)/.4);c.beginPath();c.arc(0,0,r,0,Math.PI*2*trIO((p-at)/1.1));c.stroke()};
  c.strokeStyle="#e2ad55";c.lineWidth=R*.005;[[.2,0],[.215,.05],[.34,.15],[.94,.5],[.955,.55]].forEach(([r,at])=>ring(R*r,at));
  /* the flower in the middle, the same every month */
  for(let k=0;k<2;k++)for(let i=0;i<12;i++){c.save();c.rotate((i+k/2)*Math.PI/6+Math.PI/2);c.translate(0,-R*.03);const g=c.createLinearGradient(0,0,0,-R*.17);g.addColorStop(0,"#7a4313");g.addColorStop(1,k?"#ffe6ae":"#c98734");c.fillStyle=g;c.globalAlpha=trC(p/.5)*.95;vxPetal(c,R*(k?.13:.165)*trOut(p/.8),R*.034);c.fill();c.restore()}
  /* a ring of fine outlines keeps it a mandala however uneven the month was */
  c.strokeStyle="#d79b43";c.lineWidth=R*.003;for(let i=0;i<n;i++){const k=up(i,.1);if(k<=0)continue;c.save();c.rotate((i+.5)*step+Math.PI/2);c.translate(0,-R*.36);c.globalAlpha=.42*k;vxPetal(c,R*.55*k,wide*.95);c.stroke();vxPetal(c,R*.4*k,wide*.6);c.stroke();c.restore()}
  /* the days, longest at the back so the short ones aren't buried */
  D.study.map((v,i)=>[v/mx,i]).sort((a,b)=>b[0]-a[0]).forEach(([h,i])=>{const k=up(i,.25);if(k<=0)return;c.save();c.rotate(i*step+Math.PI/2);
    const L=R*(h?.2+.35*h:.1)*k,w=wide*(.62+.38*h);c.translate(0,-R*.36);const g=c.createLinearGradient(0,0,0,-L);g.addColorStop(0,"#5a2f0d");g.addColorStop(.55,"#cf9038");g.addColorStop(1,"#fff0c4");
    c.fillStyle=g;c.globalAlpha=h?.96*Math.min(1,k*2):.35;vxPetal(c,L,w);c.fill();c.globalAlpha=.8;c.strokeStyle="#ffe2a0";c.stroke();
    if(h){c.globalAlpha=.5;c.strokeStyle="#4a260a";c.beginPath();c.moveTo(0,-L*.12);c.lineTo(0,-L*.8);c.stroke()}c.restore()});
  /* nights slept: a longer arc is a longer night */
  c.strokeStyle="#f3d9a4";c.lineWidth=R*.012;D.sleep.forEach((v,i)=>{if(!v)return;const k=up(i,.7),w=step*.8*trC(v/9)*k/2;c.globalAlpha=.75*k;c.beginPath();c.arc(0,0,R*.985,i*step-w,i*step+w);c.stroke()});
  const dot=(r,i,s,a)=>{const x=Math.cos(i*step)*r,y=Math.sin(i*step)*r;c.globalAlpha=a;c.beginPath();c.arc(x,y,s,0,7);c.fill()};
  D.gym.forEach((v,i)=>{const k=up(i,.5);c.fillStyle=v?"#fff0c9":"#8d5b22";dot(R*.278,i,R*(v?.017:.006)*k,k)});
  const mt=Math.max(1,...D.todo);D.todo.forEach((v,i)=>{const k=up(i,.9);c.fillStyle="#ffd889";if(v)dot(R*1.04,i,R*(.008+.014*v/mt)*k,k)});
  c.restore();c.globalAlpha=1}

function trFinale(f,p,len){const {W,H,D}=f,cx=f.tall?W/2:W*.31,cy=f.tall?H*.37:H*.5,R=(f.tall?430:355)*(1.12-.12*trOut(p/2.2)),tx=f.tall?W/2:W*.735,max=f.tall?W*.86:W*.42,a=trOut((p-1.1)/.6),y=f.tall?H*.75:H*.44;
  trRoom(f,cx/W,cy/H,1.1);trGlow(f,TR_GOLD,cx,cy,R*1.9,.5*trC(1.3-p)+.17);trMandala(f,cx,cy,R,p);
  trText(f,trWord(D.k),tx,y,f.tall?150:140,{gold:(p-1)*.9,a,max});
  const L=[D.tot>=6e4&&(D.tot/36e5).toFixed(1)+"h studied",D.gymDays&&D.gymDays+" gym "+trPlural(D.gymDays,"day"),D.todos&&D.todos+" "+trPlural(D.todos,"to-do")].filter(Boolean).join("  ·  ");
  trText(f,L,tx,y+84,f.tall?46:40,{w:700,a:trOut((p-1.6)/.5),max});
  trText(f,"Every petal is one of your days",tx,y+150,f.tall?36:31,{w:600,a:trOut((p-2.1)/.5)*.7,max});
  trText(f,"DUO TRACKER",tx,f.tall?H*.93:H*.44+300,26,{w:700,ls:.32,a:trOut((p-2.6)/.6)*.55,fill:"#e9d6b0"})}

/* ---------- Your trailer: the title, your hours and your subjects ----------
   Scenes get (f, p, len, x): the film, seconds into the scene, how long it lasts, and the scene's own data. */
function trTitle(f,p,len){const {W,H,D}=f,y=H*.5,a=trShow(p,len,.15);
  trRoom(f,.5,.5,trOut(p/1.2));
  const w=W*trOut(p/1.1)*.5;f.c.globalCompositeOperation="lighter";f.c.globalAlpha=.8*trC(1.5-p*.6);f.c.drawImage(vxSprite(TR_GOLD,128),W/2-w,y-6,w*2,12);f.c.globalAlpha=1;f.c.globalCompositeOperation="source-over";
  trKick(f,firstName(me)+"’s",y-(f.tall?150:170),a);
  trText(f,trWord(D.k).toUpperCase(),W/2,y+(f.tall?50:70),f.tall?170:210,{ls:.02+p*.022,gold:p*1.4,a,max:W*.88});
  trKick(f,D.now?"so far":D.k.slice(0,4),y+(f.tall?160:180),trShow(p,len,.6))}

/* One column of light per day, standing on a dark floor that mirrors them. z = how far the camera has moved in on the best day. */
function trSky(f,p,z,hot){const {c,W,H,D}=f,n=D.days.length,mx=Math.max(1,...D.study),base=H*(f.tall?.76:.8),tall=H*(f.tall?.36:.36),span=W*.86,slot=span/n,bw=slot*.56;
  const s=1+z*(f.tall?1.1:.9),fx=W/2-span/2+slot*(D.bi+.5),ox=trMix(0,W/2-fx,z);
  const X=x=>W/2+(x+ox-W/2)*s,Y=y=>base+(y-base)*(1+z*.12);
  trRoom(f,.5,.78);
  c.globalCompositeOperation="lighter";
  D.study.forEach((ms,i)=>{const up=trOut((p-.1-i/n*1.1)/.7),h=Math.max(5,ms/mx*tall)*up,x=X(W/2-span/2+slot*i+(slot-bw)/2),w=bw*s,top=Y(base-h),best=i===D.bi,a=(ms?1:.25)*up*(best?1:trMix(1,.32,hot));if(x>W||x+w<0||!up)return;
    const g=c.createLinearGradient(0,top,0,base);g.addColorStop(0,best&&hot>0?"#fff4d2":"#ffd98f");g.addColorStop(.25,"#d8963a");g.addColorStop(1,"#3a1f0a");c.globalAlpha=a;c.fillStyle=g;c.fillRect(x,top,w,base-top);
    const m=c.createLinearGradient(0,base,0,base+(base-top)*.55);m.addColorStop(0,"rgba(216,150,58,.32)");m.addColorStop(1,"rgba(216,150,58,0)");c.fillStyle=m;c.fillRect(x,base+3,w,(base-top)*.55);
    if(ms){const r=w*(best?1.7+hot*.8:1.5);c.globalAlpha=a*(best?.75:.4);c.drawImage(vxSprite(TR_GOLD,64),x+w/2-r,top-r,r*2,r*2)}});
  c.globalAlpha=.5;c.fillStyle=trGold(f,0,W,p*.4);c.fillRect(0,base,W,2);c.globalAlpha=1;c.globalCompositeOperation="source-over"}

function trHours(f,p,len){const {W,H,D}=f,a=trShow(p,len+.2,.2),k=trOut((p-.2)/1.9),h=D.tot/36e5,y=H*(f.tall?.27:.315);
  trSky(f,p,0,0);trKick(f,"You studied",y-(f.tall?235:182),a);
  trText(f,(h*k).toFixed(h<100?1:0),W/2,y+20,f.tall?300:230,{gold:p*.8,a});
  trText(f,"hours",W/2,y+(f.tall?110:88),f.tall?64:52,{w:700,a});
  trText(f,`${D.ses.length} ${trPlural(D.ses.length,"session")} over ${D.studyDays} ${trPlural(D.studyDays,"day")}`,W/2,y+(f.tall?180:140),f.tall?40:32,{w:600,a:trShow(p,len+.2,1)*.75})}

function trBest(f,p,len){const {W,H,D}=f,y=H*(f.tall?.23:.265),a=trShow(p,len,.25),d=parseD(D.days[D.bi]);
  trSky(f,9,trIO(p/1.3)*.9+p*.03,trOut(p/.8));trKick(f,"Your biggest day",y-(f.tall?155:135),a);
  trText(f,d.toLocaleDateString(undefined,{weekday:"long"}),W/2,y,f.tall?130:120,{gold:p,a});
  trText(f,trOn(D.days[D.bi])+", "+fmtDur(D.study[D.bi]),W/2,y+(f.tall?90:78),f.tall?50:44,{w:700,a:trShow(p,len,.5)})}

/* your subjects as one ring, the biggest one lit */
function trSubject(f,p,len){const {c,W,H,D}=f,cx=W/2,cy=H*.5,r=f.tall?410:330,a=trShow(p,len,.2),L=D.subs.slice(0,6),tot=L.reduce((x,s)=>x+s.ms,0),gap=L.length>1?.05:0;
  trRoom(f,.5,.5);trGlow(f,L[0].c,cx,cy,r*1.5,.1*a);c.lineCap="butt";let from=-Math.PI/2+p*.05;const k=trIO(p/1.3)*Math.PI*2;
  L.forEach((s,i)=>{const len=s.ms/tot*k,e=from+Math.max(0,len-gap);c.beginPath();c.arc(cx,cy,r,from+gap/2,Math.max(from+gap/2,e));c.strokeStyle=s.c;c.globalAlpha=(i?.55:1)*a;c.lineWidth=i?14:34;c.stroke();from+=len});c.globalAlpha=1;
  trKick(f,"Most time on",cy-(f.tall?120:100),a);const t=trLines(f,L[0].n,f.tall?120:100,r*1.55),step=t.z*1.05,y0=cy+t.z*.32-(t.L.length-1)*step/2;
  t.L.forEach((l,i)=>trText(f,l,cx,y0+i*step,t.z,{gold:p,a,max:r*1.6}));
  trText(f,fmtDur(L[0].ms),cx,cy+(f.tall?170:145),f.tall?54:46,{w:700,a:trShow(p,len,.5)})}

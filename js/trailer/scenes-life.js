/* ---------- Your trailer: quick cuts, you and your duo, best moments ---------- */
/* a big number, with a light for every day of the month underneath (lit = it happened that day) */
function trCut(f,p,len,x){const {c,W,H,D}=f,a=trShow(p,len,0),cy=H*.47,n=D.days.length,mx=Math.max(...x.r,1),pw=Math.min(W*.8,n*(f.tall?28:40)),y=H*(f.tall?.62:.74);
  trRoom(f,.5,.42);const z=1.16-.16*trOut(p/.5)+p*.015;
  trText(f,x.n,W/2,cy+(f.tall?60:40),(f.tall?400:330)*z,{gold:.4+p*1.3,a,max:W*.9});
  trText(f,x.l,W/2,cy+(f.tall?170:135),f.tall?58:52,{w:700,a});
  c.globalCompositeOperation="lighter";x.r.forEach((v,i)=>{const px=W/2-pw/2+pw*(i+.5)/n,on=trOut((p-i/n*.4)/.25)*a,s=v?(f.tall?13:17)*(1+.8*v/mx):7;c.globalAlpha=on*(v?1:.3);c.drawImage(vxSprite(TR_GOLD,64),px-s*1.6,y-s*1.6,s*3.2,s*3.2)});
  c.globalAlpha=1;c.globalCompositeOperation="source-over"}

/* two lights circle in until they move as one */
function trDuo(f,p,len){const {c,W,H,D}=f,cx=W/2,cy=H*(f.tall?.4:.4),a=trShow(p,len,.6),R=t=>trMix(W*(f.tall?.42:.26),f.tall?58:46,trIO(t/1.5)),ang=t=>2.4+t*3.1-t*t*.35;
  trRoom(f,.5,.4);c.globalCompositeOperation="lighter";
  [[TR_GOLD,0],[TR_ROSE,Math.PI]].forEach(([col,off])=>{for(let i=34;i>=0;i--){const t=Math.max(0,p-i*.022),r=R(t),x=cx+Math.cos(ang(t)+off)*r,y=cy+Math.sin(ang(t)+off)*r*.55,s=(i?46:120)*(1-i/40);c.globalAlpha=(i?.22*(1-i/35):1)*trOut(p/.3)*trC((len-p)/.22);c.drawImage(vxSprite(col,128),x-s,y-s,s*2,s*2)}});
  c.globalAlpha=1;c.globalCompositeOperation="source-over";trGlow(f,TR_IVORY,cx,cy,f.tall?330:260,.3*trIO((p-.7)/.8)*trC((len-p)/.22));
  const y=H*(f.tall?.66:.72);trKick(f,"You and "+D.duo.n,y-(f.tall?175:142),a);trText(f,fmtDur(D.duo.ms),W/2,y,f.tall?170:140,{gold:p,a});
  trText(f,"studying at the same time",W/2,y+(f.tall?84:68),f.tall?46:40,{w:700,a});
  if(D.duo.locks)trText(f,`${D.duo.locks} ${trPlural(D.duo.locks,"lock-in")}`,W/2,y+(f.tall?150:120),f.tall?38:32,{w:600,a:trShow(p,len,.9)*.75})}

/* gold petals falling past the words */
function trPetals(f,p,a){const {c,W,H}=f;for(let i=0;i<26;i++){const z=.6+trHash(i+7),x=W*trHash(i+31)+Math.sin(p*1.1+i)*40,y=((trHash(i+60)+p*.09*z)%1.15-.08)*H,s=(f.tall?48:42)*z;
    c.save();c.translate(x,y);c.rotate(Math.sin(p*.9+i*2)*.9);c.scale(Math.max(.18,Math.abs(Math.cos(p*1.4+i))),1);c.globalAlpha=a*(.35+.35*trHash(i+5))*trC(Math.abs(x-W/2)/(W*.34),.12);
    const g=c.createLinearGradient(0,0,0,-s);g.addColorStop(0,"#8a4c14");g.addColorStop(1,"#ffd994");c.fillStyle=g;vxPetal(c,s,s*.42);c.fill();c.restore()}c.globalAlpha=1}
function trMoment(f,p,len,m){const {W,H}=f,a=trShow(p,len,.15),t=trLines(f,m.t,f.tall?150:140,W*.84),step=t.z*1.08,y0=H*.5+t.z*.3-(t.L.length-1)*step/2;
  trRoom(f,.5,.5);trGlow(f,TR_GOLD,W/2,H*.5,Math.max(W,H)*.42,.13*a);trPetals(f,p+m.t.length,trC((len-p)/.22));
  trKick(f,m.k,y0-t.z-(f.tall?50:40),a);t.L.forEach((l,i)=>trText(f,l,W/2,y0+i*step+(1-trOut((p-.1-i*.1)/.5))*40,t.z,{gold:p,a:trShow(p,len,.1+i*.1)}));
  trText(f,m.s,W/2,y0+(t.L.length-1)*step+(f.tall?100:86),f.tall?46:42,{w:600,a:trShow(p,len,.5)*.85})}

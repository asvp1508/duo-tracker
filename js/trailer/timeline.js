/* ---------- Your trailer: the cut ----------
   Everything lands on the music: 96 beats a minute, so a bar is 2.5 seconds and 12 bars are 30. The title takes one bar and
   the last shot two; the nine in between go to whatever the month has. A thin month makes a shorter trailer, not a padded one. */
const TR_BEAT=.625,TR_BAR=2.5;
function trBuild(D){
  const mid=[],put=(draw,bars,x)=>mid.push({draw,bars,x});
  if(D.tot>=36e5){put(trHours,2);if(D.studyDays>1)put(trBest,1);if(D.subs.length)put(trSubject,1)}
  const n=D.cuts.length,cuts=n===4?[.5,.5,.5,.5]:n===3?[.5,.5,1]:n===2?[.5,.5]:[1];
  D.cuts.forEach((x,i)=>put(trCut,cuts[i],x));
  if(D.duo&&D.duo.ms>=10*6e4)put(trDuo,1);
  let left=9-mid.reduce((a,s)=>a+s.bars,0);
  D.moments.slice(0,Math.max(0,Math.floor(left))).forEach(m=>put(trMoment,1,m));
  const all=[{draw:trTitle,bars:1},...mid,{draw:trFinale,bars:2}];let at=0;
  all.forEach(s=>{s.at=at;s.len=s.bars*TR_BAR;at+=s.len});
  return {D,scenes:all,total:at,end:all[all.length-1].at}}

/* draws second t of the film into a canvas of any size with the right shape */
function trDraw(cv,film,t){
  const c=cv.getContext("2d"),tall=cv.height>cv.width,W=tall?1080:1920,H=tall?1920:1080;t=trC(t,0,film.total-.001);
  const s=film.scenes.filter(x=>x.at<=t).pop(),p=t-s.at,f={c,W,H,tall,D:film.D,t};
  c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.globalCompositeOperation="source-over";s.draw(f,p,s.len,s.x);
  /* the cut itself: a blink of warm light, bigger going into the last shot */
  const last=s.at===film.end,k=s.at?trC(1-p/(last?.7:.22)):0;if(k>0){c.globalCompositeOperation="lighter";c.globalAlpha=k*k*(last?.75:.2);c.fillStyle="#ffdca0";c.fillRect(0,0,W,H)}
  c.globalCompositeOperation="source-over";c.globalAlpha=1;c.fillStyle="#000";
  if(!tall){const b=64*trOut(t/.8);c.fillRect(0,0,W,b);c.fillRect(0,H-b,W,b)}
  if(t<.5){c.globalAlpha=1-t/.5;c.fillRect(0,0,W,H);c.globalAlpha=1}}

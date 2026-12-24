/* AI spotter: what happens every frame. Read the picture, find the body, feed the counter, say what's going on, draw. */
function spLoop(){const X=SP;if(!X)return;if(!me||!rlOpen)return spClose(); /* signed out or locked */
  X.raf=requestAnimationFrame(spLoop);const now=performance.now(),v=X.video;busyTill=now+300; /* moving backgrounds go easy */
  if(X.err)return;
  if(!X.tr)spSay1(X.load>0&&X.load<1?"Getting the body tracker, first time only… "+Math.round(X.load*100)+"%":"Starting…");
  else if(!X.sheet&&v.readyState>=2&&v.videoWidth&&v.currentTime!==X.vt){X.vt=v.currentTime;
    let L=null;try{L=X.tr.see(v)}catch(e){if(!X.tr.cpu&&!X.busy){X.tr.close();X.tr=null;spLoad(true);return}}
    /* some graphics chips run the tracker but never find anyone: after a while, try the slower way once */
    if(L){X.found=true;X.seenAt=now;lastAct=Date.now()}else if(!X.found&&!X.tr.cpu&&!X.busy&&now-X.trAt>9e3)spLoad(true);
    spFrame(L,now)}
  spPaint(now)}
const SP_PART={shoulder:"shoulders",elbow:"elbows",wrist:"hands",hip:"hips",knee:"knees",ankle:"feet"};
function spFrame(L,now){const X=SP,C=X.C,k=X.video.videoWidth/X.video.videoHeight;
  if(!L){if(now-X.seenAt>400){X.pts=null;X.trail=[];C.miss(now);if(!C.reps.length||now-X.seenAt>2500)spSay1("Step into view")}return}
  X.raw=L;X.side=spSide(L,X.mv,X.side);const miss=spMissing(L,X.mv,X.side);
  if(miss.length){C.miss(now);if(!C.cur)spSay1(miss.length>2?"Step back so I can see all of you":"I can't see your "+SP_PART[miss[miss.length-1]]);return}
  const f=X.f=spFeatures(L,k,X.side,X.mv.view);
  /* facing the camera on a lift that has to be seen from the side */
  if(X.mv.view==="side"&&!C.cur&&f.wide>.62&&X.mv.ok(f)){X.turn=X.turn||now;if(now-X.turn>900){spSay1("Turn sideways to the camera");if(!C.ready)return}}else X.turn=0;
  for(const e of C.add(f,now))spEvent(e,now);
  if(!C.ready)spSay1(X.mv.ok(f)?"Hold your start position…":"Get into position");
  else if(!C.reps.length&&!C.cur)spSay1("Locked on. Go when you're ready.")
  else spSay1("")}
function spEvent(e,now){const X=SP,C=X.C;
  if(e.k==="ready"&&!C.reps.length){X.rest=0;document.getElementById("spSet").textContent="Set "+(X.sets+1);spTalk("Ready",true)}
  if(e.k==="rep"){X.wave=now;const n=C.reps.length,b=document.getElementById("spN");b.textContent=n;b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");
    document.getElementById("spReps").innerHTML=C.reps.slice(-20).map(r=>`<i class="${r.slips.length?"bad":""}" style="height:${Math.round(20+Math.min(1,r.peak)*80)}%"></i>`).join("");spTalk(String(n),true)}
  if(e.k==="slip"){spSay1(e.say,true,2200);X.hot=e.joints;X.hotTill=now+1200;if(now-(X.told||0)>3500||X.toldId!==e.id){X.told=now;X.toldId=e.id;spTalk(e.say)}}
  if(e.k==="half"){spSay1("Not counted. "+e.say,true,2200);spTalk(e.say,true)}
  if(e.k==="tired"){spSay1(e.say,false,2600);spTalk(e.say)}}
function spPaint(now){const X=SP,cv=X.cv,v=X.video,d=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;
  if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
  const x=cv.getContext("2d");x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
  if(X.rest&&!X.C.reps.length)document.getElementById("spSet").textContent="Rest "+fmtClock(Date.now()-X.rest).slice(2);
  if(X.sheet||!X.raw||now-X.seenAt>400||!v.videoWidth)return;
  /* same crop as the video's object-fit: cover, and mirrored with it */
  const s=Math.max(W/v.videoWidth,H/v.videoHeight),vw=v.videoWidth*s,vh=v.videoHeight*s;
  const to=X.raw.map(p=>{const px=(W-vw)/2+p.x*vw;return {x:X.flip?W-px:px,y:(H-vh)/2+p.y*vh,v:p.visibility}});
  /* glide between tracked frames, so it moves as smoothly as the screen does */
  X.pts=X.pts?X.pts.map((p,i)=>({x:p.x+(to[i].x-p.x)*.5,y:p.y+(to[i].y-p.y)*.5,v:to[i].v})):to;
  const C=X.C,mv=X.mv,front=mv.view==="front",at=j=>front?[SPJ[j],SPJ[j]+1]:[SPJ[j]+(X.side||0)],lead=mv.joints===LEGJ||mv.a==="hip"?"hip":mv.a==="raise"?"elbow":"wrist";
  if(C.ready){const a=at(mv.a==="elbow"&&mv.lower==="in"?"shoulder":lead).map(i=>X.pts[i]);X.trail.push(a.length>1?a[1]:a[0]);if(X.trail.length>70)X.trail.shift()}
  const hot=C.slip?C.slip.joints:now<(X.hotTill||0)?X.hot:[],col=X.col,col2=X.col2;
  spWave(x,spMid(X.pts[23],X.pts[11]),(now-X.wave)/700,hot.length?SP_HOT:col,W);
  spDraw(x,X.pts,{col,col2,hot,p:C.p,need:mv.need,trail:X.trail,t:now,gauge:C.ready?at(mv.a==="kneeMin"?"knee":mv.a==="raise"?"shoulder":mv.a):null})}

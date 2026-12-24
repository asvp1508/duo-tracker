/* ---------- head control: turning head angles into gestures (no camera or screen in here, so it can be tested on its own) ----------
   nodGestures().add(face, now, on) once per camera frame. face = {pitch, roll} in degrees (pitch + is up, roll + is towards your
   right shoulder) or null when nobody's there. on = {cards: a flashcard is up, flipped: its answer is showing}.
   Gives {state, scroll, down, roll, ev}: scroll is -1 (up) to 1 (down); ev is "nod", "right", "left" or "".
   Everything is measured from how you normally sit, learned in the first second. A nod is quick, a tilt is held. Looking far down
   (at your plate) is neither: nothing happens until you're looking at the screen again. */
const NOD={learn:900,nod:7,nodMs:{page:450,cards:800},hold:{page:450,cards:900},start:9,stop:6,away:28,side:15,sideMs:500,gone:4000};
function nodGestures(){
  let base=null,L=[],p=0,r=0,last=0,seen=0,cand=null,calm=0,held=0,dir=0,away=false,side=0,sideDone=false,cool=0;
  const clear=()=>{cand=null;held=0;dir=0;side=0},out=(state,o)=>({state,scroll:0,down:0,roll:0,ev:"",...o});
  const mid=k=>{const s=L.map(x=>x[k]).sort((a,b)=>a-b);return s[s.length>>1]},wide=k=>Math.max(...L.map(x=>x[k]))-Math.min(...L.map(x=>x[k]));
  return {recenter(){base=null;L=[];clear()},
  add(f,now,on={}){
    if(!f){clear();if(base&&now-seen>NOD.gone){base=null;L=[]}if(now-seen>300)away=true;return out("lost")}
    const dt=Math.min(200,now-last)||33,k=now-last>400?1:1-Math.exp(-dt/55);last=seen=now;p+=(f.pitch-p)*k;r+=(f.roll-r)*k;
    if(!base){L.push({p:f.pitch,r:f.roll,t:now});L=L.filter(x=>now-x.t<=NOD.learn+200);
      if(now-L[0].t>=NOD.learn&&L.length>5&&wide("p")<7&&wide("r")<7){base={p:mid("p"),r:mid("r")};p=base.p;r=base.r;away=false;sideDone=false;clear()}
      return out("learn")}
    const d=base.p-p,s=r-base.r,a=Math.abs(d),mode=on.cards?"cards":"page",o={down:d,roll:s};let ev="";
    /* you slowly slide down in your chair: follow along, but only while your head is about level */
    if(a<4&&Math.abs(s)<5){base.p-=d*dt/8000;base.r+=s*dt/8000}
    if(a<3.5)calm=now;if(a<NOD.stop)away=false;if(a>NOD.away)away=true;
    /* quick down and back up */
    if(!cand&&d>NOD.nod&&now-calm<350&&now>cool&&Math.abs(s)<12)cand={t:now,top:d};
    if(cand){cand.top=Math.max(cand.top,d);
      if(now-cand.t>NOD.nodMs[mode]||cand.top>NOD.away)cand=null;
      else if(d<cand.top*.45){cand=null;ev="nod";cool=now+450}}
    /* leaning towards a shoulder, only for grading a card */
    if(Math.abs(s)<7){side=0;sideDone=false}
    else if(on.flipped&&!sideDone&&Math.abs(s)>NOD.side&&a<20){side=side||now;if(now-side>=NOD.sideMs){sideDone=true;side=0;ev=s>0?"right":"left"}}else side=0;
    /* tilted and held */
    const want=away||Math.abs(s)>13?0:dir?(d*dir>NOD.stop?dir:0):a>NOD.start?Math.sign(d):0;
    if(!want){dir=0;held=0}else if(!dir){held=held||now;if(now-held>=NOD.hold[mode]){dir=want;cand=null}}
    return out(away?"away":"ready",{...o,ev,wait:side?Math.min(1,(now-side)/NOD.sideMs):0,scroll:dir?dir*Math.min(1,Math.max(.05,(a-NOD.stop)/14)):0})}}}

/* Control Duo: turns hands seen over time into moves. feed(hands, ms) calls emit(name, info):
     grab / drag / drop {id,x,y,s}   a pinch starts, moves, ends (s = hand size, bigger means closer)
     swipe {dir}                     a flat hand sweeps across: -1 left, 1 right
     hold {k}, palm                  an open palm kept still: k fills 0 to 1, then palm fires once
     roll {a}                        an open hand turns like a dial (radians)
   Knows nothing about the app, so other camera features can use it too. */
const HG_HOLD=900,HG_LOST=260,HG_LOST_PINCH=500,HG_OPEN=80,HG_SWEEP=380;
function hgGestures(emit){
  let H=[],next=1,quiet=0,rearm=true,held=false,off=0,offAt=0,was=0,gap=33;
  const smooth=(o,p)=>{const a=Math.min(1,.3+hgD(o,p)*14);return {x:o.x+(p.x-o.x)*a,y:o.y+(p.y-o.y)*a}};
  const end=h=>{if(h.pinch){h.pinch=false;emit("drop",{id:h.id})}if(h.k){h.k=0;emit("hold",{k:0})}};
  function match(L,t){
    const free=[...H];for(const P of L){let b=null,bd=.6;for(const h of free){const d=hgD(h.pts[0],P[0]);if(d<bd){bd=d;b=h}}
      if(b){free.splice(free.indexOf(b),1);b.pts=b.pts.map((o,i)=>smooth(o,P[i]))}
      else H.push(b={id:next++,pts:P.map(p=>({...p})),trail:[],on:0,k:0});
      b.seen=t;b.miss=0}
    /* a slow laptop looks rarely, so one missed look isn't a lost hand */
    for(const h of free)if(++h.miss>1&&t-h.seen>(h.pinch?HG_LOST_PINCH:HG_LOST)){end(h);H.splice(H.indexOf(h),1)}}
  function pinch(h,q,t){
    if(q.pinch){h.open=0;if(!h.pinch&&++h.on>=2){h.pinch=true;emit("grab",{id:h.id,x:q.x,y:q.y,s:q.s})}/* fingers coming apart flick the end of a move, so that part is left out */else if(h.pinch&&q.gap<.45)emit("drag",{id:h.id,x:q.x,y:q.y,s:q.s})}
    /* one odd look mid-pinch doesn't let go: it has to stay open for a moment */
    else{h.on=0;if(h.pinch){if(!h.open){h.open=t;return}if(t-h.open<HG_OPEN)return;h.open=0;h.pinch=false;h.trail=[];quiet=h.seen+500;emit("drop",{id:h.id})}}}
  function sweep(h,q,t){
    const T=h.trail;T.push({x:q.cx,y:q.cy,t,flat:q.flat});while(T.length&&t-T[0].t>Math.max(HG_SWEEP,gap*2.5))T.shift();
    const slow=T.filter(p=>t-p.t<170),still=t-T[0].t>150&&Math.hypot(q.cx-slow[0].x,q.cy-slow[0].y)<q.s*.3;
    /* the hand coming back after a swipe must not swipe the other way: wait until it rests */
    if(!rearm){if(still&&t>quiet)rearm=true;return}
    const dx=q.cx-T[0].x,dy=q.cy-T[0].y;
    if(t<quiet||H.length>1||Math.abs(dx)<Math.max(.2,q.s*1.3)||Math.abs(dy)>Math.abs(dx)*.5||T.filter(p=>p.flat).length<T.length*.7)return;
    rearm=false;quiet=t+600;h.trail=[];emit("swipe",{dir:Math.sign(dx)})}
  function palm(h,q,t){
    const a=h.at;if(!q.palm){if(!h.palmOff)h.palmOff=t;if(t-h.palmOff>200){h.at=null;if(h.k){h.k=0;emit("hold",{k:0,id:h.id})}}return}
    h.palmOff=0;if(!a||Math.hypot(a.x-q.cx,a.y-q.cy)>q.s*.4){h.at={x:q.cx,y:q.cy,t};if(h.k){h.k=0;emit("hold",{k:0,id:h.id})}return}
    if(held)return;h.k=Math.min(1,(t-a.t)/HG_HOLD);emit("hold",{k:h.k,id:h.id});
    if(h.k>=1){held=true;h.k=0;emit("palm",{id:h.id})}}
  function turn(h,q){
    const was=h.roll;h.roll=q.flat?q.roll:null;if(was==null||!q.flat)return;
    const a=Math.atan2(Math.sin(q.roll-was),Math.cos(q.roll-was));if(Math.abs(a)>.006&&Math.abs(a)<.6)emit("roll",{a})}
  /* after a palm fires, every palm has to come down for a moment before one counts again, even if the camera loses the hand */
  function lower(up,t){if(up||!held){off=0;return}if(!off++)offAt=t;if(off>2&&t-offAt>500)held=false}
  return {
    feed(L,t){let up=false;if(was)gap+=(Math.min(500,t-was)-gap)*.2;was=t;match(L,t);if(!H.length)rearm=true;
      for(const h of [...H]){if(h.seen!==t)continue;const q=hgShape(h.pts,h.pinch||h.on>0);up=up||q.palm;pinch(h,q,t);if(h.pinch||h.on){h.roll=h.at=null;h.trail=[];if(h.k){h.k=0;emit("hold",{k:0,id:h.id})}continue}sweep(h,q,t);palm(h,q,t);turn(h,q)}
      lower(up,t);return H},
    stop(){H.forEach(end);H=[]}}}

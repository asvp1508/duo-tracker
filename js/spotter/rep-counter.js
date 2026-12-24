/* AI spotter: turns a stream of features into reps and form calls. spCounter(move) gives {add(f,ms), miss(ms), reps, p, ...}.
   add() returns what just happened: [{k:"ready"}, {k:"rep",rep}, {k:"half"}, {k:"slip",id,say,joints}, {k:"tired"}].
   p is how far into the rep you are: 0 at rest, 1 at full range. A rep starts past .3 and ends back under .22. It has to pass
   mv.need to count. Nothing counts until you've held the start position for a moment, or if you walked off mid-rep. */
const SP_IN=.3,SP_OUT=.22,SP_FULL=.92,SP_HOLD=3,SP_FAST=400;
function spCounter(mv){
  const C={mv,reps:[],p:0,ready:false,cur:null,slip:null,last:null,tired:false,low:1};
  let calm=0,off=0,buf=[],ang=null,at=0,hold={};
  const smooth=(a,ms)=>{buf.push(a);if(buf.length>3)buf.shift();const m=[...buf].sort((x,y)=>x-y)[buf.length>>1];
    const dt=at?ms-at:33;at=ms;ang=ang==null?m:ang+(m-ang)*(1-Math.exp(-dt/45));return ang};
  const reset=()=>{C.cur=null;C.slip=null;hold={};buf=[];ang=null;C.p=0};
  C.miss=ms=>{if(!off)off=ms;if(ms-off>700)reset();return []}; /* lost sight of you: short gaps are fine */
  C.add=(f,ms)=>{
    if(!mv.ok(f)){if(!off)off=ms;if(ms-off>500){reset();C.ready=false;calm=0}return []}
    off=0;const ev=[],p=C.p=Math.max(-.2,Math.min(2.5,(smooth(f[mv.a],ms)-mv.from)/(mv.to-mv.from)));
    if(!C.ready){if(p<SP_OUT){calm=calm||ms;if(ms-calm>800){C.ready=true;C.low=1;C.tilt0=f.tilt;ev.push({k:"ready"})}}else calm=0;return ev}
    let r=C.cur;
    if(!r){C.low=Math.min(C.low,p);if(p<.1)C.tilt0=f.tilt;
      if(p>SP_IN){r=C.cur={t0:ms,peak:p,tp:ms,slips:[],lo:C.tilt0??f.tilt,hi:C.tilt0??f.tilt,swing:0,hx:f.hx,torso:f.torso};hold={};
        if(mv.hang&&C.reps.length&&C.low>.16)r.slips.push("hang"),ev.push({k:"slip",id:"hang",say:mv.hang,joints:mv.joints})}
      return ev}
    if(p>r.peak){r.peak=p;r.tp=ms}
    r.lo=Math.min(r.lo,f.tilt);r.hi=Math.max(r.hi,f.tilt);r.swing=r.hi-r.lo;C.slip=null;
    for(const [id,say,joints,bad] of mv.slips){hold[id]=bad(f,r)?(hold[id]||0)+1:0;
      if(hold[id]>=SP_HOLD){C.slip={id,joints};if(!r.slips.includes(id)){r.slips.push(id);ev.push({k:"slip",id,say,joints})}}}
    if(p<SP_OUT){const end=ms;C.cur=null;C.slip=null;C.low=p;
      const walked=Math.abs(f.hx-r.hx)>.7*r.torso||f.torso/r.torso>1.35||r.torso/f.torso>1.35;
      if(walked||end-r.t0<350)return ev;
      if(r.peak<mv.need){if(r.peak>.42)ev.push({k:"half",say:mv.short});return ev}
      const low=mv.lower==="in"?r.tp-r.t0:end-r.tp,up=mv.lower==="in"?end-r.tp:r.tp-r.t0;
      if(r.peak<SP_FULL){r.slips.push("short");ev.push({k:"slip",id:"short",say:mv.short,joints:mv.joints})}
      if(low<SP_FAST){r.slips.push("fast");ev.push({k:"slip",id:"fast",say:"Lower it slower",joints:mv.joints})}
      const rep={n:C.reps.length+1,peak:r.peak,ms:end-r.t0,low,up,slips:r.slips};C.reps.push(rep);ev.unshift({k:"rep",rep});
      const L=C.reps;if(!C.tired&&L.length>=4){const base=Math.min((L[0].up+L[1].up)/2,L[1].up);if(rep.up>base*1.7&&rep.up>900){C.tired=true;ev.push({k:"tired",say:"Slowing down. One or two left."})}}}
    return ev};
  return C}
/* every call the spotter can make for a move, by id, for the summary */
const spSay=(mv,id)=>id==="short"?mv.short:id==="fast"?"Lower it slower":id==="hang"?mv.hang:(mv.slips.find(s=>s[0]===id)||[])[1]||id;

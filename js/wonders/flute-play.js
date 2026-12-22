/* Krishna's flute: turns fingers into notes. Left to right is low to high; moving blows harder, holding still keeps a soft note. */
const FL_TUNE=[[4,.5],[5,.5],[6,1],[7,1.4],[6,.4],[5,.6],[4,1.2],[3,.4],[4,.4],[5,1],[4,.4],[3,.4],[2,1.6],[1,.5],[2,.5],[3,.5],[4,1.1],[6,.5],[7,.5],[8,.8],[9,1.6],[8,.4],[7,.4],[6,.6],[7,2.2]];
function flutePlayer(K,el,light,few,onNote){
  const cv=el.querySelector("canvas"),hands=new Map(),P={level:0,played:0,auto:null,snd:null};let now=0;
  const sound=()=>P.snd=P.snd||(()=>{try{return fluteSound()}catch(e){return null}})();
  const noteAt=(x,was)=>{const w=K.W/FL_NOTES.length,i=Math.max(0,Math.min(FL_NOTES.length-1,Math.floor(x/w)));return was>=0&&Math.abs(x-(was+.5)*w)<w*.64?was:i};
  const start=(id,x,y)=>{sound()?.drone();const h=fluteHand(light,few,x,y,now);h.note=noteAt(x,-1);h.v=hands.size<3?P.snd?.voice(FL_NOTES[h.note]):null;hands.set(id,h);onNote(h);return h};
  const stop=id=>{const h=hands.get(id);if(!h)return;h.end();h.v?.stop();hands.delete(id)};
  const tuneOff=()=>{if(!P.auto)return;P.auto=null;stop("tune");el.classList.remove("tune")};
  cv.addEventListener("pointerdown",e=>{e.preventDefault();tuneOff();try{cv.setPointerCapture(e.pointerId)}catch(x){}el.classList.add("played");start(e.pointerId,e.clientX,e.clientY)});
  cv.addEventListener("pointermove",e=>{const h=hands.get(e.pointerId);if(h){h.tx=e.clientX;h.ty=e.clientY}});
  for(const n of ["pointerup","pointercancel"])cv.addEventListener(n,e=>stop(e.pointerId));
  P.tune=()=>{if(P.auto){tuneOff();return}for(const id of [...hands.keys()])stop(id);el.classList.add("played","tune");P.auto={t:0};const h=start("tune",(FL_TUNE[0][0]+.5)/FL_NOTES.length*K.W,K.H*.6);h.auto=true;h.w=7};
  /* the tune draws slow loops, sliding across to each note's place on the screen */
  const tuneStep=(h,dt)=>{const a=P.auto;a.t+=dt;let s=0,i=0;for(;i<FL_TUNE.length&&a.t>s+FL_TUNE[i][1]*.92;i++)s+=FL_TUNE[i][1]*.92;if(i>=FL_TUNE.length){tuneOff();return}
    const m=Math.min(K.W,K.H),k=a.t*1.9;h.want=FL_TUNE[i][0];h.tx=(h.want+.5)/FL_NOTES.length*K.W+Math.cos(k)*m*.15;h.ty=K.H*(.58+.12*Math.sin(a.t*.62))+Math.sin(k)*m*.17};
  P.step=(t,dt)=>{now=t;if(P.auto){const h=hands.get("tune");if(h)tuneStep(h,dt)}let lv=0;
    for(const h of hands.values()){h.step(t,dt);const n=h.auto?h.want:noteAt(h.x,h.note),v=.34+.66*Math.min(1,h.sp/700);lv=Math.max(lv,v);h.v?.level(v);if(n!==h.note){h.note=n;h.v?.note(FL_NOTES[n]);onNote(h)}}
    P.level+=(lv-P.level)*(1-Math.exp(-dt*(lv>P.level?8:2.5)));P.played+=lv*dt;return P.level};
  P.muted=()=>P.snd?P.snd.mute:lsGet(".flMute",0)===1;P.mute=()=>{const m=!P.muted();if(P.snd)P.snd.setMute(m);else lsSet(".flMute",m?1:0);return m};
  P.close=()=>{tuneOff();for(const id of [...hands.keys()])stop(id);P.snd?.close()};
  return P}

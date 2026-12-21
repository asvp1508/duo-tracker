/* ---------- Call your shot ----------
   Before noon (or the evening before) you call one thing about your day that the app can check against what it already logs.
   It doesn't score whether you were good; it scores whether you knew yourself. Called it (close): +15. Did a lot more than you
   called: +5. Fell short: 0, never minus. A "my word" call the app can't see scores +5 whichever way you answer, so it can't be gamed
   and honesty never costs. Data: S.kq.call{day:{k,v,sub,at,kept}}. Bedtime settles once the next morning's sleep is logged. */
const KQ_CK={study:["Study minutes","Minutes of study, from your timer"],bed:["In bed by","From your sleep log"],todo:["To-dos finished","Ticked off that day"],gym:["Workout","Any gym set or workout logged"],word:["My word","The app can't check this one"]};
const KQ_TRCK={fear:["word","todo"],truth:["word","todo"],control:["bed","study"],learn:["study","todo"],show:["study","gym"],effort:["study","todo"],steady:["bed","study"],calm:["word","bed"],patience:["word","study"],forgive:["word"],speech:["word"],gossip:["word"],compassion:["word","todo"],humble:["word","todo"],content:["word","gym"],resolve:["todo","gym"],give:["word","todo"],serve:["todo","word"]};
const kqCkFor=tr=>{const a=KQ_TRCK[tr.id]||["study"];return [...a,...Object.keys(KQ_CK).filter(k=>!a.includes(k))]};
const kqBm=t=>{const m=/^(\d{1,2}):(\d\d)/.exec(t||"");if(!m)return null;let v=+m[1]*60+ +m[2];if(v<12*60)v+=1440;return v};
const kqHm=v=>{v=((v%1440)+1440)%1440;const h=Math.floor(v/60),m=v%60;return `${h%12||12}:${String(m).padStart(2,"0")} ${h<12?"AM":"PM"}`};
const kqStudyMin=(X,d,sub)=>Math.round((X.time||[]).concat(X===S&&S.timer?[S.timer]:[]).filter(e=>e.cat==="Study"&&(!sub||e.subjectId===sub)&&dayOf(e.start,X)===d).reduce((a,e)=>a+entryMs(e),0)/6e4);
const kqTodoN=(X,d)=>(X.todos||[]).filter(x=>x.done&&x.doneOn===d).length;
const kqGymN=(X,d)=>(X.sets||[]).filter(x=>x.date===d).length+movesOf(X).filter(x=>x.date===d).length;
const kqCallTxt=(c,X)=>c.k==="study"?`${c.v} min of study${c.sub&&subjOf(X||S,c.sub)?" on "+subjOf(X||S,c.sub).name:""}`:c.k==="bed"?`In bed by ${kqHm(kqBm(c.v))}`:c.k==="todo"?`${c.v} to-do${+c.v===1?"":"s"} finished`:c.k==="gym"?"A workout logged":`“${c.v}”`;
/* where a call stands: live (day still going), wait (needs a log), open (word call, answer it), hit / over / short / word (settled) */
function kqCallRes(X,d){const K=kqOf(X),c=K.call[d];if(!c)return null;const t=today(X),past=d<t;
  if(c.k==="word")return c.kept===0||c.kept===1?{st:"word",pts:5}:{st:"open",pts:0};
  if(c.k==="bed"){const e=(X.sleep||[]).find(x=>x.date===addDays(d,1)),v=kqBm(c.v);if(!e||kqBm(e.bed)==null)return {st:past?"wait":"live",pts:0};const a=kqBm(e.bed);
    return {a:kqHm(a),...(a<=v+15&&a>=v-60?{st:"hit",pts:15}:a<v-60?{st:"over",pts:5}:{st:"short",pts:0})}}
  if(c.k==="gym"){const a=kqGymN(X,d);return a?{a,st:"hit",pts:15}:{a,st:past?"short":"live",pts:0}}
  const v=+c.v||0,a=c.k==="study"?kqStudyMin(X,d,c.sub):kqTodoN(X,d);
  if(!past)return {a,st:"live",pts:0};
  const lo=c.k==="study"?v-Math.max(10,v*.15):v,hi=c.k==="study"?v+Math.max(15,v*.3):v+1;
  return {a,...(a>=lo&&a<=hi?{st:"hit",pts:15}:a>hi?{st:"over",pts:5}:{st:"short",pts:0})}}
const kqCallPts=(X,d)=>{const r=kqCallRes(X,d);return r?r.pts:0};
const kqCallStreak=K=>{const t=today();let d=K.call[t]?t:addDays(t,-1),n=0;while(K.call[d]){n++;d=addDays(d,-1)}return n};
/* your usual, from the last 14 days, shown as a hint next to the box (not prefilled, so it doesn't anchor you) */
function kqUsual(X,k,sub){const t=today(X),ds=[...Array(14)].map((_,i)=>addDays(t,-1-i));
  if(k==="study"){const v=ds.map(d=>kqStudyMin(X,d,sub)).filter(x=>x>0);return v.length?`usually ${Math.round(v.reduce((a,b)=>a+b,0)/v.length/5)*5} min on days you study`:""}
  if(k==="todo"){const v=ds.map(d=>kqTodoN(X,d));const n=v.reduce((a,b)=>a+b,0);return n?`usually ${(n/14).toFixed(1)} a day`:""}
  if(k==="bed"){const v=(X.sleep||[]).filter(e=>ds.includes(addDays(e.date,-1))).map(e=>kqBm(e.bed)).filter(x=>x!=null);return v.length?`usually in bed around ${kqHm(Math.round(v.reduce((a,b)=>a+b,0)/v.length/5)*5)}`:""}
  if(k==="gym"){const n=ds.filter(d=>kqGymN(X,d)).length;return `worked out ${n} of the last 14 days`}return ""}
const KQ_RES={hit:["Called it","You knew yourself. That's the game."],over:["Did more than you called","Good day, but you sold yourself short. Call it higher next time."],short:["Fell short of your call","Nothing lost. Call what you'll really do: calling a rough day right still scores full."],word:["Answered","Your word, your answer. Same points either way."],wait:["Waiting on your sleep log","Log last night's sleep and this settles."],live:["Still going",""],open:["Did you keep your word?",""]};
function kqPts(K,w,B,upto){let p=0;for(let i=0;i<(upto??7);i++){const d=addDays(w,i),x=K.n[d],st=kqStarted(K);
    const wk=kqIsWk(d);
    if(x&&!wk){p+=10;if(x.h===1)p+=5*kqMult(kqStreakAt(K,d))*(st?kqRnX(d):1);if(x.t===1)p+=10}
    if(wk&&K.call[d])p+=kqCallPts(S,d);
    const tq=K.tr[d];if(tq&&tq.a)p+=5*Math.min(3,Object.keys(tq.a).length);
    p+=5*(st?kqPzX(d):1)*Math.min(3,+K.pz[d]||0);
    const bt=!wk&&K.bet[d];if(bt&&bt.done){p+=10;if(B&&B.ver[d])p+=5}
    if(B){if(Object.keys(K.ver).includes(d)&&B.bet[d])p+=5;if(K.steady[d])p+=5}
    p+=5*Math.min(3,Object.values(K.ans).filter(a=>a&&a.at&&dayOf(a.at)===d).length)}
  const W=kqW(K,w);if(W.area||W.act)p+=5;if(W.give&&W.give.rule)p+=5;if(W.deb&&W.deb.f)p+=10;if(K.boss[w])p+=10;return Math.round(p)}
function kqTotal(K,B){const ws=new Set(Object.keys(K.wk));Object.keys(K.n).concat(Object.keys(K.pz),Object.keys(K.bet),Object.keys(K.tr),Object.keys(K.call)).forEach(d=>ws.add(kqWeekOf(d)));let t=0;ws.forEach(w=>t+=kqPts(K,w,B));return t}
const kqLastReport=K=>Object.keys(K.n).sort().pop()||"";
const kqShort=d=>parseD(d).toLocaleDateString(undefined,{weekday:"short"});
const kqTag=p=>KQ_P[p]?`<span class="kqtag kq-${p}">${esc(KQ_P[p].n)}</span>`:"";
const kqDrop=d=>KQ_DROPS[(kqDayOfSeason(d)-1)%18];
const kqDropHTML=(q,lbl)=>`<figure class="kqdrop"><span class="kqk">${esc(lbl||"Krishna, coach mode")} · Gita ${q[0]}</span><blockquote>${esc(q[1])}</blockquote></figure>`;
/* horses: who rides which, and are they calm, wild or idle. A slip makes it wild until you hold it again or your duo steadies it. */
function kqHorses(){const t=today(),out={};KQ_H.forEach(([k])=>out[k]={st:"idle",who:[]});
  [[me,kqOf(S),kqBK()],...buddyIds().slice(0,1).map(b=>[b,kqOf(buddies[b]),kqOf(S)])].forEach(([id,K,O])=>{const r=kqReinsOf(K,kqWeekOf(t));if(!r.h||!out[r.h])return;const H=out[r.h];H.who.push(id);
    const last=Object.keys(K.n).filter(d=>d>=addDays(t,-3)&&(K.n[d].h===0||K.n[d].h===1)).sort().pop(),x=last&&K.n[last];
    const st=!x?"calm":x.h===1?"calm":(O&&O.steady[last])?"calm":"wild";if(st==="wild"){H.st="wild";H.slip=H.slip||{id,d:last}}else if(H.st!=="wild")H.st=x?"calm":"calm"});
  return out}
function kqBossFor(w){const ks=[kqOf(S),...buddyIds().slice(0,1).map(b=>kqOf(buddies[b]))],sc={kama:0,krodha:0,moha:0};
  ks.forEach(K=>{const hr=kqReinsOf(K,w).h;for(let i=0;i<7;i++){const x=K.n[addDays(w,i)];if(!x)continue;
    if(x.h===0)sc[hr==="temper"||hr==="speech"?"krodha":"kama"]+=2;if(["Wired","Irritated"].includes(x.g))sc.krodha++;if(["Lazy","Foggy"].includes(x.g))sc.kama++;if(["Anxious","Drained"].includes(x.g))sc.moha++;if(x.s<=2)sc.moha++}});
  const order=["kama","krodha","moha"],rot=order[Math.abs(dayNum(w)/7|0)%3];return Object.entries(sc).sort((a,b)=>b[1]-a[1]||(a[0]===rot?-1:b[0]===rot?1:0))[0][0]}

/* the chariot: 5 horses, a dharma-wheel chariot, flags for bosses beaten, moving along the 18 days */
const KQ_HORSE=`<path class="hb" d="M10 20c0-6 6-9 16-9 6 0 10-2 13-6l3-3 5 1 3 3-1 3-5 1-3 5c0 6-3 9-8 10H18c-5 0-8-2-8-5z"/><path class="hm" d="M37 5c1 4 0 8-3 11"/><path class="ht" d="M11 18c-5 1-8 5-9 11 3-2 5-4 8-6"/><g class="hl"><path class="l1" d="M17 26l-3 12"/><path class="l2" d="M21 26l2 12"/><path class="l3" d="M33 25l-2 13"/><path class="l4" d="M37 24l4 13"/></g>`;

/* The big word a look shows at the top of each tab: [word, the line under it]. A tab that isn't here shows its own name. */
const LW_BIG={
  todo:()=>{const n=S.todos.filter(t=>!t.done).length;return [n,n===1?"to-do left":"to-dos left"]},
  calendar:()=>[+today().slice(8),["weekday","month"].map(k=>parseD(today()).toLocaleDateString(undefined,{[k]:"long"})).join(", ")],
  study:()=>S.timer||S.paused?[focusClock(elapsed()),timerLabel(S,S.timer||S.paused)]:[lwDur(studyMs(S,1)),"studied today"],
  cards:()=>{const n=cardsDue().length;return [n,n===1?"flashcard due":"flashcards due"]},
  grades:()=>{const a=gpAll().all;return a&&a.w?[gpF(a.w),"weighted GPA"]:["Grades",""]},
  time:()=>[lwDur(timeIn(S,1,()=>true)),"logged today"],
  food:()=>[S.food.filter(f=>f.date===today()).reduce((a,f)=>a+(+f.kcal||0),0).toLocaleString(),"calories today, goal "+(+S.foodGoal.kcal).toLocaleString()],
  gym:()=>{const n=S.sets.filter(s=>s.date===today()).length;return n?[n,n===1?"set today":"sets today"]:["Gym",""]},
  sleep:()=>{const e=S.sleep.slice().sort((a,b)=>a.date<b.date?1:-1)[0];return e?[sleepHrs(e).toFixed(1),"hours, "+niceDate(e.date).toLowerCase()]:["Sleep",""]},
  duo:()=>[xpToday(S),"XP today"],
  me:()=>[lvOf(xpTotal(S)).n,"your level"],
  goals:()=>{const n=S.goals.filter(g=>!golOver(g)).length;return n?[n,n===1?"goal going":"goals going"]:["Goals",""]},
  skills:()=>{const n=topStreak(S);return n?[n,"day streak"]:["Skills",""]},
  stats:()=>[xpTotal(S).toLocaleString(),"XP so far"]};
/* 1:45 for an hour and 45 minutes, 45m under an hour */
const lwDur=ms=>{const m=Math.round(ms/6e4);return m<60?m+"m":(m/60|0)+":"+pad(m%60)};
function lwBig(){let r;try{r=LW_BIG[tab]&&LW_BIG[tab]()}catch(e){}return r?[String(r[0]),r[1]]:[lyName(tab)||"Duo",""]}
/* Drawn into a picture the size of the screen, so the glass can bend it. Only when it, or its place on screen, changes. */
function lwWord(force){const s=LWG.spot,t=LWG.text||"",key=[t,s.x|0,s.y|0,s.w|0,s.h|0,innerWidth,innerHeight].join();if(!force&&key===LWG.key)return;LWG.key=key;
  const cv=LWG.word||(LWG.word=document.createElement("canvas")),d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);LWG.fresh=true;
  if(t&&s.h){const c=cv.getContext("2d");c.scale(d,d);c.textAlign="center";c.textBaseline="alphabetic";const face=z=>c.font=`800 ${z}px Archivo,"Arial Black",Arial,sans-serif`;
    let z=s.h*1.3;face(z);z*=Math.min(1,s.w*.94/c.measureText(t).width);face(z);const m=c.measureText(t),a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent;c.fillStyle="#fff";c.fillText(t,s.x+s.w/2,s.y+s.h/2+(a-b)/2)}
  if(!GLX.raf)GLX.resize?.()}

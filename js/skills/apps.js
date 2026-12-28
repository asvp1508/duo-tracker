/* Learning apps that report into Skills by themselves. To link another one (it has to use the same Firebase project and Google account),
   add an entry here:
   k: key, n: the skill's name, app: what the app is called, ic: picture, url: its address,
   doc: the private doc it saves progress in (people/<uid>/private/<doc>, which only the owner can read),
   keep: the only part of that doc Duo holds on to, so answers and notes never get copied,
   read: turns what was kept into {at: [when each part was finished], big, now, sub, bars: [[name, done, of]], log: [[when, text]]}. */
const saMap=x=>x&&typeof x==="object"&&!Array.isArray(x)?x:{};
const saTime=x=>Number.isFinite(x)&&x>1e12&&x<Date.now()+864e5;
const mbName=n=>MB_TOPICS[n-1]||"Topic "+n;
function mbKeep(data){const t={};
  for(const [n,r] of Object.entries(saMap(data.t))){if(!(+n>0))continue;const x={},R=saMap(r),d=Object.entries(saMap(R.d)).filter(([i,at])=>MB_STEPS[i]&&saTime(at));
    if(d.length)x.d=Object.fromEntries(d);if(saTime(R.p))x.p=R.p;if(x.d||x.p)t[+n]=x}
  return {t}}
function mbRead({t}){
  const log=Object.entries(t).flatMap(([n,r])=>[...Object.entries(r.d||{}).map(([i,at])=>({n:+n,i:+i,at})),...(r.p?[{n:+n,i:4,at:r.p}]:[])]).sort((a,b)=>b.at-a.at);
  const passed=n=>!!(t[n]&&t[n].p),done=Object.keys(t).filter(passed).length,on=log.find(x=>!passed(x.n));
  const next=on&&MB_STEPS.findIndex((_,i)=>i===4||!(t[on.n].d||{})[i]);
  let from=1;const bars=MB_PARTS.map(([name,of])=>{let d=0;for(let n=from;n<from+of;n++)if(passed(n))d++;from+=of;return [name,d,of]});
  return {at:log.map(x=>x.at),big:done+" of "+MB_TOPICS.length+" topics passed",bars,
    now:on?mbName(on.n):log.length?"Ready for a new topic":"",sub:on?"Next part: "+MB_STEPS[next]:log.length?"You passed "+mbName(log[0].n):"",
    log:log.map(x=>[x.at,x.i===4?"Passed "+mbName(x.n):mbName(x.n)+": "+MB_STEPS[x.i]])}}
const SK_APPS=[{k:"money",n:"Money and business",app:"the money app",ic:"💵",url:"https://money-and-business-64.web.app",doc:"z-m-progress",keep:mbKeep,read:mbRead}];
const saApp=k=>SK_APPS.find(a=>a.k===k);

/* ---------- lag log ----------
   Remembers the last freezes while the app is open (any frame that took over 150 ms) so Settings → Report a problem can show where
   the time went: "app" is this app redrawing the tab, "code" is all scripts in that frame, and the rest is the browser painting.
   If "code" is far bigger than "app", something else ran in the page, usually a browser extension. Nothing is saved or sent. */
const LAG=[];let lagApp=0,lagTabs=0;// lagApp = ms spent in render() since the last frame that was measured
{const _render=render;render=function(){const t=performance.now();try{return _render.apply(this,arguments)}finally{lagApp+=performance.now()-t;lagTabs++}}}
try{new PerformanceObserver(l=>{for(const e of l.getEntries()){
  const app=lagApp,n=lagTabs;lagApp=lagTabs=0;if(e.duration<150)continue;
  const sc=e.scripts||[],code=sc.reduce((a,s)=>a+s.duration,0),top=[...sc].sort((a,b)=>b.duration-a.duration)[0];
  LAG.push([Date.now(),tab+": froze "+Math.round(e.duration)+" ms · app "+Math.round(app)+" ("+n+" redraws) · code "+Math.round(code)+" · layout "+Math.round(e.styleAndLayoutStart?e.startTime+e.duration-e.styleAndLayoutStart:0)+(top?" · "+top.invoker.slice(0,60):"")]);
  if(LAG.length>40)LAG.shift()}}).observe({type:"long-animation-frame"})}catch(e){}
/* Things browser extensions leave in the page: elements beside the app's own, by name only. */
const LAG_OURS=/^(fx|vcAudio|toast|rlGate|focus|celeb|bd\w*|srch\w*)$/;
const lagForeign=()=>[...document.documentElement.children,...document.body.children].filter(e=>!/^(HEAD|BODY|SCRIPT)$/.test(e.tagName)&&e.id&&!LAG_OURS.test(e.id)).map(e=>e.tagName.toLowerCase()+"#"+e.id.slice(0,50));
{const _rep=bugReport;bugReport=()=>_rep()+"\n\n"+["App files from: "+document.lastModified+" · theme "+themeNow()+" · screen "+innerWidth+"x"+innerHeight+" @"+devicePixelRatio+" · open for "+fmtDur(performance.now()),
  "Not ours in the page: "+(lagForeign().join(", ")||"nothing"),"Freezes since opening ("+LAG.length+"):",...LAG.map(([t,m])=>new Date(t).toISOString().slice(11,19)+" "+m)].join("\n")}

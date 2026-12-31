/* ---------- a look's opening scene on Today ----------
   It lives in its own shadow root, so the scene's styles and the app's can't touch each other. Its files are fetched the first time it's
   needed; after that it's kept and only pauses when you leave Today. */
const lwSc=document.createElement("div");lwSc.id="lwScene";lwSc.hidden=true;document.querySelector(".top").before(lwSc);
const LW_DOWN={tiger:18,waves:16,rose:26,dragon:-6},LWS={z:1,W:0,H:0},LW_CODE={},LW_ALSO={race:["race-phone","race-laptop"],chrome:["gl","kit","chrome-metal"],balloon:["gl","kit","balloon-shapes"],pop:["kit","pit"],flap:["gl","kit"]};
for(const k of ["light","paint","burn","fog","sand","pins","thread","dive"])LW_ALSO[k]=["gl","kit"];
const lwGet=u=>fetch(u,{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error(u);return r.text()});
const lwCode=k=>LW_CODE[k]||(LW_CODE[k]=Promise.all([...(LW_ALSO[k]||[]),k].map(f=>lwGet(`js/looks/s/${f}.js`))).then(T=>{let def;
  new Function("say20","D","V","v","rows","$","$$","pad","hm","ease","glaze","CALM","BOX","PX","PY","SZ",T.join("\n")+`\n//# sourceURL=${location.origin}/js/looks/s/${k}.js`)((_,o)=>def=o,LWD,LWV,lwV,lwTk,(q,e)=>e.querySelector(q),(q,e)=>[...e.querySelectorAll(q)],pad,m=>fmtDur(m*6e4),lwEase,lwGlaze,lwCalm,lwBox,lwPX,lwPY,LWS);return def}).catch(e=>{delete LW_CODE[k];throw e}));
function lwDrop(){LWS.K?.end();LWS.K=LWS.def=null;LWS.key="";lwSc.shadowRoot?.replaceChildren()}
/* its size: designed for a phone of 390 x 700 or a laptop of 1200 x 740, shrunk a little when there's less room */
function lwFit(head){const w=lwSc.clientWidth,h=lwSc.clientHeight,wide=w>819,z=LWS.z=wide?Math.min(1,w/1200,h/740):Math.min(1,(h-head)/680);LWS.W=Math.round(w/z);LWS.H=Math.round(h/z);
  lwSc.style.setProperty("--w0",LWS.W+"px");lwSc.style.setProperty("--h0",LWS.H+"px");lwSc.style.setProperty("--z",z);lwSc.style.setProperty("--t",Math.max(0,Math.round(head/z)-(wide?52:36)+(wide?0:LW_DOWN[lwKey()]||0))+"px");
  const K=LWS.K;if(K&&(K.W!==LWS.W||K.H!==LWS.H)){Object.assign(K,{W:LWS.W,H:LWS.H,wide:LWS.W>819});LWS.def.size?.(K)}}
async function lwShow(k){const id=[k,LWD.day,LWD.duo,LWD.subject,LWD.streak,LWD.test,LWD.tasks.map(t=>t.k).join()].join();if(LWS.key===id){lwSync();return}
  LWS.key=id;let def;try{def=await lwCode(k)}catch(e){if(LWS.key===id){LWS.key="";lwSc.classList.add("lw-lost")}return}
  if(LWS.key!==id)return;LWS.K?.end();LWS.K=null;lwSc.classList.remove("lw-lost");const R=lwSc.shadowRoot||lwSc.attachShadow({mode:"open"});
  if(LWS.css!==k||!R.querySelector("#app")){LWS.css=k;const css=["css/looks/scene.css",`css/looks/${k}.css`].map(h=>{const l=document.createElement("link");l.rel="stylesheet";l.href=h;return l});const box=document.createElement("div");box.className="box";R.replaceChildren(...css,box);await Promise.all(css.map(l=>new Promise(y=>{l.onload=l.onerror=y})));if(LWS.key!==id)return}
  const root=document.createElement("div");root.id="app";root.className=k;root.dataset.tab="today";root.innerHTML=`<section class="pg today">${def.today()}</section><section class="pg focus" inert>${def.focus()}</section>`;R.querySelector(".box").replaceChildren(root);
  LWS.def=def;const K=LWS.K=lwKit(root,{W:LWS.W,H:LWS.H});K.play=!lwSc.hidden;lwSync();def.start?.(K);requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.add("in")))}
/* keep the numbers and ticks right without redrawing the scene */
function lwSync(){const K=LWS.K;if(!K)return;const r=K.root;r.querySelectorAll("[data-v]").forEach(e=>{const x=String(LWV[e.dataset.v]());if(e.textContent!==x)e.textContent=x});
  r.querySelectorAll("[data-task]").forEach(e=>{const t=LWD.tasks[e.dataset.task];e.classList.toggle("done",t.done);e.setAttribute("aria-pressed",t.done)});
  const p=(n,x)=>r.style.setProperty(n,x);p("--p",LWD.secs/LWD.goal);p("--d",LWD.doneN()/6);p("--w",LWD.water/LWD.waterGoal);p("--st",Math.min(1,LWD.study/180));r.classList.toggle("running",LWD.running);
  const say=(w,x)=>{try{LWS.def.say?.(K,w,x)}catch(e){console.warn("look",e)}};for(const t of LWD.said||[])say("task",t);LWD.said=[];if(LWS.water!==undefined&&LWS.water!==LWD.water)say("water");LWS.water=LWD.water;if(LWS.run!==undefined&&LWS.run!==LWD.running)say("run",LWD.running);LWS.run=LWD.running}
lwSc.attachShadow({mode:"open"});lwSc.shadowRoot.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||peek)return;const d=b.dataset;e.stopPropagation();
  if("task" in d)lwRun(LWD.tasks[d.task]);else if("lwgo" in d)LWD.timer?ACT.focus():ACT.startStudy("");else if(d.act==="water")ACT.water()});

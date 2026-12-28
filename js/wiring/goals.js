/* ---------- wiring: Goals (Dec 28) ---------- */
/* numbers Duo counts are worked out before every redraw, yours and your duo's */
{const _r=render;render=function(){if(me&&!loading)try{golSync(S);if(["goals","duo","stats"].includes(tab))buddyIds().forEach(id=>golSync(buddies[id]))}catch(e){}if(tab!=="goals"&&!peek)ui.gf=null;_r.apply(this,arguments)}}
Object.assign(ACT,{
  golNew:()=>golOpenForm({pick:1}),golIdea:k=>{const d=golDraft(k);golOpenForm(d)},golCancel:()=>{ui.gf=null;render()},
  golWhen:k=>{golRead();ui.gf.when=k;render()},golHelp:()=>{ui.golHelp=!ui.golHelp;render()},golAll:id=>{ui.golAll=id;render()},
  golOpen:id=>{ui.golOpen=ui.golOpen===id?"":id;ui.golAll="";render()},
  golEdit:id=>{const g=find("goals",id);if(g)golOpenForm(golDraftOf(g))},
  golStudy:id=>{const g=find("goals",id);if(g&&g.sub&&subj(g.sub))studyStart(g.sub);else goTo("study")},
  golLogDel:(id,b)=>change(()=>{const g=find("goals",id);g.log=golLog(g).filter(l=>l.id!==b.dataset.l);if(g.mode==="set"&&!g.log.length)g.cur=g.from??g.cur},"Entry removed"),
  golStep:(id,b)=>{const g=find("goals",id),s=golSteps(g).find(x=>x.id===b.dataset.s);if(!s)return;if(!s.done)burst(b);change(()=>golStepTick(g,s.id))},
  golStepToday:(id,b)=>change(()=>golStepToday(find("goals",id),b.dataset.s),"On today's to-do list"),
  golStepDel:(id,b)=>change(()=>{const g=find("goals",id);g.steps=golSteps(g).filter(s=>s.id!==b.dataset.s)},"Step removed"),
});
PEEK_NAV.add("golOpen");
Object.assign(FORMS,{
  goal:()=>golSave(),
  golLog:f=>{const n=+f.n,g=find("goals",f.id);if(!g||f.n===""||!isFinite(n)||(g.mode!=="set"&&!(n>0)))return toast("Put in a number above 0");
    const d=f.d&&f.d<=today()?f.d:today();change(()=>golAdd(g,n,d),(g.mode==="set"?"Updated: ":"Added: ")+golAmt(n,g.unit))},
  golStepNew:f=>{const t=String(f.text||"").trim();if(t){change(()=>{const g=find("goals",f.id);g.steps=[...golSteps(g),{id:uid(),text:t.slice(0,120),done:false,on:""}]});document.querySelector(`[data-goal="${CSS.escape(f.id)}"] [data-form="golStepNew"] [name=text]`)?.focus()}},
});
/* Your day on Today: one goal to move, the one that's most behind or that you haven't touched in 3 days */
DG_ALL.splice(DG_ALL.findIndex(x=>x.k==="gym"),0,{k:"goal",n:()=>{const g=golAsk();return g?(g.src||g.kind==="steps"?"Work on: ":"Update: ")+g.title:"Move a goal forward"},ic:"goals",tab:"goals",at:"#main .gl-card.behind,#main .gl-card",b:"Open",
  has:()=>!!golAsk()||S.goals.some(g=>!golHit(g)&&golTouched(g)),done:()=>!golAsk(),s:()=>{const g=golAsk();return g?golPace(g,S).say:""}});

/* Buttons and forms of the Skills tab. Ids like "skill:step" name something inside a skill. */
const skIn=id=>{const [a,b]=String(id).split(":");return [find("skills",a),b]};
const skGoTo=id=>{ui.skOpen=id;ui.skEdit=false;render();scrollTo(0,0)};
{const tick=ACT.skill;
Object.assign(ACT,{
  /* a linked skill can't be ticked by hand: it opens the app, where the work is */
  skill:(id,b)=>{const s=find("skills",id),a=s&&s.app&&saApp(s.app);if(!s)return;if(!s.app)return tick(id,b);
    if(s.days[today()]||!a)return toast(s.name+" ticks itself");window.open(a.url,"_blank","noopener")},
  skOpen:id=>skGoTo(id),skBack:()=>skGoTo(""),skEdit:()=>{ui.skEdit=!ui.skEdit;render()},skAdd:()=>{ui.skAdd=!ui.skAdd;render()},skAll:id=>{ui.skAll=id;render()},
  skGo:id=>{if(peek||!find("skills",id))return;startTimer("Skill",id);openFocus()},
  skPlan:k=>{const p=SK_PLANS.find(x=>x.k===k);if(!p)return;const s=skFromPlan(p);ui.skAdd=false;change(()=>S.skills.push(s),p.n+" added");skGoTo(s.id)},
  skFill:id=>{const [s,k]=skIn(id),p=SK_PLANS.find(x=>x.k===k);if(!s||!p)return;const x=skFromPlan(p);change(()=>{s.steps=x.steps;s.links=[...(s.links||[]),...x.links];s.aim=s.aim||x.aim;s.plan=k},"Plan added")},
  skStep:id=>{const [s,b]=skIn(id),x=s&&(s.steps||[]).find(y=>y.id===b);if(!x)return;change(()=>{x.done=x.done?"":today()});
    if(x.done){burst(document.querySelector(`[data-act="skStep"][data-id="${CSS.escape(id)}"]`),!skNext(s));toast(skNext(s)?"Step done":"That was the last step. You did it")}},
  skStepDel:id=>{const [s,b]=skIn(id);if(s)change(()=>{s.steps=s.steps.filter(x=>x.id!==b)},"Step removed")},
  skLinkDel:id=>{const [s,b]=skIn(id);if(s)change(()=>{s.links=s.links.filter(x=>x.id!==b)},"Link removed")},
  saShow:k=>{const a=saApp(k);if(!a)return;change(()=>{const o={...saMap(S.skOff)};delete o[k];S.skOff=o});if(saApply(a))render()},
  delSkill:id=>{const s=find("skills",id);if(!s)return;ui.skOpen="";ui.skEdit=false;change(()=>{if(s.app)S.skOff={...saMap(S.skOff),[s.app]:1};S.skills=S.skills.filter(x=>x!==s)},"Skill removed")}});}
const skText=(v,n)=>String(v||"").trim().slice(0,n),skMins=v=>Math.max(1,Math.min(600,Math.round(+v)||SK_MIN));
Object.assign(FORMS,{
  skill:f=>{const name=skText(f.label,60);if(!name)return;const s={id:uid(),name,days:{},min:skMins(f.min)},aim=skText(f.aim,120);if(aim)s.aim=aim;ui.skAdd=false;change(()=>S.skills.push(s),name+" added");skGoTo(s.id)},
  skEdit:f=>{const s=find("skills",f.id);if(!s)return;ui.skEdit=false;change(()=>{s.name=skText(f.label,60)||s.name;s.aim=skText(f.aim,120);s.min=skMins(f.min)},"Saved")},
  skStep:f=>{const s=find("skills",f.id),t=skText(f.t,140);if(s&&t)change(()=>{s.steps=[...(s.steps||[]),{id:uid(),s:"",t}]},"Step added")},
  skLink:f=>{const s=find("skills",f.id);let u=skText(f.u,500);if(!s)return;if(!/^https?:\/\//i.test(u))u="https://"+u;let t;try{const x=new URL(u);if(!x.hostname.includes("."))throw 0;t=x.hostname.replace(/^www\./,"")+(x.pathname.length>1?x.pathname:"")}catch(e){return toast("That doesn't look like a link")}
    change(()=>{s.links=[...(s.links||[]),{id:uid(),t:t.slice(0,80),u}]},"Link saved")},
  skTime:f=>{const s=find("skills",f.id),d=f.date,m=Math.min(720,Math.round(+f.min));if(!s||!(m>0)||!d||d>today())return;const st=parseD(d);st.setHours(12);
    change(()=>{const e={id:uid(),cat:"Skill",subjectId:s.id,start:+st,end:+st+m*6e4},note=skText(f.note,140);if(note)e.note=note;S.time.push(e);skTick(s.id,d)},skDur(m)+" added")}});
for(const k of ["skOpen","skBack","skAll"])PEEK_NAV.add(k);

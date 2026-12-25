/* ---------- wiring: GPA on the Grades tab (only on your own), in Ask Duo and for the Coach ---------- */
{const _g=V.grades;V.grades=()=>{const h=_g();return peek?h:gpaCard()+h}}
const gpCourse=id=>G().courses.find(c=>c.id===id);
const gpFocus=()=>setTimeout(()=>document.querySelector('form[data-form="gpClass"] [name="name"]')?.focus(),30);
Object.assign(ACT,{
  gpFill:l=>{ui.gpWi={};if(l)gpRows().forEach(r=>ui.gpWi[r.k]=l);render()},
  gpHide:id=>change(()=>{const W=gpW();W.hide={...W.hide,[id]:1}},"Left out of your GPA. It's still in your course plan"),
  gpDel:id=>change(()=>{gpW().past=gpPast().filter(x=>x.id!==id)},"Class removed"),
  gpBaseDel:()=>change(()=>{delete gpW().base},"Transcript GPA removed"),
  gpFinish:()=>{const t=gpNow(),nx=gpNext(t),L=gpRows().filter(r=>r.k[0]==="c"&&r.g).map(r=>gpCourse(r.k.slice(2)));if(!L.length)return;
    if(!confirm(`Finish ${gpTerm(t)}? This saves these final grades to your GPA:\n\n${L.map(c=>c.name+": "+letter(courseGrade(c,"actual"))).join("\n")}\n\nThen it clears those classes' scores so they're ready for ${gpTerm(nx)}. Categories, weights and targets stay.`))return;
    ui.gpWi={};change(()=>{L.forEach(c=>{gpKeep(c);courseFresh(c)});gpW().now=nx},"Saved. Your Grades tab is ready for "+gpTerm(nx))},
});
Object.assign(FORMS,{
  gpBase:f=>{const w=+f.w,u=+f.u,n=Math.round(+f.n);if(!(w>=0&&u>=0&&n>0))return;ui.colOpen.gpPast=true;change(()=>{gpW().base={w,u,n}},"Transcript GPA saved")},
  gpClass:f=>{const r=gpRead(f.g),name=f.name.trim();if(!name)return;if(!r)return toast("Type the grade as a letter like A-, or a percent like 91");
    ui.colOpen.gpPast=true;ui.gpAt={y:f.y,s:f.s};change(()=>{const W=gpW();W.past=[...(W.past||[]),{id:uid(),name,lv:f.lv||gpGuess(name),y:f.y,s:f.s,...r}]},"Added "+name);gpFocus()},
});
const GP_SET={
  wi:(id,v)=>{ui.gpWi={...ui.gpWi,[id]:v};render()},
  lv:(id,v)=>change(()=>{const i=id.slice(2);if(id[0]==="c")gpCourse(i).level=v;else CO().plan.find(p=>p.id===i).level=v}),
  y:(_,v)=>change(()=>{const n=gpNow(),W=gpW();if(!n.y)(W.past||[]).forEach(x=>{if(!x.y)x.y=v});W.now={...n,y:v}}),
  s:(_,v)=>change(()=>{gpW().now={...gpNow(),s:v}}),
  pl:(id,v)=>change(()=>{gpPast().find(x=>x.id===id).lv=v}),
  pg:(id,v)=>{const r=gpRead(v);if(!r){toast("Type a letter like A-, or a percent like 91");return render()}change(()=>{const x=gpPast().find(x=>x.id===id);delete x.p;Object.assign(x,r)})},
  add:(l,v)=>change(()=>{const W=gpW();W.add={...W.add,[l]:Math.max(0,+v||0)}}),
  pm:(_,v)=>change(()=>{gpW().pm=v==="1"}),
};
document.addEventListener("change",e=>{const d=e.target.dataset;if(!d||!GP_SET[d.gp])return;const {gp,gid}=d,v=e.target.value;setTimeout(()=>GP_SET[gp](gid,v),0)});

{const _a=askGrade;askGrade=function(Q){if(!askHas(Q,/\bgpa\b/))return _a(Q);Q.s=" ";const x=gpAll().all;
  if(!x)return {read:"GPA",...askNone,sub:"Add a class or your transcript GPA on the Grades tab.",tab:"grades"};
  return {read:"GPA",big:gpF(x.w)+" weighted",sub:gpF(x.u)+" unweighted, over "+x.n+" semester classes.",rows:gpTerms().slice(0,6).map(t=>{const s=gpSum(t.L);return s&&[gpTerm(t),gpF(s.w)+" / "+gpF(s.u)]}).filter(Boolean),tab:"grades"}}}
{const _c=coContext;coContext=function(){const C=_c.apply(this,arguments);try{const x=gpAll().all;if(x)C.gpa={weighted:+gpF(x.w),unweighted:+gpF(x.u),semesterClasses:x.n,extraPoints:{...GP_ADD,...gpR().add},thisSemester:gpRows().map(r=>[r.name,r.lv,r.g||"no grade yet"].join(" | "))}}catch(e){}return C}}

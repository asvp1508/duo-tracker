/* ---------- goals: ready-made ideas ----------
   [words on the button, what the form starts with]. how: a key of GOL_SRC, or add / set / steps. when: week, month, due or open.
   days: how far away to suggest the date. */
const GOL_IDEAS=[
  ["School","study",[
    ["Study 10 hours every week",{how:"study",target:10,when:"week"}],
    ["Get an A in a class",{how:"grade",target:93,when:"due",days:90}],
    ["Study 20 hours for a big test",{how:"study",target:20,when:"due",days:30}],
    ["Finish 15 to-dos every week",{how:"todos",target:15,when:"week"}]]],
  ["Body","gym",[
    ["Work out 4 days a week",{how:"gym",target:4,when:"week"}],
    ["Lift a heavier max",{how:"lift",when:"due",days:60}],
    ["Run farther every month",{how:"dist",sub:"Run",target:30,when:"month"}],
    ["Reach a body weight",{how:"set",when:"due",days:60}],
    ["Sleep enough 5 nights a week",{how:"sleep",target:5,when:"week"}],
    ["Hit my protein 5 days a week",{how:"protein",target:5,when:"week"}],
    ["Drink enough water 6 days a week",{how:"water",target:6,when:"week"}]]],
  ["Life","goals",[
    ["Read 12 books",{how:"add",target:12,unit:"books",when:"due",days:365}],
    ["Save $500",{how:"add",target:500,unit:"$",when:"due",days:120}],
    ["Finish a project",{how:"steps",when:"due",days:30}],
    ["Practice something for 20 hours",{how:"add",target:20,unit:"hours",when:"due",days:60}],
    ["Meditate 60 minutes a week",{how:"move",sub:"meditate",target:60,when:"week"}]]]];
/* ideas whose name still needs your words */
const GOL_VAGUE=new Set(["Get an A in a class","Study 20 hours for a big test","Lift a heavier max","Reach a body weight","Finish a project","Practice something for 20 hours"]);
const golIdeas=()=>`<div class="gl-ideas">${GOL_IDEAS.map(([n,ic,L],a)=>`<div><h3>${icon(ic)}${n}</h3>${L.map(([t],i)=>`<button data-act="golIdea" data-id="${a}:${i}">${esc(t)}</button>`).join("")}</div>`).join("")}</div>
  <button class="go gl-own" data-act="golIdea" data-id="">Write my own</button>`;
/* an empty form, or one filled from an idea */
function golDraft(k){const [a,i]=String(k||"").split(":"),it=k&&GOL_IDEAS[a]&&GOL_IDEAS[a][2][i],d={title:"",how:"add",sub:"",target:"",unit:"",when:"due",due:"",from:"",have:"",why:"",steps:"",start:today()};
  if(!it)return d;const o=it[1];Object.assign(d,{how:o.how,sub:o.sub||"",target:o.target==null?"":String(o.target),unit:o.unit||"",when:o.when});
  if(o.days)d.due=addDays(today(),o.days);if(o.how==="set")d.unit=S.unit;
  if(GOL_VAGUE.has(it[0]))d.hint=it[0];else d.title=it[0];
  return d}
/* the form filled from a goal you already have */
const golDraftOf=g=>({id:g.id,title:g.title,how:g.src||(g.kind==="steps"?"steps":g.mode==="set"?"set":"add"),sub:g.sub||"",target:String(g.target??""),unit:g.unit||"",when:g.every||(g.due?"due":"open"),due:g.due||"",
  from:g.from!=null?String(g.from):"",have:String(golNum(Array.isArray(g.log)?g.base:g.cur)),why:g.why||"",steps:"",start:golBegan(g)||""});

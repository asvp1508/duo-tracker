/* ---------- grade simulator ---------- */
const LETTERS=[[97,"A+"],[93,"A"],[90,"A-"],[87,"B+"],[83,"B"],[80,"B-"],[77,"C+"],[73,"C"],[70,"C-"],[67,"D+"],[63,"D"],[60,"D-"],[0,"F"]];
const letter=p=>p==null?"–":LETTERS.find(([m])=>p>=m)[1];
const G=()=>(S.grades=S.grades||{courses:[]});
const isNum=v=>v!==""&&v!=null&&!isNaN(+v);
const done=it=>isNum(it.score);
// Every graded thing in a course, including a category's "so far" average (a virtual item worth n assignments of 100).
function gradeItems(c){const out=c.items.slice();if(c.mode!=="points")c.cats.forEach(k=>{if(isNum(k.avg))out.push({id:"avg:"+k.id,catId:k.id,max:100*Math.max(1,+k.n||1),score:+k.avg*Math.max(1,+k.n||1),virt:true})});return out}
// Grade from a value function: val(it) gives points earned, or null to leave it out.
function gradeBy(c,val){const its=gradeItems(c);
  if(c.mode==="points"){let e=0,m=0;its.forEach(it=>{const v=val(it);if(v!=null&&+it.max>0){e+=v;m+=+it.max}});return m?e/m*100:null}
  let tw=0,acc=0;c.cats.forEach(cat=>{let e=0,m=0;its.filter(it=>it.catId===cat.id).forEach(it=>{const v=val(it);if(v!=null&&+it.max>0){e+=v;m+=+it.max}});if(m){tw+=+cat.weight||0;acc+=(+cat.weight||0)*e/m*100}});
  return tw?acc/tw:null;
}
function courseGrade(c,mode,fill){ // mode: "actual" | "proj"; fill: percent for ungraded items (for what-if)
  return gradeBy(c,it=>done(it)?+it.score:mode==="proj"&&isNum(it.exp)?+it.exp:fill!=null?fill/100*(+it.max||0):null);
}
const openItems=c=>c.items.filter(it=>!done(it)&&+it.max>0);
// Final grade if every open item scores the same percent p.
const finishAt=(c,p)=>courseGrade(c,"actual",p);
function needed(c,target){
  if(!openItems(c).length)return null;
  const a=finishAt(c,0),b=finishAt(c,100);if(a==null||b==null||b===a)return null;
  return (target-a)/(b-a)*100;
}
// With your guesses locked in, what the open items you haven't guessed need (same percent on each).
function neededRest(c,target){const rest=openItems(c).filter(it=>!isNum(it.exp));if(!rest.length)return null;
  const f=x=>gradeBy(c,it=>done(it)?+it.score:isNum(it.exp)?+it.exp:x/100*(+it.max||0)),a=f(0),b=f(100);return b===a?null:{p:(target-a)/(b-a)*100,n:rest.length}}
// Weighted categories that hold nothing at all, so they're quietly left out of every number.
const emptyCats=c=>c.mode==="points"?[]:c.cats.filter(k=>(+k.weight||0)>0&&!gradeItems(c).some(it=>it.catId===k.id&&+it.max>0));
const pct=v=>v==null?"–":v.toFixed(1)+"%";
const LETTER_T=[["A",90],["B",80],["C",70]];
const needTone=n=>n>100?"late":n>90?"warn":"ok";
function needCell(n,max){if(n<=0)return `<span class="gneed ok" title="Already safe">any</span>`;if(n>100)return `<span class="gneed late" title="More than full marks">${+(n/100*max).toFixed(1)}/${+max} ✕</span>`;
  return `<span class="gneed ${needTone(n)}">${+(Math.ceil(n/100*max*10)/10).toFixed(1)}/${+max}</span>`}
// New semester: scores go, categories, weights and target stay.
function courseFresh(c){c.items=c.items.filter(it=>it.canvasId);c.cats.forEach(k=>{delete k.avg;delete k.n})}
